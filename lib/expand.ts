import { openai } from '@/lib/openai'

const EXPAND_MODEL = process.env.EXPAND_MODEL ?? 'gpt-4o-mini'

const EXPAND_PROMPT = `You rewrite a staff member's plain-English question into the wording an insurance document would actually use, so a search can find the right section.

Insurance documents almost never use everyday words. Someone asks about "the sewer backing up"; the policy calls it "Water Back-Up and Sump Overflow". Someone asks "what if a pipe bursts"; the form says "accidental discharge or overflow of water". Your job is to bridge that gap.

Return 3 search phrasings:
1. The likely section or coverage heading in a policy or endorsement.
2. The same idea in formal policy language, as a clause would word it.
3. The key nouns on their own, including any standard industry term for the thing.

Rules:
- Do NOT answer the question.
- Do NOT invent form numbers, limits, dates, carriers or policy names.
- Keep each phrasing under 15 words.
- If the question is already in policy language, vary it only slightly.
- If the question has nothing to do with insurance, repeat it back three times.

Reply with JSON only: {"queries": ["...", "...", "..."]}`

/**
 * Turns one plain-English question into several search phrasings.
 *
 * Retrieval was missing sections whose heading used industry wording the
 * asker would never type. Searching the rewrites as well as the original
 * closes that gap. Falls back to the original question if anything fails —
 * a worse search beats no answer.
 */
export async function expandQuery(question: string): Promise<string[]> {
  try {
    const completion = await openai().chat.completions.create({
      model: EXPAND_MODEL,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: EXPAND_PROMPT },
        { role: 'user', content: question },
      ],
    })

    const raw = completion.choices[0]?.message?.content ?? '{}'
    const parsed = JSON.parse(raw) as { queries?: unknown }
    const queries = Array.isArray(parsed.queries) ? parsed.queries : []

    const clean = queries
      .filter((q): q is string => typeof q === 'string')
      .map((q) => q.trim())
      .filter((q) => q.length > 2 && q.length < 200)
      .slice(0, 3)

    // The original always goes first; it is the one phrasing we know is real.
    return [question, ...clean.filter((q) => q.toLowerCase() !== question.toLowerCase())]
  } catch {
    return [question]
  }
}

export type RankedChunk = {
  content: string
  page: number | null
  section: string | null
  document_name: string
}

/**
 * Reciprocal Rank Fusion. A chunk that several phrasings all rank highly
 * beats one that a single phrasing loved, which is what we want when the
 * phrasings are paraphrases of each other.
 */
export function fuse(lists: RankedChunk[][], take: number): RankedChunk[] {
  const K = 60
  const scores = new Map<string, { score: number; chunk: RankedChunk }>()

  for (const list of lists) {
    list.forEach((chunk, index) => {
      const key = `${chunk.document_name}|${chunk.page ?? ''}|${chunk.content.slice(0, 120)}`
      const current = scores.get(key)
      const add = 1 / (K + index + 1)
      if (current) current.score += add
      else scores.set(key, { score: add, chunk })
    })
  }

  return [...scores.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, take)
    .map((e) => e.chunk)
}
