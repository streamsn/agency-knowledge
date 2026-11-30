'use client'

import { useState } from 'react'
import { captureLead } from '@/app/actions/lead'

export function LeadForm({
  source,
  tone = 'light',
  buttonLabel = 'Show me how it answers',
  note,
}: {
  source: string
  tone?: 'light' | 'dark'
  buttonLabel?: string
  note?: string
}) {
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const dark = tone === 'dark'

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
      <div
        className={
          dark
            ? 'rounded-lg border border-white/15 bg-white/5 px-5 py-4 text-left'
            : 'rounded-lg border border-green-200 bg-green-50 px-5 py-4 text-left'
        }
      >
        <p
          className={
            dark
              ? 'text-sm font-medium text-white'
              : 'text-sm font-medium text-green-900'
          }
        >
          Got it. I&rsquo;ll reply personally within one business day.
        </p>
        <p className={dark ? 'mt-1 text-sm text-neutral-400' : 'mt-1 text-sm text-green-800'}>
          From a real person, in writing. No call, no calendar link.
        </p>
      </div>
    )
  }

  return (
    <div>
      <form action={action} className="flex flex-col gap-2 sm:flex-row">
        <input
          name="email"
          type="email"
          required
          placeholder="you@youragency.com"
          className={
            dark
              ? 'min-w-0 flex-1 rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-neutral-500 focus:border-white/40'
              : 'min-w-0 flex-1 rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 shadow-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900'
          }
        />
        <button
          type="submit"
          disabled={busy}
          className={
            dark
              ? 'shrink-0 rounded-lg bg-white px-5 py-3 text-sm font-medium text-[#0F1115] transition-colors hover:bg-neutral-200 disabled:opacity-50'
              : 'shrink-0 rounded-lg bg-[#0F1115] px-5 py-3 text-sm font-medium text-white shadow-[0_6px_20px_-6px_rgba(15,17,21,0.5)] transition-colors hover:bg-neutral-800 disabled:opacity-50'
          }
        >
          {busy ? 'Sending…' : buttonLabel}
        </button>
      </form>

      {error && (
        <p className={dark ? 'mt-2 text-sm text-red-300' : 'mt-2 text-sm text-red-700'}>
          {error}
        </p>
      )}

      {note && (
        <p className={dark ? 'mt-2.5 text-xs text-neutral-500' : 'mt-2.5 text-xs text-neutral-400'}>
          {note}
        </p>
      )}
    </div>
  )
}
