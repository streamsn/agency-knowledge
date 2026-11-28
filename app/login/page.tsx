import { signIn, signUp } from '@/app/actions/auth'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; mode?: string }>
}) {
  const params = await searchParams
  const isSignUp = params.mode === 'signup'

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-xl font-semibold text-neutral-900 mb-1">
          Agency Knowledge
        </h1>
        <p className="text-sm text-neutral-500 mb-8">
          {isSignUp ? 'Create your agency account.' : 'Sign in to your account.'}
        </p>

        {params.error && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {params.error}
          </div>
        )}

        <form action={isSignUp ? signUp : signIn} className="space-y-4">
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
            className="w-full rounded-md bg-neutral-900 px-3 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            {isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-sm text-neutral-500">
          {isSignUp ? 'Already have an account? ' : 'No account yet? '}
          <a
            href={isSignUp ? '/login' : '/login?mode=signup'}
            className="text-neutral-900 underline underline-offset-4"
          >
            {isSignUp ? 'Sign in' : 'Create one'}
          </a>
        </p>
      </div>
    </main>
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
        className="block text-sm font-medium text-neutral-700 mb-1.5"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required
        className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-900"
      />
    </div>
  )
}
export const instant = false
