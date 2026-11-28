'use server'

import { createClient } from '@/lib/supabase/server'
import { extractText } from '@/lib/extract'
import { chunkPages } from '@/lib/chunk'
import { embed, toVector } from '@/lib/openai'
import { revalidatePath } from 'next/cache'

type Result = { ok: true } | { ok: false; error: string }

async function getAgencyId(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data } = await supabase.from('profiles').select('agency_id').single()
  return data?.agency_id as string | undefined
}

/**
 * Called after the browser has uploaded the raw file to Supabase Storage.
 * Reads it back, pulls out the text, splits it, embeds each piece, and stores it.
 */
export async function processDocument(
  documentId: string,
  storagePath: string,
  filename: string
): Promise<Result> {
  const supabase = await createClient()

  const agencyId = await getAgencyId(supabase)
  if (!agencyId) return { ok: false, error: 'No agency found for this user.' }

  try {
    const { data: file, error: downloadError } = await supabase.storage
      .from('documents')
      .download(storagePath)

    if (downloadError || !file) {
      throw new Error(downloadError?.message ?? 'Could not read the uploaded file.')
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const pages = await extractText(buffer, filename)

    if (pages.length === 0) {
      throw new Error(
        'No text found. This may be a scanned document that needs OCR.'
      )
    }

    const chunks = chunkPages(pages)
    if (chunks.length === 0) throw new Error('No usable text found in this file.')

    const vectors = await embed(chunks.map((c) => c.content))

    const { error: insertError } = await supabase.from('chunks').insert(
      chunks.map((c, i) => ({
        agency_id: agencyId,
        document_id: documentId,
        content: c.content,
        page: c.page,
        section: c.section,
        embedding: toVector(vectors[i]),
      }))
    )
    if (insertError) throw new Error(insertError.message)

    await supabase
      .from('documents')
      .update({ status: 'ready' })
      .eq('id', documentId)

    revalidatePath('/documents')
    return { ok: true }
  } catch (err) {
    await supabase
      .from('documents')
      .update({ status: 'failed' })
      .eq('id', documentId)
    revalidatePath('/documents')
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Processing failed.',
    }
  }
}

export async function deleteDocument(documentId: string): Promise<Result> {
  const supabase = await createClient()

  const { data: doc } = await supabase
    .from('documents')
    .select('storage_path')
    .eq('id', documentId)
    .single()

  if (doc?.storage_path) {
    await supabase.storage.from('documents').remove([doc.storage_path])
  }

  const { error } = await supabase.from('documents').delete().eq('id', documentId)
  if (error) return { ok: false, error: error.message }

  revalidatePath('/documents')
  return { ok: true }
}

export async function renameDocument(
  documentId: string,
  name: string
): Promise<Result> {
  const trimmed = name.trim()
  if (!trimmed) return { ok: false, error: 'Name cannot be empty.' }

  const supabase = await createClient()
  const { error } = await supabase
    .from('documents')
    .update({ name: trimmed })
    .eq('id', documentId)

  if (error) return { ok: false, error: error.message }

  revalidatePath('/documents')
  return { ok: true }
}
