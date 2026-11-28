import { createClient } from '@/lib/supabase/server'
import { signOut } from '@/app/actions/auth'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, agencies(name)')
    .single()

  const agencyName =
    (profile?.agencies as unknown as { name: string } | null)?.name ??
    'Your agency'

  return (
    <main className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <span className="text-sm font-semibold text-neutral-900">
            {agencyName}
          </span>
          <form action={signOut}>
            <button className="text-sm text-neutral-500 hover:text-neutral-900">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-16">
        <h1 className="text-2xl font-semibold text-neutral-900">
          Signed in as {profile?.full_name ?? 'unknown'}
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          Upload and chat come next.
        </p>
      </div>
    </main>
  )
}
export const instant = false
