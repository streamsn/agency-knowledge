'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  processDocument,
  deleteDocument,
  retryDocument,
} from '@/app/actions/documents'
import {
  UploadCloudIcon,
  TrashIcon,
  CheckCircleIcon,
} from '@/components/icons'
import { Loader } from '@/components/loader'

const ACCEPTED = '.pdf,.docx,.txt,.md'

export type UploadedDoc = {
  id: string
  name: string
  status: 'processing' | 'ready' | 'failed'
  error_message?: string | null
  created_at?: string
  size?: number | null
}

export function FileUpload({
  agencyId,
  documents,
  variant = 'full',
}: {
  agencyId: string
  documents: UploadedDoc[]
  /** 'compact' renders the dropzone on its own, with no card or file list. */
  variant?: 'full' | 'compact'
}) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  // Reprocess used to swallow its own failures, so a broken retry looked
  // identical to one that had not been clicked.
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0 || busy) return

    setBusy(true)
    setError(null)
    const supabase = createClient()

    for (const file of Array.from(files)) {
      setStatus(`Uploading ${file.name}`)

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
      const storagePath = `${agencyId}/${Date.now()}-${safeName}`

      const { data: row, error: rowError } = await supabase
        .from('documents')
        .insert({
          agency_id: agencyId,
          name: file.name,
          storage_path: storagePath,
          status: 'processing',
        })
        .select('id')
        .single()

      if (rowError || !row) {
        setError(rowError?.message ?? 'Could not create the document record.')
        break
      }

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(storagePath, file, { upsert: false })

      if (uploadError) {
        setError(uploadError.message)
        await supabase
          .from('documents')
          .update({
            status: 'failed',
            error_message:
              'The file never finished uploading. Check your connection and try again.',
          })
          .eq('id', row.id)
        break
      }

      setStatus(`Reading ${file.name}`)
      const result = await processDocument(row.id, storagePath, file.name)
      if (!result.ok) setError(result.error)
    }

    setBusy(false)
    setStatus(null)
    if (inputRef.current) inputRef.current.value = ''
    router.refresh()
  }

  const dropzone = (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        handleFiles(e.dataTransfer.files)
      }}
      onClick={() => !busy && inputRef.current?.click()}
      className={
        'flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ' +
        (dragging
          ? 'border-[#1B4965] bg-[#1B4965]/[0.04]'
          : 'border-neutral-300 bg-white hover:border-neutral-400') +
        (busy ? ' pointer-events-none opacity-70' : '')
      }
    >
      {busy ? (
        <Loader label={status ?? 'Working'} />
      ) : (
        <>
          <span className="text-neutral-700">
            <UploadCloudIcon className="h-6 w-6" />
          </span>
          <p className="mt-3 text-sm font-semibold text-neutral-900">
            Drag &amp; drop or click to upload
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            .pdf, .docx, .txt, .md &bull; Max 50 MB
          </p>
        </>
      )}
    </div>
  )

  if (variant === 'compact') {
    return (
      <div>
        {dropzone}
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      {/* Header */}
      <div className="flex items-start gap-3.5 px-6 py-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
          <UploadCloudIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-semibold text-neutral-900">
            Upload documents
          </h3>
          <p className="mt-0.5 text-sm text-neutral-500">
            Policies, carrier guidelines and written procedures.
          </p>
        </div>
      </div>

      {/* Dropzone */}
      <div className="px-6 pb-6">
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            handleFiles(e.dataTransfer.files)
          }}
          onClick={() => !busy && inputRef.current?.click()}
          className={
            'flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ' +
            (dragging
              ? 'border-[#1B4965] bg-[#1B4965]/[0.04]'
              : 'border-neutral-300 bg-neutral-50/60 hover:border-neutral-400') +
            (busy ? ' pointer-events-none opacity-70' : '')
          }
        >
          {busy ? (
            <Loader label={status ?? 'Working'} />
          ) : (
            <>
              <span className="text-neutral-400">
                <UploadCloudIcon className="h-7 w-7" />
              </span>
              <p className="mt-3 text-sm font-semibold text-neutral-900">
                Choose a file or drag &amp; drop it here.
              </p>
              <p className="pw-plain mt-1 text-xs text-neutral-500">
                PDF, Word, text and markdown. Scans won&rsquo;t work &mdash; the
                file needs selectable text.
              </p>
              <span className="mt-4 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-900 shadow-sm transition-colors hover:border-neutral-900">
                Browse file
              </span>
            </>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
      </div>

      {notice && (
        <div
          className={
            'border-t px-6 py-3 text-sm ' +
            (notice.startsWith('Could not')
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-neutral-100 bg-neutral-50 text-neutral-700')
          }
        >
          {notice}
        </div>
      )}

      {/* File list */}
      {documents.length > 0 && (
        <ul className="divide-y divide-neutral-100 border-t border-neutral-100">
          {documents.map((doc) => (
            <li key={doc.id} className="flex items-center gap-3.5 px-6 py-3.5">
              <span className="pw-plain flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-[10px] font-bold text-neutral-500">
                {extension(doc.name)}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-neutral-900">
                  {doc.name}
                </p>
                <p className="pw-plain text-xs text-neutral-500">
                  <StatusText status={doc.status} stalled={isStalled(doc)} />
                </p>
                {(doc.status === 'failed' || isStalled(doc)) && (
                  <div className="mt-1.5">
                    {doc.error_message && (
                      <p className="text-xs leading-relaxed text-red-700">
                        {doc.error_message}
                      </p>
                    )}
                    <form
                      action={async () => {
                        setNotice(null)
                        const r = await retryDocument(doc.id)
                        setNotice(
                          r.ok
                            ? `Reprocessed ${doc.name}.`
                            : `Could not reprocess ${doc.name}: ${r.error}`
                        )
                      }}
                    >
                      <button className="mt-1 text-xs text-neutral-900 underline underline-offset-4">
                        Try again
                      </button>
                    </form>
                  </div>
                )}

                {doc.status === 'ready' && (
                  <form
                    action={async () => {
                      setNotice(`Reprocessing ${doc.name}…`)
                      const r = await retryDocument(doc.id)
                      setNotice(
                        r.ok
                          ? `Reprocessed ${doc.name}.`
                          : `Could not reprocess ${doc.name}: ${r.error}`
                      )
                    }}
                  >
                    <button className="mt-1 text-xs text-neutral-400 underline underline-offset-4 transition-colors hover:text-neutral-900">
                      Reprocess
                    </button>
                  </form>
                )}
              </div>

              <span className="shrink-0">
                {doc.status === 'ready' && (
                  <span className="text-green-600">
                    <CheckCircleIcon className="h-5 w-5" />
                  </span>
                )}
                {doc.status === 'processing' && (
                  <span
                    className={
                      'pw-plain text-xs ' +
                      (isStalled(doc) ? 'text-red-600' : 'text-amber-600')
                    }
                  >
                    {isStalled(doc) ? 'Stalled' : 'Reading'}
                  </span>
                )}
                {doc.status === 'failed' && (
                  <span className="pw-plain text-xs text-red-600">Failed</span>
                )}
              </span>

              <form
                action={async () => {
                  await deleteDocument(doc.id)
                }}
                className="shrink-0"
              >
                <button
                  aria-label={`Delete ${doc.name}`}
                  className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <TrashIcon className="h-[18px] w-[18px]" />
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/**
 * Processing takes seconds. Anything still "processing" after five minutes
 * never finished — the request died somewhere — so say so rather than
 * leaving a spinner running forever.
 */
function isStalled(doc: UploadedDoc) {
  if (doc.status !== 'processing') return false
  if (!doc.created_at) return false
  const started = new Date(doc.created_at).getTime()
  if (Number.isNaN(started)) return false
  return Date.now() - started > 5 * 60 * 1000
}

function StatusText({
  status,
  stalled,
}: {
  status: UploadedDoc['status']
  stalled: boolean
}) {
  if (status === 'ready') return <>Ready &bull; staff can ask about it</>
  if (status === 'processing') {
    return stalled ? <>Stopped partway through</> : <>Processing</>
  }
  return <>Could not be read</>
}

function extension(name: string) {
  const bits = name.split('.')
  return bits.length > 1 ? bits[bits.length - 1].toUpperCase().slice(0, 4) : 'FILE'
}
