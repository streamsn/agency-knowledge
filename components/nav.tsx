import Link from 'next/link'
import { signOut } from '@/app/actions/auth'

const LINKS = [
  { href: '/dashboard', label: 'Home' },
  { href: '/ask', label: 'Ask' },
  { href: '/documents', label: 'Documents' },
] as const

/**
 * The one nav used by every signed-in screen. Same links, same order,
 * Sign out always present.
 */
export function Nav({
  agencyName,
  userName,
  current,
}: {
  agencyName: string
  userName?: string | null
  current: '/dashboard' | '/ask' | '/documents'
}) {
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-6 px-6 py-3.5">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="shrink-0">
            <Wordmark />
          </Link>

          <nav className="flex items-center gap-1">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={
                  'rounded-md px-2.5 py-1.5 text-sm transition-colors ' +
                  (current === link.href
                    ? 'bg-neutral-100 font-medium text-neutral-900'
                    : 'text-neutral-500 hover:text-neutral-900')
                }
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden text-xs text-neutral-400 sm:inline">
            {userName ? `${userName} · ${agencyName}` : agencyName}
          </span>
          <form action={signOut}>
            <button className="text-sm text-neutral-500 transition-colors hover:text-neutral-900">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}

export function Wordmark({ muted = false }: { muted?: boolean }) {
  return (
    <span
      className={
        'text-[15px] font-semibold tracking-tight ' +
        (muted ? 'text-neutral-500' : 'text-neutral-900')
      }
    >
      Policywright
    </span>
  )
}
