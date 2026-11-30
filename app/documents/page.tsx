import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getAgencyProfile } from '@/lib/profile'
import { AppShell } from '@/components/app-shell'
import { StatusFilter, type DocStatus } from '@/components/status-filter'
import { FileUpload, type UploadedDoc } from '@/components/file-upload'
import { ProblemBanner } from '@/components/problem-banner'

export const instant = false

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  await connection()

  const params = await searchParams
  const filter: DocStatus =
    params.status === 'ready' ||
    params.status === 'processing' ||
    params.status === 'failed'
      ? params.status
      : 'all'

  const profile = await getAgencyProfile()
  const supabase = await createClient()

  const { data: documents } = await supabase
    .from('documents')
    .select('id, name, status, created_at, error_message')
    .order('created_at', { ascending: false })

  const all = (documents ?? []) as UploadedDoc[]

  const counts: Record<DocStatus, number> = {
    all: all.length,
    ready: all.filter((d) => d.status === 'ready').length,
    processing: all.filter((d) => d.status === 'processing').length,
    failed: all.filter((d) => d.status === 'failed').length,
  }

  const rows = filter === 'all' ? all : all.filter((d) => d.status === filter)

  return (
    <AppShell
      current="/documents"
      agencyName={profile.agencyName}
      userName={profile.userName}
      email={profile.email}
      role={profile.role}
    >
      <h1 className="pw-display text-[26px] leading-tight text-neutral-900">
        Documents
      </h1>
      <p className="mt-1.5 mb-7 text-sm text-neutral-500">
        Everything your staff can ask questions about.
      </p>

      <ProblemBanner problem={profile.problem} />

      {all.length > 0 && (
        <div className="mb-5">
          <StatusFilter current={filter} counts={counts} />
        </div>
      )}

      {profile.agencyId ? (
        <FileUpload agencyId={profile.agencyId} documents={rows} />
      ) : (
        <p className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-6 text-sm text-neutral-500">
          Uploading is unavailable until the account problem above is sorted.
        </p>
      )}

      {all.length > 0 && rows.length === 0 && (
        <p className="mt-5 text-sm text-neutral-500">
          Nothing with that status right now.
        </p>
      )}
    </AppShell>
  )
}
