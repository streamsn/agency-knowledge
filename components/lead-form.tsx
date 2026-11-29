'use client'

import { useState } from 'react'
import { captureLead } from '@/app/actions/lead'

export function LeadForm({
  source,
  compact = false,
}: {
  source: string
  compact?: boolean
}) {
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function action(formData: FormData) {
    setBusy(true)
    setError(null)
    formData.set('source', source)
    const result = await captureLead(formData)
    setBusy(false)
    if (result.ok) setDone(true)
    else setError(result.error)
  }

  if (done) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 px-5 py-4">
        <p className="text-sm font-medium text-green-900">
          Got it. The demo is on its way.
        </p>
        <p className="mt-1 text-sm text-green-800">
          It&rsquo;s 90 seconds, and it arrives from a real person, not an
          autoresponder.
        </p>
      </div>
    )
  }

  return (
    <div>
      <form
        action={action}
        className="flex flex-col gap-2 sm:flex-row sm:items-stretch"
      >
        <input
          name="email"
          type="email"
          required
          placeholder="you@youragency.com"
          className="min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 shadow-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900"
        />
        <button
          type="submit"
          disabled={busy}
          className="shrink-0 rounded-lg bg-neutral-900 px-5 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800 disabled:opacity-50"
        >
          {busy ? 'Sending…' : 'Send me the 90-second demo'}
        </button>
      </form>

      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}

      {!compact && (
        <p className="mt-2.5 text-xs text-neutral-400">
          No call, no calendar link. One email with a 90-second video.
        </p>
      )}
    </div>
  )
}
