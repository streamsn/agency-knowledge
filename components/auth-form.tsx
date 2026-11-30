'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signIn, signUp } from '@/app/actions/auth'
import {
  MailIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  UserIcon,
  ArrowRightIcon,
} from '@/components/icons'

export function AuthForm({
  mode,
  error,
  allowSignUp = false,
}: {
  mode: 'signin' | 'signup'
  error?: string
  /** Public sign-up is off unless ALLOW_PUBLIC_SIGNUP is set on the server. */
  allowSignUp?: boolean
}) {
  const isSignUp = mode === 'signup'
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)

  return (
    <div className="w-full max-w-[400px]">
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        action={async (formData: FormData) => {
          setBusy(true)
          await (isSignUp ? signUp(formData) : signIn(formData))
          setBusy(false)
        }}
        className="space-y-3"
      >
        {isSignUp && (
          <>
            <Field
              name="agency_name"
              placeholder="Agency name"
              icon={<UserIcon className="h-[18px] w-[18px]" />}
            />
            <Field
              name="full_name"
              placeholder="Your name"
              icon={<UserIcon className="h-[18px] w-[18px]" />}
            />
          </>
        )}

        <Field
          name="email"
          type="email"
          placeholder="Email address"
          autoComplete="email"
          icon={<MailIcon className="h-[18px] w-[18px]" />}
        />

        <div>
          <Field
            name="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            icon={<LockIcon className="h-[18px] w-[18px]" />}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-neutral-400 transition-colors hover:text-neutral-700"
              >
                {showPassword ? (
                  <EyeOffIcon className="h-[18px] w-[18px]" />
                ) : (
                  <EyeIcon className="h-[18px] w-[18px]" />
                )}
              </button>
            }
          />
          {!isSignUp && (
            <p className="mt-2 text-right">
              <Link
                href="/reset"
                className="text-xs text-neutral-500 underline underline-offset-2 transition-colors hover:text-neutral-900"
              >
                Forgot password?
              </Link>
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="pw-signin-btn flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-[15px] font-semibold disabled:opacity-60"
        >
          {busy ? 'Working…' : isSignUp ? 'Create account' : 'Sign in'}
          {!busy && <ArrowRightIcon className="h-[18px] w-[18px]" />}
        </button>
      </form>

      {/* Accounts are created by invitation (see the Terms), so the only
          honest footer here points at a human, not a sign-up form that the
          server rejects. */}
      <p className="mt-7 text-center text-sm text-neutral-500">
        {isSignUp ? (
          <>
            Already have an account?{' '}
            <Link
              href="/login"
              className="font-medium text-neutral-900 underline underline-offset-4"
            >
              Sign in
            </Link>
          </>
        ) : allowSignUp ? (
          <>
            New to Policywright?{' '}
            <Link
              href="/login?mode=signup"
              className="font-medium text-neutral-900 underline underline-offset-4"
            >
              Create one
            </Link>
          </>
        ) : (
          <>
            Accounts are set up for your agency.{' '}
            <Link
              href="/contact"
              className="font-medium whitespace-nowrap text-neutral-900 underline underline-offset-4"
            >
              Ask for access
            </Link>
          </>
        )}
      </p>
    </div>
  )
}

function Field({
  name,
  placeholder,
  type = 'text',
  icon,
  trailing,
  autoComplete,
}: {
  name: string
  placeholder: string
  type?: string
  icon: React.ReactNode
  trailing?: React.ReactNode
  autoComplete?: string
}) {
  return (
    <div className="pw-field flex items-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3">
      <span className="shrink-0 text-neutral-400">{icon}</span>
      <input
        name={name}
        type={type}
        required
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="min-w-0 flex-1 bg-transparent text-[15px] text-neutral-900 outline-none placeholder:text-neutral-400"
      />
      {trailing}
    </div>
  )
}
