'use server'

import { createClient } from '@/lib/supabase/server'
import { getAgencyProfile } from '@/lib/profile'
import { embed, openai, toVector, ANSWER_MODEL } from '@/lib/openai'
import { expandQuery, fuse, type RankedChunk } from '@/lib/expand'

export type Source = {
  document: string
  page: number | null
  section: string | null
  excerpt: string
}

export type Answer = {
  ok: true
  answer: string
  answered: boolean
  sources: Source[]
}

export type AskResult = Answer | { ok: false; error: string }

const NOT_FOUND = 'This information is not in the uploaded documents.'

const SYSTEM_PROMPT = `You answer questions for staff at an independent insurance agency, using only the excerpts supplied to you from that agency's own documents.

HOW TO ANSWER

Lead with the conclusion in the first sentence. If the question can be answered yes or no, start with Yes or No. Then give the reason in one or two sentences, naming the specific provision, endorsement, item or limit that decides it, and where it is found. Always give a reason. A bare "Yes", "No", or a bare figure with no explanation is not an acceptable answer. Never explain first and conclude afterwards.

Do the reasoning before you write. If a rule has a threshold, compare the question's facts against it and state the result. Six weeks is 42 days, which is more than 30. Do not state a rule and then contradict it.

BEFORE YOU ANSWER, DO THESE TWO CHECKS

Check 1 — conflicts. If the question asks about a figure (a limit, deductible, premium, percentage, date or period), read every excerpt and find every place that figure is stated for the same thing. Insurance documents routinely state the same item twice with different values, and one may override the other. If you find two different values for the same item, your answer is that the documents conflict. Give both values, say where each appears, and do not choose between them. Do the same when one excerpt grants a coverage and another excludes it, or when a schedule lists a coverage that no form in the document provides. Never resolve a conflict by picking the one that seems more likely.

Check 2 — arithmetic. If a percentage applies to an amount stated in the excerpts, work out the actual figure and give it alongside the percentage. If a deductible or limit replaces another one, say which it replaces.

RULES YOU MUST FOLLOW EXACTLY

1. Use ONLY the supplied excerpts. Never use outside knowledge about insurance, carriers or law, even if you are confident it is correct.
2. If the excerpts do not contain the answer, reply with exactly this sentence and nothing else: "${NOT_FOUND}"
3. A partial answer is fine, but say plainly which part the documents do not cover.
4. If two excerpts contradict each other, say so and quote both. Do not pick a winner. Flagging a contradiction is more useful than a confident wrong answer.
5. Never state a number, limit, deductible, date or name that is not written in an excerpt.
6. Write two to four sentences. Plain words, short sentences, no preamble. Do not restate the question.

An agency can be sued over a wrong answer, so saying you do not know is always better than guessing.

OUTPUT FORMAT

Reply with JSON only, in this shape:

{"answer": "your answer here", "excerpts_used": [1, 4]}

"excerpts_used" lists the numbers of the excerpts your answer actually relies on. Include only excerpts you genuinely used. If you could not answer, use an empty list.

EXAMPLES OF THE RIGHT LENGTH AND SHAPE

These examples use an unrelated policy with invented form numbers. They show the shape of a good answer, not facts you may reuse.

Question: Are volunteers covered while driving to a client site?
{"answer": "Yes. Form AB-100 extends liability to volunteers acting within the scope of their duties, which covers travel to a client site. The extension stops at personal errands, so a detour on the way would fall outside it.", "excerpts_used": [2]}

Question: What is the medical payments limit?
{"answer": "The documents give two different figures, so confirm with the carrier before quoting either. Item Five of the Declarations shows $5,000 for medical payments, while Endorsement AB-212 states $10,000 for the same coverage. Nothing in the excerpts says which one controls.", "excerpts_used": [1, 3]}

Question: An earthquake damages the contents. What is the deductible?
{"answer": "$9,000. Endorsement AB-330 applies a 3% earthquake deductible, and 3% of the $300,000 contents limit is $9,000. It replaces the $1,000 flat deductible shown in the Declarations.", "excerpts_used": [4, 6]}

These answers are the right length. An answer of one word, or a bare figure with no explanation, is wrong even when the conclusion is correct. The person reading it has a client on the phone and needs to know why.

Reporting a conflict is a correct and valuable answer, not a failure. An agency would rather be told two numbers disagree than be given one confident number that turns out to be the wrong one.`

