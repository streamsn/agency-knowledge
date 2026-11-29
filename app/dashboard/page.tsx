import Link from 'next/link'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { Nav } from '@/components/nav'
import { AskBox } from '@/components/ask-box'

export const instant = false

export default async function DashboardPage() {
  await connection()

  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, agencies(name)')
    .single()

  const { count: readyCount } = await supabase
    .from('documents')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'ready')

  const { count: documentCount } = await supabase
    .from('documents')
    .select('*', { count: 'exact', head: true })

  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)

  const { count: questionCount } = await supabase
    .from('questions')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', monthStart.toISOString())

  const { count: unansweredCount } = await supabase
    .from('questions')
    .select('*', { count: 'exact', head: true })
    .eq('answered', false)

  const agencyName =
    (profile?.agencies as unknown as { name: string } | null)?.name ??
    'Your agency'

  const hasDocuments = (documentCount ?? 0) > 0
  const hasReady = (readyCount ?? 0) > 0

  return (
    <main className="min-h-screen bg-neutral-50">
      <Nav
        agencyName={agencyName}
        userName={profile?.full_name}
        current="/dashboard"
      />

      <div className="mx-auto max-w-3xl px-6 py-14">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
          Ask your policies
        </h1>
        <p className="mt-1.5 text-sm text-neutral-500">
          Answers come only from your uploaded documents, with sources shown.
        </p>

        <div className="mt-6">
          <AskBox disabled={!hasReady} />
          {!hasReady && (
            <p className="mt-2 text-xs text-neutral-400">
              Upload a document first and questions will work here.
            </p>
          )}
        </div>

        {!hasDocuments ? (
          <div className="mt-10 rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
            <h2 className="text-base font-semibold text-neutral-900">
              Upload your first policy
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-neutral-500">
              Add a policy, a carrier guideline or a written procedure. It takes
              a few seconds to process, and then your staff can ask about it.
            </p>
            <Link
              href="/documents"
              className="mt-5 inline-block rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800"
            >
              Upload documents
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            <Stat
              label="Documents"
              value={documentCount ?? 0}
              href="/documents"
            />
            <Stat label="Questions this month" value={questionCount ?? 0} />
            <Stat label="Unanswered" value={unansweredCount ?? 0} />
          </div>
        )}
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
      <div className="text-2xl font-semibold tracking-tight text-neutral-900">
        {value}
      </div>
      <div className="mt-0.5 text-sm text-neutral-500">{label}</div>
    </>
  )

  const className =
    'rounded-xl border border-neutral-200 bg-white px-5 py-4 transition-colors' +
    (href ? ' hover:border-neutral-400' : '')

  return href ? (
    <Link href={href} className={className}>
      {inner}
    </Link>
  ) : (
    <div className={className}>{inner}</div>
  )
}
