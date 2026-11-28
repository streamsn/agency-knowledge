import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { signOut } from '@/app/actions/auth'

export const instant = false

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, agencies(name)')
    .single()

  const { count: documentCount } = await supabase
    .from('documents')
    .select('*', { count: 'exact', head: true })

  const since = new Date()
  since.setDate(1)
  const { count: questionCount } = await supabase
    .from('questions')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', since.toISOString())

  const { count: unansweredCount } = await supabase
    .from('questions')
    .select('*', { count: 'exact', head: true })
    .eq('answered', false)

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
          <div className="flex items-center gap-5">
            <Link
              href="/ask"
              className="text-sm text-neutral-500 hover:text-neutral-900"
            >
              Ask
            </Link>
            <Link
              href="/documents"
              className="text-sm text-neutral-500 hover:text-neutral-900"
            >
              Documents
            </Link>
            <form action={signOut}>
              <button className="text-sm text-neutral-500 hover:text-neutral-900">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-2xl font-semibold text-neutral-900">
          Signed in as {profile?.full_name ?? 'unknown'}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Ask questions about your agency&rsquo;s own documents.
        </p>

        <Link
          href="/ask"
          className="mt-8 block rounded-lg border border-neutral-200 bg-white px-5 py-6 hover:border-neutral-400"
        >
          <div className="text-sm font-medium text-neutral-900">
            Ask a question
          </div>
          <div className="mt-1 text-sm text-neutral-500">
            Answers come only from your uploaded documents, with sources shown.
          </div>
        </Link>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Stat label="Documents" value={documentCount ?? 0} href="/documents" />
          <Stat label="Questions this month" value={questionCount ?? 0} />
          <Stat label="Unanswered" value={unansweredCount ?? 0} />
        </div>
      </div>
    </main>
  )
}

function Stat({
  label,
  value,
  href,
}: {
  label: string
  value: number
  href?: string
}) {
  const inner = (
    <>
      <div className="text-2xl font-semibold text-neutral-900">{value}</div>
      <div className="mt-1 text-sm text-neutral-500">{label}</div>
    </>
  )

  const className =
    'rounded-lg border border-neutral-200 bg-white p-5' +
    (href ? ' hover:border-neutral-400' : '')

  return href ? (
    <Link href={href} className={className}>
      {inner}
    </Link>
  ) : (
    <div className={className}>{inner}</div>
  )
}
