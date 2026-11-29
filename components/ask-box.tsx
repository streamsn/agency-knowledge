'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

/**
 * The dashboard's question box. Sends the question straight to /ask,
 * which asks it on arrival, so staff never have to navigate first.
 */
export function AskBox({ disabled = false }: { disabled?: boolean }) {
  const router = useRouter()
  const [question, setQuestion] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const q = question.trim()
    if (!q) return
    router.push(`/ask?q=${encodeURIComponent(q)}`)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
      <input
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        disabled={disabled}
        placeholder="What is the liability limit on the Harbor Line auto policy?"
        className="flex-1 rounded-none border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 shadow-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900 disabled:bg-neutral-50 disabled:text-neutral-400"
      />
      <button
        type="submit"
        disabled={disabled || !question.trim()}
        className="rounded-none bg-neutral-900 px-5 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800 disabled:opacity-40 disabled:shadow-none"
      >
        Ask
      </button>
    </form>
  )
}
