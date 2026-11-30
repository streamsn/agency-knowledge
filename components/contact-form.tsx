'use client'

import { useState } from 'react'
import { sendContactMessage } from '@/app/actions/contact'

export function ContactForm() {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (sent) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 px-5 py-4">
        <p className="text-sm font-medium text-green-900">
          Got it. I’ll reply within one business day.
        </p>
        <p className="mt-1 text-sm text-green-800">
          Replies come from a person, in writing. No call unless you ask for one.
        </p>
      </div>
    )
  }

  return (
    <div>
      <form
        action={async (formData: FormData) => {
          setBusy(true)
          setError(null)
          const result = await sendContactMessage(formData)
          setBusy(false)
          if (result.ok) setSent(true)
          else setError(result.error)
        }}
        className="space-y-3"
      >
        <div>
          <label htmlFor="contact-name" className="text-xs font-medium text-neutral-500">
            Your name <span className="text-neutral-400">(optional)</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 shadow-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900"
            placeholder="Dana Whitlock"
          />
        </div>

        <div>
          <label htmlFor="contact-email" className="text-xs font-medium text-neutral-500">
            Email address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="mt-1.5 w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 shadow-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900"
            placeholder="you@youragency.com"
          />
        </div>

        <div>
          <label htmlFor="contact-message" className="text-xs font-medium text-neutral-500">
            What do you need?
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            minLength={10}
            rows={6}
            className="mt-1.5 w-full resize-y rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm leading-relaxed text-neutral-900 shadow-sm outline-none transition-colors placeholder:text-neutral-400 focus:border-neutral-900"
            placeholder="A question about the product, a request to see or delete your data, or anything else."
          />
        </div>

        {error && <p className="text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-[#0F1115] px-5 py-3 text-sm font-medium text-white shadow-[0_6px_20px_-6px_rgba(15,17,21,0.5)] transition-colors hover:bg-neutral-800 disabled:opacity-50 sm:w-auto"
        >
          {busy ? 'Sending…' : 'Send it'}
        </button>
      </form>
    </div>
  )
}
