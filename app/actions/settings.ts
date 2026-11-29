'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string }

export async function updateAgencyName(formData: FormData): Promise<ActionResult> {
  const name = String(formData.get('agency_name') ?? '').trim()
  if (!name) return { ok: false, error: 'Agency name cannot be empty.' }
  if (name.length > 120) return { ok: false, error: 'That name is too long.' }

  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('agency_id, role')
    .single()

  if (!profile) return { ok: false, error: 'No agency found for this user.' }
  if (profile.role !== 'admin') {
    return { ok: false, error: 'Only an admin can rename the agency.' }
  }

  const { error } = await supabase
    .from('agencies')
    .update({ name })
    .eq('id', profile.agency_id)

  if (error) return { ok: false, error: error.message }

  revalidatePath('/settings')
  revalidatePath('/dashboard')
  return { ok: true, message: 'Agency name updated.' }
}

export async function updateFullName(formData: FormData): Promise<ActionResult> {
  const fullName = String(formData.get('full_name') ?? '').trim()
  if (!fullName) return { ok: false, error: 'Your name cannot be empty.' }

  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return { ok: false, error: 'Not signed in.' }

  const { error } = await supabase
    .from('profiles')
    .update({ full_name: fullName })
    .eq('id', auth.user.id)

  if (error) return { ok: false, error: error.message }

  revalidatePath('/settings')
  revalidatePath('/dashboard')
  return { ok: true, message: 'Name updated.' }
}

/**
 * Removes every document, its stored file and its chunks.
 * Chunks go with the document through the foreign key cascade.
 */
export async function deleteAllDocuments(formData: FormData): Promise<ActionResult> {
  const confirmation = String(formData.get('confirm') ?? '').trim()
  if (confirmation !== 'DELETE') {
    return { ok: false, error: 'Type DELETE to confirm.' }
  }

  const supabase = await createClient()

  const { data: docs } = await supabase.from('documents').select('id, storage_path')
  const rows = (docs ?? []) as { id: string; storage_path: string }[]

  if (rows.length === 0) return { ok: true, message: 'There was nothing to delete.' }

  const paths = rows.map((d) => d.storage_path).filter(Boolean)
  if (paths.length > 0) {
    await supabase.storage.from('documents').remove(paths)
  }

  const { error } = await supabase
    .from('documents')
    .delete()
    .in(
      'id',
      rows.map((d) => d.id)
    )

  if (error) return { ok: false, error: error.message }

  revalidatePath('/settings')
  revalidatePath('/documents')
  revalidatePath('/dashboard')
  return { ok: true, message: `Deleted ${rows.length} document${rows.length === 1 ? '' : 's'}.` }
}
