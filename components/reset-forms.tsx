'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { requestPasswordReset, updatePassword } from '@/app/actions/auth'
import { MailIcon, LockIcon, EyeIcon, EyeOffIcon } from '@/components/icons'

function Field({
  name,
  placeholder,
  type = 'text',
  icon,
  trailing,
  autoComplete,
  minLength,
}: {
  name: string
  placeholder: string
  type?: string
  icon: React.ReactNode
  trailing?: React.ReactNode
  autoComplete?: string
  minLength?: number
}) {
  return (
    <div className="pw-field flex items-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3">
      <span className="shrink-0 text-neutral-400">{icon}</span>
      <input
        name={name}
        type={type}
        required
        minLength={minLength}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="min-w-0 flex-1 bg-transparent text-[15px] text-neutral-900 outline-none placeholder:text-neutral-400"
      />
      {trailing}
    </div>
  )
}

function Problem({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {children}
    </div>
  )
}

/** Step one: ask for the email. */
export function RequestResetForm({ error }: { error?: string }) {
  const [sent, setSent] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (sent) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 px-5 py-4">
        <p className="text-sm font-medium text-green-900">
          If that address has an account, a reset link is on its way.
        </p>
        <p className="mt-1 text-sm text-green-800">
          The link works once and expires in an hour. Check spam before asking
          for another.
        </p>
        <p className="mt-3 text-sm">
          <Link href="/login" className="font-medium text-green-900 underline underline-offset-4">
            Back to sign in
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div>
      {(problem ?? error) && <Problem>{problem ?? error}</Problem>}

      <form
        action={async (formData: FormData) => {
          setBusy(true)
          setProblem(null)
          const result = await requestPasswordReset(formData)
          setBusy(false)
          if (result.ok) setSent(true)
          else setProblem(result.error)
        }}
        className="space-y-3"
      >
        <Field
          name="email"
          type="email"
          placeholder="Email address"
          autoComplete="email"
          icon={<MailIcon className="h-[18px] w-[18px]" />}
        />
        <button
          type="submit"
          disabled={busy}
          className="pw-signin-btn flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-[15px] font-semibold disabled:opacity-60"
        >
          {busy ? 'Sending…' : 'Email me a reset link'}
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-neutral-500">
        Remembered it?{' '}
        <Link href="/login" className="font-medium text-neutral-900 underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </div>
  )
}

/** Step two: set the new password, using the session the link created. */
export function UpdatePasswordForm({ error }: { error?: string }) {
  const router = useRouter()
  const [show, setShow] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  if (done) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 px-5 py-4">
        <p className="text-sm font-medium text-green-900">
          Password changed. Taking you to your dashboard.
        </p>
      </div>
    )
  }

  return (
    <div>
      {(problem ?? error) && <Problem>{problem ?? error}</Problem>}

      <form
        action={async (formData: FormData) => {
          setBusy(true)
          setProblem(null)
          const result = await updatePassword(formData)
          setBusy(false)
          if (result.ok) {
            setDone(true)
            router.push('/dashboard')
          } else {
            setProblem(result.error)
          }
        }}
        className="space-y-3"
      >
        <Field
          name="password"
          type={show ? 'text' : 'password'}
          placeholder="New password"
          autoComplete="new-password"
          minLength={8}
          icon={<LockIcon className="h-[18px] w-[18px]" />}
          trailing={
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? 'Hide password' : 'Show password'}
              className="text-neutral-400 transition-colors hover:text-neutral-700"
            >
              {show ? (
                <EyeOffIcon className="h-[18px] w-[18px]" />
              ) : (
                <EyeIcon className="h-[18px] w-[18px]" />
              )}
            </button>
          }
        />
        <Field
          name="confirm"
          type={show ? 'text' : 'password'}
          placeholder="New password again"
          autoComplete="new-password"
          minLength={8}
          icon={<LockIcon className="h-[18px] w-[18px]" />}
        />

        <p className="text-xs text-neutral-400">At least 8 characters.</p>

        <button
          type="submit"
          disabled={busy}
          className="pw-signin-btn flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-[15px] font-semibold disabled:opacity-60"
        >
          {busy ? 'Saving…' : 'Save new password'}
        </button>
      </form>
    </div>
  )
}
