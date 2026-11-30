import type { Metadata } from 'next'
import { connection } from 'next/server'
import { AuthShell } from '@/components/auth-shell'
import { AuthForm } from '@/components/auth-form'
import { InviteForm } from '@/components/invite-form'
import { createClient } from '@/lib/supabase/server'

export const instant = false

export const metadata: Metadata = {
  title: 'Sign in',
  robots: { index: false, follow: false },
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; mode?: string; invite?: string }>
}) {
  await connection()

  const params = await searchParams
  const allowSignUp = process.env.ALLOW_PUBLIC_SIGNUP === 'true'

  // Sign-up is rejected by the server unless it is switched on, so do not
  // render the form that would be rejected.
  const isSignUp = params.mode === 'signup' && allowSignUp

  // An invite link lands here. Look it up before rendering so we can show who
  // invited them, or say plainly that the link is no longer good.
  let invite: { token: string; email: string; agencyName: string } | null = null
  let inviteProblem: string | null = null

  if (params.invite) {
    const supabase = await createClient()
    const { data } = await supabase.rpc('invite_preview', {
      invite_token: params.invite,
    })
    const row = Array.isArray(data) ? data[0] : null

    if (!row) {
      inviteProblem = 'That invite link is not valid. Ask for a new one.'
    } else if (!row.valid) {
      inviteProblem =
        'That invite has expired or has already been used. Ask for a new one.'
    } else {
      invite = {
        token: params.invite,
        email: row.email as string,
        agencyName: row.agency_name as string,
      }
    }
  }

  const title = invite ? 'You’re invited.' : isSignUp ? 'Get set up.' : 'Welcome back.'
  const subtitle = invite
    ? `Join ${invite.agencyName} on Policywright.`
    : isSignUp
      ? 'Your policies, answerable in a few minutes.'
      : 'Sign in to ask your agency’s documents a question.'

  return (
    <AuthShell
      title={title}
      subtitle={subtitle}
      backLabel={isSignUp || invite ? 'Sign in' : undefined}
      backHref={isSignUp || invite ? '/login' : undefined}
    >
      {invite ? (
        <InviteForm
          token={invite.token}
          email={invite.email}
          agencyName={invite.agencyName}
          error={params.error}
        />
      ) : (
        <AuthForm
          mode={isSignUp ? 'signup' : 'signin'}
          error={inviteProblem ?? params.error}
          allowSignUp={allowSignUp}
        />
      )}
    </AuthShell>
  )
}
