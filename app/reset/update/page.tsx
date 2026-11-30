import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth-shell'
import { UpdatePasswordForm } from '@/components/reset-forms'

// This route reads searchParams, so it cannot be prerendered.
export const instant = false

export const metadata: Metadata = {
  title: 'Set a new password',
  robots: { index: false, follow: false },
}

export default async function UpdatePasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <AuthShell
      title="New password."
      subtitle="Pick something you have not used elsewhere. This signs you in straight afterwards."
    >
      <UpdatePasswordForm error={error} />
    </AuthShell>
  )
}
