import Link from 'next/link'
import { connection } from 'next/server'
import { AuthForm } from '@/components/auth-form'
import { InviteForm } from '@/components/invite-form'
import { LogoMark } from '@/components/nav'
import { createClient } from '@/lib/supabase/server'

export const instant = false

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; mode?: string; invite?: string }>
}) {
  await connection()

  const params = await searchParams
  const isSignUp = params.mode === 'signup'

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

  return (
    <div className="pw-auth-bg relative flex min-h-screen flex-col overflow-hidden">
      <Rings />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="flex items-center gap-2">
          <LogoMark />
          <span className="text-[15px] font-semibold tracking-tight text-neutral-900">
            Policywright
          </span>
        </Link>

        {(isSignUp || invite) && (
          <Link
            href="/login"
            className="flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-900 shadow-sm transition-colors hover:border-neutral-400"
          >
            Sign in
            <span aria-hidden>&rarr;</span>
          </Link>
        )}
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-6 pb-20">
        <div className="flex w-full flex-col items-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F1115] shadow-[0_10px_30px_-10px_rgba(15,17,21,0.6)]">
            <svg
              width="24"
              height="24"
              viewBox="0 0 16 16"
              fill="none"
              stroke="white"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M4 3.5h8M4 7h8M4 10.5h4" />
            </svg>
          </span>

          <h1 className="pw-display mt-6 text-center text-[34px] leading-none text-neutral-900 sm:text-[40px]">
            {invite
              ? 'You\u2019re invited.'
              : isSignUp
                ? 'Get set up.'
                : 'Welcome back.'}
          </h1>
          <p className="mt-3 text-center text-[15px] text-neutral-500">
            {invite
              ? `Join ${invite.agencyName} on Policywright.`
              : isSignUp
                ? 'Your policies, answerable in a few minutes.'
                : 'Your policies are waiting.'}
          </p>

          <div className="mt-8 w-full max-w-[400px]">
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
              />
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

/** Concentric arcs behind the form. */
function Rings() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg
        className="absolute left-1/2 top-1/2 h-[1400px] w-[1400px] -translate-x-1/2 -translate-y-1/2"
        viewBox="0 0 1400 1400"
        fill="none"
      >
        {[180, 280, 380, 480, 580, 680].map((r, i) => (
          <circle
            key={r}
            cx="700"
            cy="700"
            r={r}
            stroke={i % 2 === 0 ? '#6366F1' : '#22D3EE'}
            strokeOpacity={0.14 - i * 0.015}
            strokeWidth="1"
          />
        ))}
      </svg>
    </div>
  )
}
