'use client'

import { useState, useRef, useEffect } from 'react'
import { ask, type Source } from '@/app/actions/ask'

type Turn = {
  question: string
  answer: string | null
  answered: boolean
  sources: Source[]
  error?: string
}

export function Chat() {
  const [turns, setTurns] = useState<Turn[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [turns, busy])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const question = input.trim()
    if (!question || busy) return

    setInput('')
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
  }

  return (
    <div className="flex min-h-[60vh] flex-col">
      <div className="flex-1 space-y-8">
        {turns.length === 0 && (
          <div className="rounded-lg border border-neutral-200 bg-white px-5 py-6">
            <p className="text-sm text-neutral-900">
              Ask anything about your agency&rsquo;s uploaded documents.
            </p>
            <p className="mt-2 text-sm text-neutral-500">
              Answers come only from those documents, and every answer shows its
              source. If something isn&rsquo;t in them, it will say so rather
              than guess.
            </p>
          </div>
        )}

        {turns.map((turn, i) => (
          <div key={i}>
            <p className="text-sm font-semibold text-neutral-900">
              {turn.question}
            </p>

            {turn.answer === null && !turn.error && (
              <p className="mt-3 text-sm text-neutral-400">Looking...</p>
            )}

            {turn.error && (
              <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {turn.error}
              </div>
            )}

            {turn.answer && (
              <div className="mt-3">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-800">
                  {turn.answer}
                </p>

                {turn.sources.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
                      Sources
                    </p>
                    {turn.sources.map((s, j) => (
                      <details
                        key={j}
                        className="rounded-md border border-neutral-200 bg-white px-3 py-2"
                      >
                        <summary className="cursor-pointer text-xs text-neutral-700">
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

      <form onSubmit={submit} className="sticky bottom-0 mt-8 bg-neutral-50 py-4">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="What is the liability limit on the auto policy?"
            disabled={busy}
            className="flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none focus:border-neutral-900 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="rounded-md bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-40"
          >
            Ask
          </button>
        </div>
      </form>
    </div>
  )
}
