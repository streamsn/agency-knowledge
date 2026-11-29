'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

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

export async function signUp(formData: FormData) {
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

export async function signInWithProvider(
  provider: 'google' | 'facebook'
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/auth/callback`,
    },
  })

  if (error || !data?.url) {
    const name = provider === 'google' ? 'Google' : 'Facebook'
    return {
      ok: false,
      error:
        error?.message ??
        `${name} sign-in is not switched on yet. Use email and password for now.`,
    }
  }

  redirect(data.url)
}
