'use server'

import { createClient } from '@/lib/supabase/server'
import { embed, openai, toVector, ANSWER_MODEL } from '@/lib/openai'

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

Question: A driver rents a box truck for six weeks. Is it covered for liability?
{"answer": "No. Endorsement CM-AU-104 removes hired auto liability for any auto hired for 30 or more consecutive days. Six weeks is 42 days, so the truck would have to be scheduled in the Declarations with a premium charged before any coverage applies.", "excerpts_used": [3]}

Question: What is the liability limit on the auto policy?
{"answer": "$1,000,000 each accident. This is the Liability limit shown in Item Two of the Declarations, and it applies regardless of how many vehicles or insureds are involved in one accident.", "excerpts_used": [1, 5]}

These answers are the right length. An answer of one word, or a bare figure with no explanation, is wrong even when the conclusion is correct. The person reading it has a client on the phone and needs to know why.`

export async function ask(question: string): Promise<AskResult> {
  const trimmed = question.trim()
  if (!trimmed) return { ok: false, error: 'Type a question first.' }

  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('agency_id')
    .single()
  const agencyId = profile?.agency_id as string | undefined
  if (!agencyId) return { ok: false, error: 'No agency found for this user.' }

  try {
    const [questionVector] = await embed([trimmed])

    const { data: matches, error: matchError } = await supabase.rpc(
      'match_chunks',
      {
        query_embedding: toVector(questionVector),
        query_text: trimmed,
        match_count: 10,
      }
    )
    if (matchError) throw new Error(matchError.message)

    type Match = {
      content: string
      page: number | null
      section: string | null
      document_name: string
    }
    const hits = (matches ?? []) as Match[]

    if (hits.length === 0) {
      await log(supabase, agencyId, trimmed, false)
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

    await log(supabase, agencyId, trimmed, answered)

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

    return {
      ok: true,
      answer: answer || NOT_FOUND,
      answered: answered && sources.length > 0,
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

async function log(
  supabase: Awaited<ReturnType<typeof createClient>>,
  agencyId: string,
  question: string,
  answered: boolean
) {
  const { data: auth } = await supabase.auth.getUser()
  await supabase.from('questions').insert({
    agency_id: agencyId,
    user_id: auth.user?.id ?? null,
    question,
    answered,
  })
}
