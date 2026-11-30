'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { SITE_URL } from '@/lib/site'

export async function signIn(formData: FormData) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get('email')),
    password: String(formData.get('password')),
  })

  if (error) {
    redirect('/login?error=' + encodeURIComponent(error.message))
  }

  redirect('/dashboard')
}

/**
 * Creating a brand-new agency from the public login page is off by default.
 * Accounts are made by invitation; set ALLOW_PUBLIC_SIGNUP=true in .env.local
 * when you want to create one yourself.
 */
export async function signUp(formData: FormData) {
  if (process.env.ALLOW_PUBLIC_SIGNUP !== 'true') {
    redirect(
      '/login?error=' +
        encodeURIComponent(
          'Policywright accounts are created by invitation. Ask your agency admin for a link.'
        )
    )
  }

  const supabase = await createClient()

  const { error: signUpError } = await supabase.auth.signUp({
    email: String(formData.get('email')),
    password: String(formData.get('password')),
  })

  if (signUpError) {
    redirect('/login?mode=signup&error=' + encodeURIComponent(signUpError.message))
  }

  const { error: rpcError } = await supabase.rpc('create_agency_and_profile', {
    agency_name: String(formData.get('agency_name')),
    user_full_name: String(formData.get('full_name')),
  })

  if (rpcError) {
    redirect('/login?mode=signup&error=' + encodeURIComponent(rpcError.message))
  }

  redirect('/dashboard')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export type ActionResult = { ok: true } | { ok: false; error: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * Sends the "set a new password" email.
 *
 * The answer is deliberately the same whether or not the address has an
 * account, so this cannot be used to find out who our customers are.
 */
export async function requestPasswordReset(
  formData: FormData
): Promise<ActionResult> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()

  if (!EMAIL.test(email)) {
    return { ok: false, error: 'That email address does not look right.' }
  }

  const supabase = await createClient()
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${SITE_URL}/auth/callback?next=/reset/update`,
  })

  return { ok: true }
}

/**
 * Sets the new password. Reached only with the session the reset link
 * created, so there is nothing else to verify here.
 */
export async function updatePassword(
  formData: FormData
): Promise<ActionResult> {
  const password = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm') ?? '')

  if (password.length < 8) {
    return { ok: false, error: 'Use a password of at least 8 characters.' }
  }
  if (password !== confirm) {
    return { ok: false, error: 'Those two passwords are not the same.' }
  }

  const supabase = await createClient()

  const { data: who } = await supabase.auth.getUser()
  if (!who.user) {
    return {
      ok: false,
      error: 'That reset link has expired. Ask for a new one.',
    }
  }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) return { ok: false, error: error.message }

  return { ok: true }
}


/**
 * The invited person creates their account and is attached to the agency that
 * invited them. accept_invite checks the email matches the invite, so a
 * forwarded link is useless to anyone else.
 */
export async function acceptInvite(formData: FormData) {
  const token = String(formData.get('invite_token') ?? '')
  const email = String(formData.get('email') ?? '').trim()
  const fullName = String(formData.get('full_name') ?? '').trim()
  const password = String(formData.get('password') ?? '')

  const back = (message: string) =>
    redirect(`/login?invite=${token}&error=` + encodeURIComponent(message))

  if (!token) back('That invite link is incomplete.')
  if (!fullName) back('Enter your name.')
  if (password.length < 8) back('Use a password of at least 8 characters.')

  const supabase = await createClient()

  const { error: signUpError } = await supabase.auth.signUp({ email, password })

  if (signUpError) {
    // Someone who already has a login can accept the invite by signing in.
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (signInError) back(signUpError.message)
  }

  // With "Confirm email" switched on in Supabase, sign-up returns no session.
  // Say so plainly instead of failing inside the database.
  const { data: who } = await supabase.auth.getUser()
  if (!who.user) {
    back(
      'Check your email and confirm your address, then open this invite link again.'
    )
  }

  const { error: rpcError } = await supabase.rpc('accept_invite', {
    invite_token: token,
    user_full_name: fullName,
  })

  if (rpcError) back(rpcError.message)

  redirect('/dashboard')
}
