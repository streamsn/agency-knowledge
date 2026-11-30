import Link from 'next/link'
import { LogoMark } from '@/components/nav'

/**
 * The frame every signed-out page shares: login, password reset, set a new
 * password. One shell means these pages cannot drift apart visually.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  backLabel,
  backHref,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
  backLabel?: string
  backHref?: string
}) {
  return (
    <div className="pw-auth-bg relative flex min-h-screen flex-col overflow-hidden">
      <div className="pw-grid-backdrop" aria-hidden />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="flex items-center gap-2">
          <LogoMark />
          <span className="text-[15px] font-semibold tracking-tight text-neutral-900">
            Policywright
          </span>
        </Link>

        {backLabel && backHref && (
          <Link
            href={backHref}
            className="flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-900 shadow-sm transition-colors hover:border-neutral-400"
          >
            {backLabel}
            <span aria-hidden>&rarr;</span>
          </Link>
        )}
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-6 pb-20">
        <div className="flex w-full flex-col items-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F1115] shadow-[0_10px_30px_-10px_rgba(15,17,21,0.6)]">
            <svg
              width="24"
              height="24"
              viewBox="0 0 16 16"
              fill="none"
              stroke="white"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M4 3.5h8M4 7h8M4 10.5h4" />
            </svg>
          </span>

          <h1 className="pw-display mt-6 text-center text-[34px] leading-none text-neutral-900 sm:text-[40px]">
            {title}
          </h1>
          <p className="mt-3 max-w-[380px] text-center text-[15px] text-neutral-500">
            {subtitle}
          </p>

          <div className="mt-8 w-full max-w-[400px]">{children}</div>

          <p className="mt-10 text-center text-xs text-neutral-400">
            <Link href="/terms" className="underline underline-offset-2 hover:text-neutral-600">
              Terms
            </Link>
            {' · '}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-neutral-600">
              Privacy
            </Link>
            {' · '}
            <Link href="/contact" className="underline underline-offset-2 hover:text-neutral-600">
              Contact
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
