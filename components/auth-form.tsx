'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signIn, signUp, signInWithProvider } from '@/app/actions/auth'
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
}: {
  mode: 'signin' | 'signup'
  error?: string
}) {
  const isSignUp = mode === 'signup'
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [oauthError, setOauthError] = useState<string | null>(null)

  async function oauth(provider: 'google' | 'facebook') {
    setOauthError(null)
    const result = await signInWithProvider(provider)
    if (!result.ok) setOauthError(result.error)
  }

  return (
    <div className="w-full max-w-[400px]">
      {(error || oauthError) && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {oauthError ?? error}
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
              <span className="cursor-default text-xs text-neutral-400 underline underline-offset-2">
                Forgot password?
              </span>
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="pw-signin-btn flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-[15px] font-semibold text-white disabled:opacity-60"
        >
          {busy ? 'Working…' : isSignUp ? 'Create account' : 'Sign in'}
          {!busy && <ArrowRightIcon className="h-[18px] w-[18px]" />}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-neutral-200" />
        <span className="text-xs text-neutral-400">or</span>
        <span className="h-px flex-1 bg-neutral-200" />
      </div>

      <div className="space-y-2.5">
        <OAuthButton onClick={() => oauth('google')} label="Continue with Google">
          <GoogleGlyph />
        </OAuthButton>
        <OAuthButton
          onClick={() => oauth('facebook')}
          label="Continue with Facebook"
        >
          <FacebookGlyph />
        </OAuthButton>
      </div>

      <p className="mt-7 text-center text-sm text-neutral-500">
        {isSignUp ? 'Already have an account? ' : 'New to Policywright? '}
        <Link
          href={isSignUp ? '/login' : '/login?mode=signup'}
          className="font-medium text-neutral-900 underline underline-offset-4"
        >
          {isSignUp ? 'Sign in' : 'Create one'}
        </Link>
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

function OAuthButton({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-[15px] font-medium text-neutral-800 transition-colors hover:border-neutral-400"
    >
      {children}
      {label}
    </button>
  )
}

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36a12 12 0 1 1 7.9-21l5.7-5.7A20 20 0 1 0 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8A12 12 0 0 1 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A11.9 11.9 0 0 1 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5A20 20 0 0 0 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 40.2 44 35 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
    </svg>
  )
}

function FacebookGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#1877F2"
        d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.6 4.5-4.6 1.3 0 2.6.2 2.6.2v2.9h-1.5c-1.5 0-1.9.9-1.9 1.8V12h3.3l-.5 3.5h-2.8v8.4A12 12 0 0 0 24 12z"
      />
    </svg>
  )
}