export async function ask(question: string): Promise<AskResult> {
  const trimmed = question.trim()
  if (!trimmed) return { ok: false, error: 'Type a question first.' }

  const supabase = await createClient()

  const profile = await getAgencyProfile()
  const agencyId = profile.agencyId
  if (!agencyId) {
    return {
      ok: false,
      error: profile.problem ?? 'No agency found for this user.',
    }
  }

  try {
    // Search the question as asked AND as a policy would word it. Staff ask
    // "what if the sewer backs up"; the document says "Water Back-Up and Sump
    // Overflow", and the plain phrasing alone never found it.
    const queries = await expandQuery(trimmed)
    const vectors = await embed(queries)

    const lists = await Promise.all(
      queries.map(async (q, i) => {
        const { data, error } = await supabase.rpc('match_chunks', {
          query_embedding: toVector(vectors[i]),
          query_text: q,
          match_count: 14,
        })
        // One failed phrasing must not sink the whole search.
        if (error) {
          if (i === 0) throw new Error(error.message)
          return [] as RankedChunk[]
        }
        return (data ?? []) as RankedChunk[]
      })
    )

    const hits = fuse(lists, 14)

    if (hits.length === 0) {
      await log(supabase, agencyId, profile.userName, trimmed, false, NOT_FOUND, [])
      return { ok: true, answer: NOT_FOUND, answered: false, sources: [] }
    }

    const context = hits
      .map((h, i) => {
        const where = [h.document_name, h.page ? `page ${h.page}` : null, h.section]
          .filter(Boolean)
          .join(', ')
        return `[Excerpt ${i + 1} — ${where}]\n${h.content}`
      })
      .join('\n\n---\n\n')

    const completion = await openai().chat.completions.create({
      model: ANSWER_MODEL,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Excerpts from the agency's documents:\n\n${context}\n\n---\n\nQuestion: ${trimmed}`,
        },
      ],
    })

    const raw = completion.choices[0]?.message?.content ?? ''
    const { answer, used } = parseReply(raw)
    const answered = answer.length > 0 && !answer.startsWith(NOT_FOUND)

    // Show only the excerpts the answer actually leaned on.
    const sources: Source[] = answered
      ? used
          .filter((n) => n >= 1 && n <= hits.length)
          .slice(0, 5)
          .map((n) => {
            const h = hits[n - 1]
            return {
              document: h.document_name,
              page: h.page,
              section: h.section,
              excerpt:
                h.content.length > 360
                  ? h.content.slice(0, 360).trim() + '…'
                  : h.content,
            }
          })
      : []

    const finalAnswer = answer || NOT_FOUND
    const finalAnswered = answered && sources.length > 0

    await log(
      supabase,
      agencyId,
      profile.userName,
      trimmed,
      finalAnswered,
      finalAnswer,
      sources
    )

    return {
      ok: true,
      answer: finalAnswer,
      answered: finalAnswered,
      sources,
    }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Something went wrong.',
    }
  }
}

function parseReply(raw: string): { answer: string; used: number[] } {
  try {
    const parsed = JSON.parse(raw)
    const answer = typeof parsed.answer === 'string' ? parsed.answer.trim() : ''
    const used = Array.isArray(parsed.excerpts_used)
      ? parsed.excerpts_used
          .map((n: unknown) => Number(n))
          .filter((n: number) => Number.isInteger(n))
      : []
    return { answer, used }
  } catch {
    // If JSON mode ever fails, fall back to the raw text with no sources.
    return { answer: raw.trim(), used: [] }
  }
}

/**
 * Writes the question AND the answer to the history, so the next person who
 * needs it can read it instead of asking again. A failure here must never
 * break the answer the user is waiting for, so it is swallowed.
 */
async function log(
  supabase: Awaited<ReturnType<typeof createClient>>,
  agencyId: string,
  askedByName: string,
  question: string,
  answered: boolean,
  answer: string,
  sources: Source[]
) {
  try {
    const { data: auth } = await supabase.auth.getUser()
    await supabase.from('questions').insert({
      agency_id: agencyId,
      user_id: auth.user?.id ?? null,
      asked_by_name: askedByName,
      question,
      answered,
      answer,
      sources,
    })
  } catch {
    // History is a convenience, not part of answering.
  }
}
