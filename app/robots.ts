import type { MetadataRoute } from 'next'

const SITE =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'http://localhost:3000'

/**
 * Let every crawler read the marketing page, including the AI ones, and keep
 * them out of the signed-in app.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/dashboard',
          '/ask',
          '/history',
          '/documents',
          '/settings',
          '/login',
          '/auth/',
        ],
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
  }
}
