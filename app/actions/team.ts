'use server'

import { randomBytes } from 'crypto'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getAgencyProfile } from '@/lib/profile'
import { inviteLink } from '@/lib/invite-link'

export type TeamResult =
  | { ok: true; message: string; link?: string }
  | { ok: false; error: string }

export async function createInvite(formData: FormData): Promise<TeamResult> {
  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase()
  const role = String(formData.get('role') ?? 'staff')

  if (!email || !email.includes('@')) {
    return { ok: false, error: 'Enter a valid email address.' }
  }
  if (role !== 'staff' && role !== 'admin') {
    return { ok: false, error: 'Pick a role.' }
  }

  const profile = await getAgencyProfile()
  if (!profile.agencyId) {
    return { ok: false, error: profile.problem ?? 'No agency found.' }
  }
  if (profile.role !== 'admin') {
    return { ok: false, error: 'Only an admin can invite people.' }
  }

  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()

  // Replace any unused invite for the same address rather than stacking them up.
  await supabase
    .from('invites')
    .delete()
    .eq('email', email)
    .is('accepted_at', null)

  const token = randomBytes(24).toString('base64url')

  const { error } = await supabase.from('invites').insert({
    agency_id: profile.agencyId,
    email,
    role,
    token,
    created_by: auth.user?.id ?? null,
  })

  if (error) return { ok: false, error: error.message }

  revalidatePath('/settings')
  return {
    ok: true,
    message: `Invite ready for ${email}. Send them this link.`,
    link: inviteLink(token),
  }
}

export async function revokeInvite(formData: FormData): Promise<TeamResult> {
  const id = String(formData.get('invite_id') ?? '')
  if (!id) return { ok: false, error: 'Missing invite.' }

  const profile = await getAgencyProfile()
  if (profile.role !== 'admin') {
    return { ok: false, error: 'Only an admin can cancel invites.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('invites').delete().eq('id', id)
  if (error) return { ok: false, error: error.message }

  revalidatePath('/settings')
  return { ok: true, message: 'Invite cancelled.' }
}
