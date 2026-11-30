'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { signOut } from '@/app/actions/auth'
import {
  UserIcon,
  GearIcon,
  CardIcon,
  LogoutIcon,
  SparkIcon,
} from '@/components/icons'

export function UserMenu({
  name,
  email,
  agency,
  role,
}: {
  name: string
  email: string
  agency: string
  role: string
}) {
  const [open, setOpen] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onClick(e: MouseEvent) {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const initials =
    name
      .split(' ')
      .map((p) => p[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase() || '?'

  return (
    <div ref={wrapper} className="relative">
      {open && (
        <div className="absolute bottom-full left-0 z-50 mb-2 w-[270px] overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-[0_20px_50px_-20px_rgba(15,17,21,0.35)]">
          <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3.5">
            <Avatar initials={initials} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-neutral-900">
                {name}
              </p>
              <p className="pw-plain truncate text-xs text-neutral-500">
                {email}
              </p>
            </div>
          </div>

          <div className="p-1.5">
            <Row href="/settings" icon={<UserIcon className="h-[18px] w-[18px]" />}>
              Profile
            </Row>
            <Row icon={<SparkIcon className="h-[18px] w-[18px]" />} badge="Active">
              Answer engine
            </Row>
            <Row icon={<CardIcon className="h-[18px] w-[18px]" />} badge="Agency">
              Plan
            </Row>
            <Row href="/settings" icon={<GearIcon className="h-[18px] w-[18px]" />}>
              Settings
            </Row>
          </div>

          <div className="border-t border-neutral-100 p-1.5">
            <Link
          href="/privacy"
          className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-neutral-700 transition-colors hover:bg-neutral-50"
        >
          Terms &amp; privacy
        </Link>

        <form action={signOut}>
              <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50">
                <LogoutIcon className="h-[18px] w-[18px]" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-xl border border-transparent px-2 py-2 text-left transition-colors hover:border-neutral-200 hover:bg-white"
      >
        <Avatar initials={initials} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-neutral-900">
            {name}
          </span>
          <span className="block truncate text-xs capitalize text-neutral-500">
            {role} · {agency}
          </span>
        </span>
      </button>
    </div>
  )
}

function Avatar({ initials }: { initials: string }) {
  return (
    <span className="pw-plain flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B4965] text-xs font-semibold text-white">
      {initials}
    </span>
  )
}

function Row({
  children,
  icon,
  href,
  badge,
}: {
  children: React.ReactNode
  icon: React.ReactNode
  href?: string
  badge?: string
}) {
  const inner = (
    <>
      <span className="text-neutral-500">{icon}</span>
      <span className="flex-1 text-sm text-neutral-800">{children}</span>
      {badge && (
        <span className="pw-plain rounded-full bg-[#1B4965]/10 px-2 py-0.5 text-[11px] font-medium text-[#1B4965]">
          {badge}
        </span>
      )}
    </>
  )

  const className =
    'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-neutral-100'

  return href ? (
    <Link href={href} className={className}>
      {inner}
    </Link>
  ) : (
    <div className={`${className} cursor-default`}>{inner}</div>
  )
}
