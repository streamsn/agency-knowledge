'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { ask, type Source } from '@/app/actions/ask'
import { Loader } from '@/components/loader'
import { ArrowRightIcon } from '@/components/icons'

type Turn = {
  question: string
  answer: string | null
  answered: boolean
  sources: Source[]
  error?: string
}

const SUGGESTIONS = [
  'What is the liability limit?',
  'What deductible applies?',
  'Is this covered?',
]

export function Chat({ initialQuestion = '' }: { initialQuestion?: string }) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLTextAreaElement>(null)
  const started = useRef(false)

  const run = useCallback(async (question: string) => {
    setBusy(true)
    setTurns((t) => [
      ...t,
      { question, answer: null, answered: false, sources: [] },
    ])

    const result = await ask(question)

    setTurns((t) => {
      const next = [...t]
      const last = next[next.length - 1]
      if (result.ok) {
        last.answer = result.answer
        last.answered = result.answered
        last.sources = result.sources
      } else {
        last.error = result.error
      }
      return next
    })
    setBusy(false)
  }, [])

  useEffect(() => {
    if (started.current) return
    started.current = true
    const q = initialQuestion.trim()
    if (q) void run(q)
  }, [initialQuestion, run])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [turns, busy])

  function submit() {
    const question = input.trim()
    if (!question || busy) return
    setInput('')
    void run(question)
  }

  return (
    <div className="flex min-h-[55vh] flex-col">
      <div className="flex-1 space-y-9">
        {turns.length === 0 && (
          <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-7">
            <p className="text-sm text-neutral-900">
              Ask anything about your agency&rsquo;s uploaded documents.
            </p>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500">
              Every answer shows the document and page it came from. If
              something isn&rsquo;t in your documents, it will say so rather
              than guess.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setInput(s)
                    boxRef.current?.focus()
                  }}
                  className="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-600 transition-colors hover:border-neutral-400 hover:text-neutral-900"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {turns.map((turn, i) => (
          <div key={i}>
            <p className="text-sm font-semibold text-neutral-900">
              {turn.question}
            </p>

            {turn.answer === null && !turn.error && (
              <div className="mt-4">
                <Loader label="Reading your documents" />
              </div>
            )}

            {turn.error && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {turn.error}
              </div>
            )}

            {turn.answer && (
              <div className="mt-3">
                <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-neutral-800">
                  {turn.answer}
                </p>

                {turn.sources.length > 0 && (
                  <div className="mt-4 space-y-1.5">
                    <p className="pw-plain text-xs font-medium uppercase tracking-wide text-neutral-400">
                      Sources
                    </p>
                    {turn.sources.map((s, j) => (
                      <details
                        key={j}
                        className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5"
                      >
                        <summary className="pw-plain cursor-pointer text-xs text-neutral-700">
                          {s.document}
                          {s.page ? `, page ${s.page}` : ''}
                          {s.section ? ` — ${s.section}` : ''}
                        </summary>
                        <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-neutral-500">
                          {s.excerpt}
                        </p>
                      </details>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        <div ref={endRef} />
      </div>

      {/* Message box */}
      <div className="sticky bottom-0 mt-8 bg-white pb-2 pt-4">
        <div className="pw-field rounded-2xl border border-neutral-200 bg-white p-3 transition-colors">
          <textarea
            ref={boxRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit()
              }
            }}
            rows={3}
            disabled={busy}
            placeholder="Type your question here."
            className="block w-full resize-y bg-transparent px-1 text-[15px] leading-relaxed text-neutral-900 outline-none placeholder:text-neutral-400 disabled:opacity-60"
          />
          <div className="mt-2 flex items-center justify-between px-1">
            <span className="pw-plain text-xs text-neutral-400">
              Enter to send, Shift + Enter for a new line
            </span>
            <button
              onClick={submit}
              disabled={busy || !input.trim()}
              className="flex items-center gap-1.5 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-40"
            >
              Ask
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
