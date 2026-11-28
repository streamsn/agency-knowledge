import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { deleteDocument } from '@/app/actions/documents'
import { UploadForm } from './upload-form'

export const instant = false

type DocRow = {
  id: string
  name: string
  status: 'processing' | 'ready' | 'failed'
  created_at: string
}

export default async function DocumentsPage() {
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('agency_id, agencies(name)')
    .single()

  const agencyId = profile?.agency_id as string | undefined
  const agencyName =
    (profile?.agencies as unknown as { name: string } | null)?.name ??
    'Your agency'

  const { data: documents } = await supabase
    .from('documents')
    .select('id, name, status, created_at')
    .order('created_at', { ascending: false })

  const rows = (documents ?? []) as DocRow[]

  return (
    <main className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <span className="text-sm font-semibold text-neutral-900">
            {agencyName}
          </span>
          <Link
            href="/dashboard"
            className="text-sm text-neutral-500 hover:text-neutral-900"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="text-2xl font-semibold text-neutral-900">Documents</h1>
        <p className="mt-1 mb-8 text-sm text-neutral-500">
          Everything your staff can ask questions about.
        </p>

        {agencyId && <UploadForm agencyId={agencyId} />}

        <div className="mt-10">
          {rows.length === 0 ? (
            <p className="text-sm text-neutral-500">No documents yet.</p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 text-left text-xs uppercase tracking-wide text-neutral-500">
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Added</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((doc) => (
                    <tr
                      key={doc.id}
                      className="border-b border-neutral-100 last:border-0"
                    >
                      <td className="px-4 py-3 text-neutral-900">{doc.name}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={doc.status} />
                      </td>
                      <td className="px-4 py-3 text-neutral-500">
                        {new Date(doc.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <form
                          action={async () => {
                            'use server'
                            await deleteDocument(doc.id)
                          }}
                        >
                          <button className="text-sm text-neutral-400 hover:text-red-600">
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
