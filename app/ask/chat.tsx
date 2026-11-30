'use client'

import { useState, useRef, useEffect } from 'react'
import { ask, type Source } from '@/app/actions/ask'
import { Loader } from '@/components/loader'
import { ArrowRightIcon } from '@/components/icons'

type Turn = {
  id: number
  question: string
  status: 'queued' | 'running' | 'done' | 'error'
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

let nextId = 1

/**
 * A request that never settles would leave a question spinning and block
 * everything queued behind it. Fail it instead, so the queue keeps moving.
 */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(
        () => reject(new Error('That took too long. Please ask it again.')),
        ms
      )
    ),
  ])
}

export function Chat({ initialQuestion = '' }: { initialQuestion?: string }) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [input, setInput] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLTextAreaElement>(null)
  const seeded = useRef(false)

  // Which question is in flight. A ref, not state, so the runner below can
  // never start two at once even if React re-renders mid-flight.
  const runningId = useRef<number | null>(null)

  // True while this component is on screen. Set on mount rather than at
  // declaration so React's development double-mount does not leave it false.
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  function enqueue(question: string) {
    setTurns((t) => [
      ...t,
      {
        id: nextId++,
        question,
        status: 'queued',
        answer: null,
        answered: false,
        sources: [],
      },
    ])
  }

  // Seed from /ask?q=… (the "Ask it again" links in History).
  useEffect(() => {
    if (seeded.current) return
    seeded.current = true
    const q = initialQuestion.trim()
    if (q) enqueue(q)
  }, [initialQuestion])

  /**
   * Serial runner. Questions are answered one at a time, in the order they
   * were asked, so a second question never jumps the first and the answers
   * cannot arrive out of order.
   */
  useEffect(() => {
    if (runningId.current !== null) return

    const next = turns.find((t) => t.status === 'queued')
    if (!next) return

    runningId.current = next.id
    setTurns((t) =>
      t.map((x) => (x.id === next.id ? { ...x, status: 'running' } : x))
    )

    // No cleanup-based cancellation here. This effect depends on `turns`, and
    // the line above changes `turns` — so a cleanup would fire for the run
    // that is still legitimately in flight, throw its answer away, and leave
    // the question spinning forever.
    withTimeout(ask(next.question), 90_000)
      .then((result) => {
        if (!alive.current) return
        setTurns((t) =>
          t.map((x) => {
            if (x.id !== next.id) return x
            return result.ok
              ? {
                  ...x,
                  status: 'done',
                  answer: result.answer,
                  answered: result.answered,
                  sources: result.sources,
                }
              : { ...x, status: 'error', error: result.error }
          })
        )
      })
      .catch((err: unknown) => {
        if (!alive.current) return
        setTurns((t) =>
          t.map((x) =>
            x.id === next.id
              ? {
                  ...x,
                  status: 'error',
                  error:
                    err instanceof Error ? err.message : 'Something went wrong.',
                }
              : x
          )
        )
      })
      .finally(() => {
        runningId.current = null
        // Nudge the effect so the next queued question starts.
        if (alive.current) setTurns((t) => [...t])
      })
  }, [turns])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [turns])

  function submit() {
    const question = input.trim()
    if (!question) return
    setInput('')
    enqueue(question)
  }

  function cancel(id: number) {
    setTurns((t) => t.filter((x) => x.id !== id || x.status !== 'queued'))
  }

  const waiting = turns.filter((t) => t.status === 'queued').length
  const anyRunning = turns.some((t) => t.status === 'running')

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

        {turns.map((turn, i) => {
          const ahead = turns
            .slice(0, i)
            .filter((t) => t.status === 'queued' || t.status === 'running')
            .length

          return (
            <div key={turn.id}>
              <p className="text-sm font-semibold text-neutral-900">
                {turn.question}
              </p>

              {turn.status === 'queued' && (
                <div className="mt-2.5 flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-neutral-400" />
                    Waiting
                    {ahead > 0 &&
                      ` — ${ahead} ${ahead === 1 ? 'question' : 'questions'} ahead`}
                  </span>
                  <button
                    onClick={() => cancel(turn.id)}
                    className="text-xs text-neutral-500 underline underline-offset-4 hover:text-neutral-900"
                  >
                    Remove
                  </button>
                </div>
              )}

              {turn.status === 'running' && (
                <div className="mt-4">
                  <Loader label="Reading your documents" />
                </div>
              )}

              {turn.status === 'error' && (
                <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {turn.error}
                </div>
              )}

              {turn.status === 'done' && turn.answer && (
                <div className="mt-3">
                  <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-neutral-800">
                    {turn.answer}
                  </p>

                  {turn.sources.length > 0 && (
                    <div className="mt-4 space-y-1.5">
                      <p className="pw-plain text-xs font-medium tracking-wide text-neutral-400 uppercase">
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
          )
        })}

        <div ref={endRef} />
      </div>

      {/* Message box */}
      <div className="sticky bottom-0 mt-8 bg-white pt-4 pb-2">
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
            placeholder={
              anyRunning
                ? 'Ask another — it will go in the queue.'
                : 'Type your question here.'
            }
            className="block w-full resize-y bg-transparent px-1 text-[15px] leading-relaxed text-neutral-900 outline-none placeholder:text-neutral-400"
          />
          <div className="mt-2 flex items-center justify-between px-1">
            <span className="pw-plain text-xs text-neutral-400">
              {waiting > 0
                ? `${waiting} waiting · answered in order`
                : 'Enter to send, Shift + Enter for a new line'}
            </span>
            <button
              onClick={submit}
              disabled={!input.trim()}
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
