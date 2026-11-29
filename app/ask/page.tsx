import Link from 'next/link'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAgencyProfile } from '@/lib/profile'
import { AppShell } from '@/components/app-shell'
import { FileUpload } from '@/components/file-upload'
import { ProblemBanner } from '@/components/problem-banner'
import { Chat } from './chat'

export const instant = false

export default async function AskPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  await connection()

  const params = await searchParams
  const profile = await getAgencyProfile()
  const supabase = await createClient()

  const { count } = await supabase
    .from('documents')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'ready')

  return (
    <AppShell
      current="/ask"
      agencyName={profile.agencyName}
      userName={profile.userName}
      email={profile.email}
      role={profile.role}
    >
      <h1 className="pw-display text-[26px] leading-tight text-neutral-900">
        Ask
      </h1>
      <p className="mt-1.5 mb-7 text-sm text-neutral-500">
        Answers come only from your uploaded documents, with sources shown.
      </p>

      <ProblemBanner problem={profile.problem} />

      {count === 0 ? (
        <div>
          <p className="mb-3 text-sm text-neutral-700">
            Add a document and you can start asking about it in seconds.
          </p>

          {profile.agencyId ? (
            <FileUpload
              agencyId={profile.agencyId}
              documents={[]}
              variant="compact"
            />
          ) : (
            <p className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-6 text-sm text-neutral-500">
              Uploading is unavailable until the account problem above is
              sorted.
            </p>
          )}

          <p className="mt-4 text-xs text-neutral-500">
            Policies, carrier guidelines and written procedures all work. Scans
            won&rsquo;t &mdash; the file needs selectable text.{' '}
            <Link
              href="/documents"
              className="text-neutral-900 underline underline-offset-4"
            >
              Manage documents
            </Link>
          </p>
        </div>
      ) : (
        <Chat initialQuestion={params.q ?? ''} />
      )}
    </AppShell>
  )
}
