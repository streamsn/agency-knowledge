'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const ITEMS = [
  { id: 'top', label: 'Home' },
  { id: 'problem', label: 'Why' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'faq', label: 'Questions' },
] as const

/**
 * Floating pill nav. Highlights whichever section fills most of the screen,
 * and always shows Home while you are still near the top.
 */
export function PillNav({ signedIn = false }: { signedIn?: boolean }) {
  const [active, setActive] = useState<string>('top')

  useEffect(() => {
    const sections = ITEMS.map((i) => document.getElementById(i.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    )

    function pick() {
      // Near the top of the page, Home wins regardless of what is intersecting.
      if (window.scrollY < 240) {
        setActive('top')
        return
      }

      const middle = window.innerHeight / 2
      let best: { id: string; distance: number } | null = null

      for (const el of sections) {
        const box = el.getBoundingClientRect()
        if (box.bottom < 0 || box.top > window.innerHeight) continue
        const centre = box.top + box.height / 2
        const distance = Math.abs(centre - middle)
        if (!best || distance < best.distance) {
          best = { id: el.id, distance }
        }
      }

      if (best) setActive(best.id)
    }

    pick()
    window.addEventListener('scroll', pick, { passive: true })
    window.addEventListener('resize', pick)
    return () => {
      window.removeEventListener('scroll', pick)
      window.removeEventListener('resize', pick)
    }
  }, [])

  return (
    <div className="pw-pillnav">
      {ITEMS.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          onClick={() => setActive(item.id)}
          className={
            'pw-pillnav-item ' +
            (active === item.id ? 'pw-pillnav-item-active' : '')
          }
        >
          {item.label}
        </a>
      ))}

      <span className="mx-1 h-5 w-px bg-neutral-200" aria-hidden />

      <Link
        href={signedIn ? '/dashboard' : '/login'}
        className="pw-pillnav-item pw-pillnav-signin"
      >
        {signedIn ? 'Dashboard' : 'Sign in'}
      </Link>
    </div>
  )
}
