import Link from 'next/link'
import { signOut } from '@/app/actions/auth'

const LINKS = [
  { href: '/dashboard', label: 'Home' },
  { href: '/ask', label: 'Ask' },
  { href: '/documents', label: 'Documents' },
  { href: '/settings', label: 'Settings' },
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
  current: '/dashboard' | '/ask' | '/documents' | '/settings'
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

/** The logo mark: three ruled lines, the last one short, like a dec page. */
export function LogoMark({ tone = 'brand' }: { tone?: 'brand' | 'muted' }) {
  return (
    <span
      className={
        'flex h-7 w-7 items-center justify-center rounded-md ' +
        (tone === 'brand' ? 'bg-[#1B4965]' : 'bg-white/10')
      }
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        stroke={tone === 'brand' ? 'white' : '#9CA3AF'}
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden
      >
        <path d="M4 3.5h8M4 7h8M4 10.5h4" />
      </svg>
    </span>
  )
}

export function Wordmark({ tone = 'brand' }: { tone?: 'brand' | 'muted' }) {
  return (
    <span className="flex items-center gap-2">
      <LogoMark tone={tone} />
      <span
        className={
          'text-[15px] font-semibold tracking-tight ' +
          (tone === 'brand' ? 'text-neutral-900' : 'text-neutral-400')
        }
      >
        Policywright
      </span>
    </span>
  )
}
