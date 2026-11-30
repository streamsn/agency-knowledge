/**
 * The canonical origin for this deployment.
 *
 * Order matters:
 *   1. NEXT_PUBLIC_SITE_URL   — set this once there is a real domain.
 *   2. VERCEL_PROJECT_PRODUCTION_URL — always present on Vercel at build time,
 *      so production can never silently fall back to localhost.
 *   3. localhost              — local development only.
 *
 * Before this existed, every page shipped <link rel="canonical"
 * href="http://localhost:3000">, an og:url to match, and a sitemap full of
 * localhost URLs. A canonical tag pointing at an address Google cannot reach
 * is an instruction not to index the real one.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (explicit) return explicit.replace(/\/+$/, '')

  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (vercel) {
    return `https://${vercel.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`
  }

  return 'http://localhost:3000'
}

export const SITE_URL = siteUrl()
