'use client'

import { useState } from 'react'
import {
  updateAgencyName,
  updateFullName,
  deleteAllDocuments,
  type ActionResult,
} from '@/app/actions/settings'

function Status({ result }: { result: ActionResult | null }) {
  if (!result) return null
  if (result.ok) {
    return (
      <p className="mt-2 text-sm text-green-700">
        {result.message ?? 'Saved.'}
      </p>
    )
  }
  return <p className="mt-2 text-sm text-red-700">{result.error}</p>
}

export function AgencyNameForm({
  initial,
  canEdit,
}: {
  initial: string
  canEdit: boolean
}) {
  const [result, setResult] = useState<ActionResult | null>(null)
  const [busy, setBusy] = useState(false)

  return (
    <form
      action={async (formData: FormData) => {
        setBusy(true)
        setResult(await updateAgencyName(formData))
        setBusy(false)
      }}
    >
      <label
        htmlFor="agency_name"
        className="mb-1.5 block text-xs font-medium text-neutral-600"
      >
        Agency name
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="agency_name"
          name="agency_name"
          defaultValue={initial}
          disabled={!canEdit}
          className="min-w-0 flex-1 rounded-none border border-neutral-300 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-neutral-900 disabled:bg-neutral-50 disabled:text-neutral-400"
        />
        <button
          disabled={!canEdit || busy}
          className="shrink-0 rounded-none bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-40"
        >
          {busy ? 'Saving…' : 'Save'}
        </button>
      </div>
      {!canEdit && (
        <p className="mt-2 text-xs text-neutral-400">
          Only an admin can change this.
        </p>
      )}
      <Status result={result} />
    </form>
  )
}

export function FullNameForm({ initial }: { initial: string }) {
  const [result, setResult] = useState<ActionResult | null>(null)
  const [busy, setBusy] = useState(false)

  return (
    <form
      action={async (formData: FormData) => {
        setBusy(true)
        setResult(await updateFullName(formData))
        setBusy(false)
      }}
    >
      <label
        htmlFor="full_name"
        className="mb-1.5 block text-xs font-medium text-neutral-600"
      >
        Your name
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="full_name"
          name="full_name"
          defaultValue={initial}
          className="min-w-0 flex-1 rounded-none border border-neutral-300 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-neutral-900"
        />
        <button
          disabled={busy}
          className="shrink-0 rounded-none bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-40"
        >
          {busy ? 'Saving…' : 'Save'}
        </button>
      </div>
      <Status result={result} />
    </form>
  )
}

export function DeleteAllForm({ count }: { count: number }) {
  const [result, setResult] = useState<ActionResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState(false)

  if (!open) {
    return (
      <div>
        <button
          onClick={() => setOpen(true)}
          disabled={count === 0}
          className="rounded-none border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:text-neutral-400"
        >
          Delete all documents
        </button>
        {count === 0 && (
          <p className="mt-2 text-xs text-neutral-400">
            Nothing to delete yet.
          </p>
        )}
        <Status result={result} />
      </div>
    )
  }

  return (
    <form
      action={async (formData: FormData) => {
        setBusy(true)
        const r = await deleteAllDocuments(formData)
        setResult(r)
        setBusy(false)
        if (r.ok) setOpen(false)
      }}
    >
      <p className="text-sm text-neutral-700">
        This removes all {count} document{count === 1 ? '' : 's'}, their stored
        files and everything your staff can ask about. It cannot be undone.
      </p>
      <p className="mt-2 text-sm text-neutral-700">
        Type <span className="pw-plain font-semibold">DELETE</span> to confirm.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          name="confirm"
          autoComplete="off"
          placeholder="DELETE"
          className="pw-plain min-w-0 flex-1 rounded-none border border-red-300 bg-white px-3 py-2 text-sm outline-none focus:border-red-600"
        />
        <button
          disabled={busy}
          className="shrink-0 rounded-none bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
        >
          {busy ? 'Deleting…' : 'Delete everything'}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="shrink-0 rounded-none border border-neutral-300 px-4 py-2 text-sm text-neutral-700 hover:border-neutral-900"
        >
          Cancel
        </button>
      </div>
      <Status result={result} />
    </form>
  )
}
