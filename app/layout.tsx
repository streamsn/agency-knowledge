import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  )
}
