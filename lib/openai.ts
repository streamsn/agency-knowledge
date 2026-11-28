import OpenAI from 'openai'

// Must match the vector(1536) column on the chunks table.
// Changing this means changing the column and re-uploading every document.
export const EMBEDDING_MODEL = 'text-embedding-3-small'

// The model that writes answers. Cross-checking two excerpts against each
// other is the hard part of this job, and the cheapest models are weak at it.
// Override without touching code by setting ANSWER_MODEL in .env.local —
// useful for comparing accuracy against cost, or if a model name is retired.
export const ANSWER_MODEL = process.env.ANSWER_MODEL || 'gpt-4o'

let client: OpenAI | null = null

export function openai() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      'OPENAI_API_KEY is not set. Add it to .env.local and to Vercel.'
    )
  }
  if (!client) client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  return client
}

/** Turn text into vectors, in batches, preserving order. */
export async function embed(texts: string[]): Promise<number[][]> {
  const out: number[][] = []
  const BATCH = 96

  for (let i = 0; i < texts.length; i += BATCH) {
    const batch = texts.slice(i, i + BATCH)
    const response = await openai().embeddings.create({
      model: EMBEDDING_MODEL,
      input: batch,
    })
    for (const item of response.data) out.push(item.embedding)
  }

  return out
}

/** pgvector accepts its text form, e.g. "[0.1,0.2,0.3]". */
export function toVector(embedding: number[]): string {
  return JSON.stringify(embedding)
}
