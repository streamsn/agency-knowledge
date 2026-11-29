import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { deleteDocument } from '@/app/actions/documents'
import { Nav } from '@/components/nav'
import { StatusFilter, type DocStatus } from '@/components/status-filter'
import { UploadForm } from './upload-form'

export const instant = false

type DocRow = {
  id: string
  name: string
  status: 'processing' | 'ready' | 'failed'
  created_at: string
}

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

  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, agency_id, agencies(name)')
    .single()

  const agencyId = profile?.agency_id as string | undefined
  const agencyName =
    (profile?.agencies as unknown as { name: string } | null)?.name ??
    'Your agency'

  const { data: documents } = await supabase
    .from('documents')
    .select('id, name, status, created_at')
    .order('created_at', { ascending: false })

  const all = (documents ?? []) as DocRow[]

  const counts: Record<DocStatus, number> = {
    all: all.length,
    ready: all.filter((d) => d.status === 'ready').length,
    processing: all.filter((d) => d.status === 'processing').length,
    failed: all.filter((d) => d.status === 'failed').length,
  }

  const rows = filter === 'all' ? all : all.filter((d) => d.status === filter)

  return (
    <main className="min-h-screen bg-neutral-50">
      <Nav
        agencyName={agencyName}
        userName={profile?.full_name}
        current="/documents"
      />

      <div className="mx-auto max-w-3xl px-6 py-14">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
          Documents
        </h1>
        <p className="mt-1.5 mb-7 text-sm text-neutral-500">
          Everything your staff can ask questions about.
        </p>

        {agencyId && <UploadForm agencyId={agencyId} />}

        {all.length > 0 && (
          <div className="mt-9">
            <StatusFilter current={filter} counts={counts} />
          </div>
        )}

        <div className="mt-6">
          {all.length === 0 ? (
            <div className="rounded-xl border border-neutral-200 bg-white px-6 py-10 text-center">
              <p className="text-sm font-medium text-neutral-900">
                No documents yet
              </p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-neutral-500">
                Once you add a file it will show as{' '}
                <span className="text-neutral-700">processing</span> for a few
                seconds while the text is read, then{' '}
                <span className="text-neutral-700">ready</span>. After that your
                staff can ask questions about it.
              </p>
            </div>
          ) : rows.length === 0 ? (
            <div className="rounded-xl border border-neutral-200 bg-white px-6 py-10 text-center">
              <p className="text-sm text-neutral-500">
                Nothing with that status right now.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 text-left text-xs uppercase tracking-wide text-neutral-400">
                    <th className="px-5 py-3 font-medium">Name</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="hidden px-5 py-3 font-medium sm:table-cell">
                      Added
                    </th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((doc) => (
                    <tr
                      key={doc.id}
                      className="border-b border-neutral-100 last:border-0"
                    >
                      <td className="px-5 py-3.5 text-neutral-900">
                        {doc.name}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={doc.status} />
                      </td>
                      <td className="hidden px-5 py-3.5 text-neutral-500 sm:table-cell">
                        {new Date(doc.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <form
                          action={async () => {
                            'use server'
                            await deleteDocument(doc.id)
                          }}
                        >
                          <button className="text-sm text-neutral-400 transition-colors hover:text-red-600">
                            Delete
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

function StatusBadge({ status }: { status: DocRow['status'] }) {
  const styles: Record<DocRow['status'], string> = {
    processing: 'bg-amber-50 text-amber-700 border-amber-200',
    ready: 'bg-green-50 text-green-700 border-green-200',
    failed: 'bg-red-50 text-red-700 border-red-200',
  }

  return (
    <span
      className={`inline-block rounded-full border px-2 py-0.5 text-xs ${styles[status]}`}
    >
      {status}
    </span>
  )
}
