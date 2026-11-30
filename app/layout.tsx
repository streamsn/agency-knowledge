import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { Lato } from 'next/font/google'
import './globals.css'
import './policywright.css'

/**
 * Matcha Boom — headings.
 * Free for personal and commercial use (app/fonts/MatchaBoom-LICENSE.txt).
 * Caps-only typeface, so headings render uppercase by design.
 */
const matcha = localFont({
  src: './fonts/MatchaBoom.otf',
  variable: '--font-matcha',
  display: 'swap',
})

/**
 * Lato — body text. SIL Open Font License, free for commercial use.
 */
const lato = Lato({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-lato',
  display: 'swap',
})

const SITE =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: 'Policywright — Policy answers with the source attached',
    template: '%s — Policywright',
  },
  description:
    'Your staff ask questions about your agency’s own policies and procedures and get answers that show the exact document and page. It never searches the internet, and it says so when the answer is not there.',
  applicationName: 'Policywright',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Policywright — Policy answers with the source attached',
    description:
      'Private policy answers for independent insurance agencies, with the source shown on every answer.',
    url: SITE,
    siteName: 'Policywright',
    type: 'website',
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${matcha.variable} ${lato.variable} pw-body antialiased`}
      >
        {children}
      </body>
    </html>
  )
}
