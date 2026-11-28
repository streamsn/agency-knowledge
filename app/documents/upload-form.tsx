'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { processDocument } from '@/app/actions/documents'

const ACCEPTED = '.pdf,.docx,.txt,.md'

export function UploadForm({ agencyId }: { agencyId: string }) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0 || busy) return

    setBusy(true)
    setError(null)
    const supabase = createClient()

    for (const file of Array.from(files)) {
      setStatus(`Uploading ${file.name}...`)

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
        await supabase.from('documents').update({ status: 'failed' }).eq('id', row.id)
        break
      }

      setStatus(`Reading ${file.name}...`)
      const result = await processDocument(row.id, storagePath, file.name)
      if (!result.ok) setError(result.error)
    }

    setBusy(false)
    setStatus(null)
    if (inputRef.current) inputRef.current.value = ''
    router.refresh()
  }

  return (
    <div>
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
        onClick={() => inputRef.current?.click()}
        className={[
          'cursor-pointer rounded-lg border-2 border-dashed px-6 py-12 text-center transition-colors',
          dragging
            ? 'border-neutral-900 bg-neutral-100'
            : 'border-neutral-300 bg-white hover:border-neutral-400',
          busy ? 'pointer-events-none opacity-60' : '',
        ].join(' ')}
      >
        <p className="text-sm font-medium text-neutral-900">
          {busy ? status : 'Drop files here, or click to choose'}
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          PDF, Word, text or markdown. Scanned documents will not work &mdash; the
          file needs selectable text.
        </p>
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
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
    </div>
  )
}
