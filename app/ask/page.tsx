import Link from 'next/link'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { Nav } from '@/components/nav'
import { Chat } from './chat'

export const instant = false

export default async function AskPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  await connection()

  const params = await searchParams
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, agencies(name)')
    .single()

  const { count } = await supabase
    .from('documents')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'ready')

  const agencyName =
    (profile?.agencies as unknown as { name: string } | null)?.name ??
    'Your agency'

  return (
    <main className="min-h-screen bg-neutral-50">
      <Nav
        agencyName={agencyName}
        userName={profile?.full_name}
        current="/ask"
      />

      <div className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
          Ask
        </h1>
        <p className="mt-1.5 mb-7 text-sm text-neutral-500">
          Answers come only from your uploaded documents, with sources shown.
        </p>

        {count === 0 ? (
          <div className="rounded-xl border border-neutral-200 bg-white px-6 py-12 text-center">
            <h2 className="text-base font-semibold text-neutral-900">
              Nothing to ask about yet
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-neutral-500">
              Add a policy, a carrier guideline or a written procedure, and
              questions about it will be answerable here within seconds.
            </p>
            <Link
              href="/documents"
              className="mt-5 inline-block rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800"
            >
              Upload documents
            </Link>
          </div>
        ) : (
          <Chat initialQuestion={params.q ?? ''} />
        )}
      </div>
    </main>
  )
}
