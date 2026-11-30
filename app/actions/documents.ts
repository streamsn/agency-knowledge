'use server'

import { createClient } from '@/lib/supabase/server'
import { getAgencyProfile } from '@/lib/profile'
import { extractText } from '@/lib/extract'
import { chunkPages } from '@/lib/chunk'
import { embed, toVector } from '@/lib/openai'
import { revalidatePath } from 'next/cache'

type Result = { ok: true } | { ok: false; error: string }

async function getAgencyId() {
  const profile = await getAgencyProfile()
  return profile.agencyId ?? undefined
}

/**
 * Turns whatever went wrong into something an agency owner can act on.
 * A raw library error tells them nothing and makes the product look broken.
 */
function readableError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err)
  const low = raw.toLowerCase()

  if (low.startsWith('empty:')) {
    return 'There is no text in this file at all. Check you uploaded the right one.'
  }
  if (low.includes('scanned') || low.includes('no text')) {
    return 'No readable text in this file. It is probably a scan — a picture of a page rather than text. Ask the carrier for a text version, or run it through OCR first.'
  }
  if (low.includes('password') || low.includes('encrypted')) {
    return 'This file is password protected. Remove the password and upload it again.'
  }
  if (
    low.includes('invalid') ||
    low.includes('corrupt') ||
    low.includes('malformed') ||
    low.includes('unexpected end') ||
    low.includes('not a pdf')
  ) {
    return 'This file could not be opened. It may be damaged, or it may not really be the format its name says. Try opening it on your computer, re-saving it, and uploading again.'
  }
  if (low.includes('rate limit') || low.includes('429')) {
    return 'The processing service was busy. Press Retry in a minute.'
  }
  if (low.includes('timeout') || low.includes('timed out')) {
    return 'This file took too long to process. If it is very large, try splitting it.'
  }
  return `Processing failed: ${raw}`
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

  const agencyId = await getAgencyId()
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

    const totalText = pages
      .map((p) => (typeof p === 'string' ? p : (p as { text?: string }).text ?? ''))
      .join('')
      .replace(/\s+/g, '')

    if (pages.length === 0 || totalText.length === 0) {
      throw new Error('empty: the file contains no text at all')
    }

    // A scan is a picture of a page, so the reader still returns pages — they
    // are just empty. Only PDFs can be scans, and the test is text per page:
    // a real page holds thousands of characters, a scanned one holds none.
    // A short text file is short, not scanned, which is why this is not a
    // flat character count.
    const isPdf = /\.pdf$/i.test(filename)
    if (isPdf && totalText.length / pages.length < 50) {
      throw new Error('scanned: no readable text layer')
    }

    const chunks = chunkPages(pages)
    if (chunks.length === 0) {
      throw new Error('empty: no usable text could be pulled out of this file')
    }

    const vectors = await embed(chunks.map((c) => c.content))

    // Processing the same document twice used to stack a second copy of every
    // chunk on top of the first, so searches came back full of duplicates and
    // the ranking was diluted. Clearing first makes this safe to run again.
    await supabase.from('chunks').delete().eq('document_id', documentId)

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
      .update({ status: 'ready', error_message: null })
      .eq('id', documentId)

    revalidatePath('/documents')
    revalidatePath('/settings')
    return { ok: true }
  } catch (err) {
    const message = readableError(err)
    await supabase
      .from('documents')
      .update({ status: 'failed', error_message: message })
      .eq('id', documentId)
    revalidatePath('/documents')
    revalidatePath('/settings')
    return { ok: false, error: message }
  }
}

/**
 * Runs the whole pipeline again for a document that failed or stalled.
 * Clears any half-written chunks first so a retry cannot double them up.
 */
export async function retryDocument(documentId: string): Promise<Result> {
  const supabase = await createClient()

  const { data: doc } = await supabase
    .from('documents')
    .select('id, name, storage_path')
    .eq('id', documentId)
    .maybeSingle()

  if (!doc?.storage_path) {
    return { ok: false, error: 'That document is no longer here.' }
  }

  await supabase.from('chunks').delete().eq('document_id', documentId)
  await supabase
    .from('documents')
    .update({ status: 'processing', error_message: null })
    .eq('id', documentId)

  revalidatePath('/documents')
  return processDocument(doc.id, doc.storage_path, doc.name)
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
