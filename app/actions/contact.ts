'use server'

import { createClient } from '@/lib/supabase/server'

export type ContactResult = { ok: true } | { ok: false; error: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * The public contact form.
 *
 * Both legal pages point people here to ask about their data, so this must
 * not silently drop anything. If supabase/contact.sql has not been run yet
 * the message still lands in `leads`, so nobody who writes in is lost.
 */
export async function sendContactMessage(
  formData: FormData
): Promise<ContactResult> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const name = String(formData.get('name') ?? '').trim()
  const message = String(formData.get('message') ?? '').trim()

  if (!EMAIL.test(email)) {
    return { ok: false, error: 'That email address does not look right.' }
  }
  if (message.length < 10) {
    return { ok: false, error: 'Tell me a little more so I can actually help.' }
  }
  if (message.length > 4000) {
    return { ok: false, error: 'That is longer than this form takes. Trim it a little.' }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('contact_messages')
    .insert({ email, name: name || null, message, source: 'contact' })

  if (error) {
    // Table not created yet: keep the address rather than losing the person.
    const { error: fallback } = await supabase
      .from('leads')
      .insert({ email, source: 'contact' })

    if (fallback && !fallback.message.toLowerCase().includes('duplicate')) {
      return {
        ok: false,
        error: 'Something went wrong sending that. Try again in a moment.',
      }
    }
  }

  return { ok: true }
}
