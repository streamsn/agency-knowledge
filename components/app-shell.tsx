import Link from 'next/link'
import { LogoMark } from '@/components/nav'
import { UserMenu } from '@/components/user-menu'
import { GridIcon, ChatIcon, HistoryIcon, FileIcon, GearIcon } from '@/components/icons'

export type ShellRoute =
  | '/dashboard'
  | '/ask'
  | '/history'
  | '/documents'
  | '/settings'

const LINKS: { href: ShellRoute; label: string; icon: React.ReactNode }[] = [
  { href: '/dashboard', label: 'Dashboard', icon: <GridIcon className="h-[18px] w-[18px]" /> },
  { href: '/ask', label: 'Ask', icon: <ChatIcon className="h-[18px] w-[18px]" /> },
  { href: '/history', label: 'History', icon: <HistoryIcon className="h-[18px] w-[18px]" /> },
  { href: '/documents', label: 'Documents', icon: <FileIcon className="h-[18px] w-[18px]" /> },
  { href: '/settings', label: 'Settings', icon: <GearIcon className="h-[18px] w-[18px]" /> },
]

/**
 * The signed-in shell: a sidebar with the agency, the four sections and the
 * user menu pinned to the bottom, beside a panelled content area.
 */
export function AppShell({
  current,
  agencyName,
  userName,
  email,
  role,
  children,
}: {
  current: ShellRoute
  agencyName: string
  userName: string
  email: string
  role: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-neutral-100 p-0 sm:p-5">
      <div className="mx-auto flex min-h-screen max-w-6xl overflow-hidden rounded-none border-neutral-200 bg-white sm:min-h-[calc(100vh-40px)] sm:rounded-2xl sm:border sm:shadow-[0_24px_60px_-40px_rgba(15,17,21,0.35)]">
        {/* Sidebar */}
        <aside className="hidden w-[232px] shrink-0 flex-col border-r border-neutral-200 bg-[#FBFBFC] p-4 md:flex">
          <Link href="/dashboard" className="flex items-center gap-2.5 px-2 py-2">
            <LogoMark />
            <span className="text-[15px] font-semibold tracking-tight text-neutral-900">
              {agencyName}
            </span>
          </Link>

          <nav className="mt-6 flex flex-col gap-0.5">
            {LINKS.map((link) => {
              const active = current === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ' +
                    (active
                      ? 'bg-white font-medium text-neutral-900 shadow-[0_1px_2px_rgba(15,17,21,0.06)] ring-1 ring-neutral-200'
                      : 'text-neutral-500 hover:bg-white/70 hover:text-neutral-900')
                  }
                >
                  <span className={active ? 'text-[#1B4965]' : ''}>{link.icon}</span>
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="mt-auto pt-6">
            <UserMenu
              name={userName}
              email={email}
              agency={agencyName}
              role={role}
            />
          </div>
        </aside>

        {/* Mobile top bar */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 md:hidden">
            <Link href="/dashboard" className="flex items-center gap-2">
              <LogoMark />
              <span className="text-sm font-semibold">{agencyName}</span>
            </Link>
            <nav className="flex items-center gap-1">
              {LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-label={link.label}
                  className={
                    'rounded-lg p-2 transition-colors ' +
                    (current === link.href
                      ? 'bg-neutral-100 text-[#1B4965]'
                      : 'text-neutral-400 hover:text-neutral-900')
                  }
                >
                  {link.icon}
                </Link>
              ))}
            </nav>
          </div>

          <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 sm:py-9">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}
