'use server'

import { createClient } from '@/lib/supabase/server'

export type LeadResult = { ok: true } | { ok: false; error: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function captureLead(formData: FormData): Promise<LeadResult> {
  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase()
  const source = String(formData.get('source') ?? 'landing').trim()

  if (!EMAIL.test(email)) {
    return { ok: false, error: 'That email address does not look right.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.from('leads').insert({ email, source })

  // Someone signing up twice is not an error worth showing them.
  if (error && !error.message.toLowerCase().includes('duplicate')) {
    return { ok: false, error: 'Something went wrong. Try again in a moment.' }
  }

  return { ok: true }
}
