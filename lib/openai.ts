import OpenAI from 'openai'

// Must match the vector(1536) column on the chunks table.
// Changing this means changing the column and re-uploading every document.
export const EMBEDDING_MODEL = 'text-embedding-3-small'

// Cheap and accurate enough for grounded question answering.
// If this ever errors with "model not found", swap it for a current model name.
export const ANSWER_MODEL = 'gpt-4o-mini'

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
