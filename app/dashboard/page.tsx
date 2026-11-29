import Link from 'next/link'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAgencyProfile } from '@/lib/profile'
import { ProblemBanner } from '@/components/problem-banner'
import { AppShell } from '@/components/app-shell'
import { AskBox } from '@/components/ask-box'
import { EmptyState } from '@/components/empty-state'
import { FileIcon, ChatIcon } from '@/components/icons'

export const instant = false

export default async function DashboardPage() {
  await connection()

  const profile = await getAgencyProfile()
  const supabase = await createClient()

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

  const { data: recent } = await supabase
    .from('questions')
    .select('id, question, answered, created_at')
    .order('created_at', { ascending: false })
    .limit(6)

  const hasDocuments = (documentCount ?? 0) > 0
  const hasReady = (readyCount ?? 0) > 0
  const recentQuestions = (recent ?? []) as {
    id: string
    question: string
    answered: boolean
  }[]

  return (
    <AppShell
      current="/dashboard"
      agencyName={profile.agencyName}
      userName={profile.userName}
      email={profile.email}
      role={profile.role}
    >
      <h1 className="pw-display text-[26px] leading-tight text-neutral-900">
        Ask your policies
      </h1>
      <p className="mt-1.5 text-sm text-neutral-500">
        Answers come only from your uploaded documents, with sources shown.
      </p>

      <div className="mt-6">
        <ProblemBanner problem={profile.problem} />
      </div>

      <div className="mt-6">
        <AskBox disabled={!hasReady} />
        {!hasReady && (
          <p className="mt-2 text-xs text-neutral-400">
            Upload a document first and questions will work here.
          </p>
        )}
      </div>

      {!hasDocuments ? (
        <div className="mt-8 rounded-2xl border border-neutral-200 bg-white">
          <EmptyState
            icon={<FileIcon className="h-5 w-5" />}
            title="Upload your first policy"
            body="Add a policy, a carrier guideline or a written procedure. It takes a few seconds to process, and then your staff can ask about it."
            primary={{ href: '/documents', label: 'Upload documents' }}
          />
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <Stat
              label="Documents"
              value={documentCount ?? 0}
              href="/documents"
            />
            <Stat label="Questions this month" value={questionCount ?? 0} />
            <Stat label="Unanswered" value={unansweredCount ?? 0} />
          </div>

          <section className="mt-8 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
            <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-neutral-900">
                Recent questions
              </h2>
              <Link
                href="/history"
                className="text-xs text-neutral-500 hover:text-neutral-900"
              >
                See all history
              </Link>
            </div>

            {recentQuestions.length === 0 ? (
              <EmptyState
                icon={<ChatIcon className="h-5 w-5" />}
                title="No questions yet"
                body="When your staff start asking, the questions show up here — including the ones nothing in your documents could answer."
                primary={{ href: '/ask', label: 'Ask a question' }}
              />
            ) : (
              <ul className="divide-y divide-neutral-100">
                {recentQuestions.map((q) => (
                  <li
                    key={q.id}
                    className="flex items-center gap-3 px-5 py-3 text-sm"
                  >
                    <span className="truncate text-neutral-800">
                      {q.question}
                    </span>
                    {!q.answered && (
                      <span className="pw-plain ml-auto shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                        No answer in your files
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </AppShell>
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
      <div className="pw-plain text-2xl font-semibold tracking-tight text-neutral-900">
        {value}
      </div>
      <div className="mt-0.5 text-sm text-neutral-500">{label}</div>
    </>
  )

  const className =
    'rounded-2xl border border-neutral-200 bg-white px-5 py-4 transition-colors' +
    (href ? ' hover:border-neutral-400' : '')

  return href ? (
    <Link href={href} className={className}>
      {inner}
    </Link>
  ) : (
    <div className={className}>{inner}</div>
  )
}
