import type { Metadata } from 'next'
import localFont from 'next/font/local'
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
 * LT Rogile — body text.
 * Personal-use license (app/fonts/LTRogile-LICENSE.txt).
 * Commercial use needs a license from luminotypefonts.com.
 */
const rogile = localFont({
  src: './fonts/LTRogile-Regular.ttf',
  variable: '--font-rogile',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Policywright — Policy answers with the source attached',
  description:
    'Your staff ask questions about your agency’s own policies and procedures and get answers that show the exact document and page. It never searches the internet, and it says so when the answer is not there.',
  openGraph: {
    title: 'Policywright — Policy answers with the source attached',
    description:
      'Private policy answers for independent insurance agencies, with the source shown on every answer.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${matcha.variable} ${rogile.variable} pw-body antialiased`}
      >
        {children}
      </body>
    </html>
  )
}
