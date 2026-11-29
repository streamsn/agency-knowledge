'use client'

import { useState } from 'react'
import { createInvite, revokeInvite } from '@/app/actions/team'
import type { Invite, Member } from '@/lib/team-types'

export function TeamPanel({
  members,
  invites,
  isAdmin,
  youId,
}: {
  members: Member[]
  invites: Invite[]
  isAdmin: boolean
  youId: string | null
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [link, setLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const pending = invites.filter((i) => !i.accepted_at)

  async function invite(formData: FormData) {
    setBusy(true)
    setError(null)
    setLink(null)
    setCopied(false)
    const result = await createInvite(formData)
    if (result.ok) {
      setLink(result.link ?? null)
    } else {
      setError(result.error)
    }
    setBusy(false)
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Copying failed — select the link and copy it manually.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2.5 text-xs font-medium text-neutral-600">
          In this agency
        </p>
        <ul className="divide-y divide-neutral-100 rounded-xl border border-neutral-200">
          {members.map((m) => (
            <li
              key={m.id}
              className="flex items-center justify-between px-4 py-2.5"
            >
              <span className="truncate text-sm text-neutral-800">
                {m.full_name || 'Unnamed'}
                {m.id === youId && (
                  <span className="ml-1.5 text-xs text-neutral-400">you</span>
                )}
              </span>
              <span className="shrink-0 text-xs text-neutral-500 capitalize">
                {m.role}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {pending.length > 0 && (
        <div>
          <p className="mb-2.5 text-xs font-medium text-neutral-600">
            Waiting to join
          </p>
          <ul className="divide-y divide-neutral-100 rounded-xl border border-neutral-200">
            {pending.map((i) => (
              <li key={i.id} className="px-4 py-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="pw-plain truncate text-sm text-neutral-800">
                    {i.email}
                  </span>
                  <div className="flex shrink-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        copy(
                          `${window.location.origin}/login?invite=${i.token}`
                        )
                      }
                      className="text-xs text-neutral-900 underline underline-offset-4"
                    >
                      Copy link
                    </button>
                    {isAdmin && (
                      <form
                        action={async (fd) => {
                          const r = await revokeInvite(fd)
                          if (!r.ok) setError(r.error)
                        }}
                      >
                        <input type="hidden" name="invite_id" value={i.id} />
                        <button
                          type="submit"
                          className="text-xs text-red-700 underline underline-offset-4"
                        >
                          Cancel
                        </button>
                      </form>
                    )}
                  </div>
                </div>
                <p className="mt-0.5 text-xs text-neutral-400">
                  {i.role} · expires{' '}
                  {new Date(i.expires_at).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isAdmin ? (
        <div>
          <p className="mb-2.5 text-xs font-medium text-neutral-600">
            Invite someone
          </p>
          <form action={invite} className="flex flex-col gap-2 sm:flex-row">
            <input
              name="email"
              type="email"
              required
              placeholder="dana@agency.com"
              className="pw-field flex-1 text-sm text-neutral-900 outline-none placeholder:text-neutral-400"
            />
            <select
              name="role"
              defaultValue="staff"
              className="pw-field shrink-0 text-sm text-neutral-900 outline-none"
            >
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
            <button
              type="submit"
              disabled={busy}
              className="shrink-0 rounded-none bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
            >
              {busy ? 'Creating…' : 'Create link'}
            </button>
          </form>

          <p className="mt-2 text-xs text-neutral-500">
            Policywright doesn&rsquo;t send the email. You get a link to send
            them yourself. It only works for that address and expires in 14
            days.
          </p>

          {link && (
            <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <p className="mb-2 text-xs font-medium text-emerald-900">
                Send them this link
              </p>
              <p className="pw-plain mb-2 text-xs break-all text-emerald-900">
                {link}
              </p>
              <button
                type="button"
                onClick={() => copy(link)}
                className="rounded-none bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-800"
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm text-neutral-500">
          Only an admin can invite people to this agency.
        </p>
      )}

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">
          {error}
        </p>
      )}
    </div>
  )
}
