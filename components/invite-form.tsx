'use client'

import { useState } from 'react'
import { acceptInvite } from '@/app/actions/auth'
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon, UserIcon } from '@/components/icons'

/**
 * Shown when someone opens an invite link. The email is fixed to the address
 * the invite was issued to — the database rejects anything else — so it is
 * displayed rather than typed.
 */
export function InviteForm({
  token,
  email,
  agencyName,
  error,
}: {
  token: string
  email: string
  agencyName: string
  error?: string
}) {
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)

  return (
    <form
      action={async (formData) => {
        setBusy(true)
        await acceptInvite(formData)
        setBusy(false)
      }}
      className="rounded-2xl border border-neutral-200 bg-white/90 p-6 shadow-[0_20px_60px_-30px_rgba(15,17,21,0.35)] backdrop-blur"
    >
      <input type="hidden" name="invite_token" value={token} />
      <input type="hidden" name="email" value={email} />

      <p className="mb-5 text-sm text-neutral-600">
        You&rsquo;ve been invited to join{' '}
        <span className="font-medium text-neutral-900">{agencyName}</span> on
        Policywright. Pick a password and you&rsquo;re in.
      </p>

      {error && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="space-y-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-600">
            Email
          </label>
          <div className="pw-field flex items-center gap-2 bg-neutral-50">
            <MailIcon className="h-4 w-4 shrink-0 text-neutral-400" />
            <span className="pw-plain truncate text-sm text-neutral-600">
              {email}
            </span>
          </div>
        </div>

        <div>
          <label
            htmlFor="full_name"
            className="mb-1.5 block text-xs font-medium text-neutral-600"
          >
            Your name
          </label>
          <div className="pw-field flex items-center gap-2">
            <UserIcon className="h-4 w-4 shrink-0 text-neutral-400" />
            <input
              id="full_name"
              name="full_name"
              required
              autoComplete="name"
              placeholder="Dana Reyes"
              className="w-full bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-medium text-neutral-600"
          >
            Password
          </label>
          <div className="pw-field flex items-center gap-2">
            <LockIcon className="h-4 w-4 shrink-0 text-neutral-400" />
            <input
              id="password"
              name="password"
              type={show ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className="w-full bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? 'Hide password' : 'Show password'}
              className="shrink-0 text-neutral-400 transition-colors hover:text-neutral-700"
            >
              {show ? (
                <EyeOffIcon className="h-4 w-4" />
              ) : (
                <EyeIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="pw-signin-btn mt-5 w-full disabled:opacity-60"
      >
        {busy ? 'Joining…' : `Join ${agencyName}`}
      </button>
    </form>
  )
}
