// From Uiverse.io by ashif_6672 - https://uiverse.io/ashif_6672/pretty-frog-18
// MIT License, Copyright (c) ashif_6672 (Ashif)
// Styles live in app/policywright.css under the pw-nf- prefix.

import Link from 'next/link'
import { Wordmark } from '@/components/nav'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <header className="px-6 py-5">
        <Link href="/">
          <Wordmark />
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-16">
        <div className="pw-nf-card">
          <div className="pw-nf-orb pw-nf-orb1" />
          <div className="pw-nf-orb pw-nf-orb2" />
          <div className="pw-nf-orb pw-nf-orb3" />
          <div className="pw-nf-orb pw-nf-orb4" />

          <div className="pw-nf-error-container">
            <div className="pw-nf-error-code">404</div>
            <div className="pw-nf-error-msg">Nothing to see here.</div>
            <Link href="/" className="pw-nf-home-btn">
              Go Home
            </Link>
          </div>

          <div className="pw-nf-duck-wrapper">
            <div className="pw-nf-duck">
              <div className="pw-nf-duck-inner">
                <div className="pw-nf-duck-mouth" />
                <div className="pw-nf-duck-head">
                  <div className="pw-nf-duck-eye" />
                  <div className="pw-nf-duck-white" />
                </div>
                <div className="pw-nf-duck-body" />
                <div className="pw-nf-duck-wing" />
              </div>
              <div className="pw-nf-duck-foot pw-nf-duck-foot1" />
              <div className="pw-nf-duck-foot pw-nf-duck-foot2" />
              <div className="pw-nf-surface" />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
