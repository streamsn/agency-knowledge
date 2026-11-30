import Link from 'next/link'
import { LogoMark } from '@/components/nav'

/**
 * Shared frame for Terms and Privacy. Plain page, no nav chrome, so the
 * content is the only thing on screen.
 */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string
  /** Legal documents only; omitted on pages where a revision date is noise. */
  updated?: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-neutral-200">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-2">
            <LogoMark />
            <span className="text-[15px] font-semibold tracking-tight text-neutral-900">
              Policywright
            </span>
          </Link>
          <Link
            href="/"
            className="text-sm text-neutral-500 transition-colors hover:text-neutral-900"
          >
            Back to site
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-14">
        <h1 className="pw-display text-[32px] leading-tight text-neutral-900">
          {title}
        </h1>
        {updated && (
          <p className="mt-2 text-sm text-neutral-500">Last updated {updated}</p>
        )}
        <div className="mt-10 space-y-8">{children}</div>
      </main>

      <footer className="border-t border-neutral-200">
        <div className="mx-auto flex max-w-3xl flex-wrap gap-x-6 gap-y-2 px-6 py-8 text-sm text-neutral-500">
          <Link href="/terms" className="hover:text-neutral-900">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-neutral-900">
            Privacy
          </Link>
          <Link href="/contact" className="hover:text-neutral-900">
            Contact
          </Link>
          <Link href="/" className="hover:text-neutral-900">
            Home
          </Link>
        </div>
      </footer>
    </div>
  )
}

export function Clause({
  heading,
  children,
}: {
  heading: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h2 className="text-[17px] font-semibold text-neutral-900">{heading}</h2>
      <div className="mt-2.5 space-y-3 text-[15px] leading-relaxed text-neutral-700">
        {children}
      </div>
    </section>
  )
}
