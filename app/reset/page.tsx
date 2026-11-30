import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth-shell'
import { RequestResetForm } from '@/components/reset-forms'

// This route reads searchParams, so it cannot be prerendered.
export const instant = false

export const metadata: Metadata = {
  title: 'Reset your password',
  robots: { index: false, follow: false },
}

export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <AuthShell
      title="Forgot it?"
      subtitle="Put in the address you sign in with and we will email you a link to set a new password."
      backLabel="Sign in"
      backHref="/login"
    >
      <RequestResetForm error={error} />
    </AuthShell>
  )
}
