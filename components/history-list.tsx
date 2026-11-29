'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { CheckCircleIcon } from '@/components/icons'

export type HistoryRow = {
  id: string
  question: string
  answer: string | null
  answered: boolean
  sources:
    | {
        document: string
        page: number | null
        section: string | null
        excerpt: string
      }[]
    | null
  asked_at: string
  asked_by_name: string | null
}

function when(iso: string) {
  const then = new Date(iso)
  const mins = Math.round((Date.now() - then.getTime()) / 60000)
  if (Number.isNaN(mins)) return ''
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (mins < 60 * 24) return `${Math.round(mins / 60)}h ago`
  if (mins < 60 * 24 * 7) return `${Math.round(mins / (60 * 24))}d ago`
  return then.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function HistoryList({ rows }: { rows: HistoryRow[] }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [only, setOnly] = useState<'all' | 'answered' | 'unanswered'>('all')

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter((r) => {
      if (only === 'answered' && !r.answered) return false
      if (only === 'unanswered' && r.answered) return false
      if (!q) return true
      return (
        r.question.toLowerCase().includes(q) ||
        (r.answer ?? '').toLowerCase().includes(q)
      )
    })
  }, [rows, query, only])

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-5 py-10 text-center">
        <p className="text-sm font-medium text-neutral-800">
          Nothing asked yet
        </p>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-neutral-500">
          Once your team starts asking questions, every one of them shows up
          here with its answer.
        </p>
        <Link
          href="/ask"
          className="mt-5 inline-block rounded-none bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Ask the first question
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search past questions and answers"
          className="flex-1 rounded-none border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900"
        />
        <div className="pw-seg shrink-0">
          {(['all', 'answered', 'unanswered'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setOnly(k)}
              className={
                'pw-seg-tab ' + (only === k ? 'pw-seg-tab-active' : '')
              }
            >
              {k === 'all' ? 'All' : k === 'answered' ? 'Answered' : 'No answer'}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-8 text-center text-sm text-neutral-500">
          Nothing matches &ldquo;{query}&rdquo;.{' '}
          <Link
            href={`/ask?q=${encodeURIComponent(query)}`}
            className="text-neutral-900 underline underline-offset-4"
          >
            Ask it
          </Link>
        </p>
      ) : (
        <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
          {shown.map((row) => {
            const isOpen = open === row.id
            return (
              <li key={row.id}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : row.id)}
                  className="flex w-full items-start gap-3 py-4 text-left transition-colors hover:bg-neutral-50"
                >
                  <span
                    className={
                      'mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ' +
                      (row.answered ? 'bg-emerald-500' : 'bg-amber-500')
                    }
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-neutral-900">
                      {row.question}
                    </span>
                    <span className="mt-1 block text-xs text-neutral-500">
                      {row.asked_by_name || 'Someone'} · {when(row.asked_at)}
                      {!row.answered && ' · not in the documents'}
                    </span>
                  </span>
                  <span className="mt-0.5 shrink-0 text-xs text-neutral-400">
                    {isOpen ? 'Hide' : 'Show'}
                  </span>
                </button>

                {isOpen && (
                  <div className="pb-5 pl-[18px]">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-800">
                      {row.answer || 'No answer was recorded for this one.'}
                    </p>

                    {row.sources && row.sources.length > 0 && (
                      <div className="mt-4 border-l-2 border-neutral-200 pl-4">
                        <p className="mb-2 text-xs font-medium tracking-wide text-neutral-500 uppercase">
                          Sources
                        </p>
                        <ul className="space-y-3">
                          {row.sources.map((s, i) => (
                            <li key={i}>
                              <p className="flex items-center gap-1.5 text-xs font-medium text-neutral-800">
                                <CheckCircleIcon className="h-3.5 w-3.5 text-emerald-600" />
                                {s.document}
                                {s.page ? `, page ${s.page}` : ''}
                                {s.section ? ` — ${s.section}` : ''}
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                                {s.excerpt}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <Link
                      href={`/ask?q=${encodeURIComponent(row.question)}`}
                      className="mt-4 inline-block text-xs text-neutral-900 underline underline-offset-4"
                    >
                      Ask it again
                    </Link>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <p className="mt-4 text-xs text-neutral-500">
        Showing {shown.length} of {rows.length}
        {rows.length >= 300 && ' (most recent 300)'}
      </p>
    </div>
  )
}
