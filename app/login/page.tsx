import Link from 'next/link'
import { connection } from 'next/server'
import { signIn, signUp } from '@/app/actions/auth'
import { Wordmark } from '@/components/nav'

export const instant = false

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; mode?: string }>
}) {
  await connection()

  const params = await searchParams
  const isSignUp = params.mode === 'signup'

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <header className="px-6 py-5">
        <Link href="/">
          <Wordmark />
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-20">
        <div className="w-full max-w-[340px]">
          <h1 className="text-center text-xl font-semibold tracking-tight text-neutral-900">
            {isSignUp ? 'Create your agency account' : 'Sign in'}
          </h1>
          <p className="mt-1.5 text-center text-sm leading-relaxed text-neutral-500">
            Policy answers from your agency&rsquo;s own documents, with the
            source shown every time.
          </p>

          <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
            {params.error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {params.error}
              </div>
            )}

            <form action={isSignUp ? signUp : signIn} className="space-y-3.5">
              {isSignUp && (
                <>
                  <Field name="agency_name" label="Agency name" />
                  <Field name="full_name" label="Your name" />
                </>
              )}
              <Field name="email" label="Email" type="email" />
              <Field name="password" label="Password" type="password" />

              <button
                type="submit"
                className="w-full rounded-lg bg-neutral-900 px-3 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800"
              >
                {isSignUp ? 'Create account' : 'Sign in'}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <span className="h-px flex-1 bg-neutral-200" />
              <span className="text-xs text-neutral-400">
                {isSignUp ? 'Already signed up?' : 'New here?'}
              </span>
              <span className="h-px flex-1 bg-neutral-200" />
            </div>

            <Link
              href={isSignUp ? '/login' : '/login?mode=signup'}
              className="block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-center text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-900"
            >
              {isSignUp ? 'Sign in instead' : 'Create an account'}
            </Link>
          </div>

          <p className="mt-6 text-center text-xs text-neutral-400">
            Your documents stay private to your agency.{' '}
            <Link href="/" className="underline underline-offset-2">
              What is Policywright?
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}

function Field({
  name,
  label,
  type = 'text',
}: {
  name: string
  label: string
  type?: string
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-xs font-medium text-neutral-600"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required
        autoComplete={
          type === 'password'
            ? 'current-password'
            : type === 'email'
              ? 'email'
              : 'off'
        }
        className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none transition-colors focus:border-neutral-900"
      />
    </div>
  )
}
