import Link from 'next/link'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { Chat } from './chat'

export const instant = false

export default async function AskPage() {
  // This page is per-user and must never be prerendered.
  await connection()

  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('agencies(name)')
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
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <span className="text-sm font-semibold text-neutral-900">
            {agencyName}
          </span>
          <div className="flex items-center gap-5">
            <Link
              href="/documents"
              className="text-sm text-neutral-500 hover:text-neutral-900"
            >
              Documents
            </Link>
            <Link
              href="/dashboard"
              className="text-sm text-neutral-500 hover:text-neutral-900"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-10">
        {count === 0 ? (
          <div className="rounded-lg border border-neutral-200 bg-white px-5 py-6">
            <p className="text-sm font-medium text-neutral-900">
              No documents yet.
            </p>
            <p className="mt-1 text-sm text-neutral-500">
              <Link href="/documents" className="underline underline-offset-4">
                Upload some documents
              </Link>{' '}
              before asking questions.
            </p>
          </div>
        ) : (
          <Chat />
        )}
      </div>
    </main>
  )
}
