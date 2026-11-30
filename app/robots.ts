import type { MetadataRoute } from 'next'

import { SITE_URL as SITE } from '@/lib/site'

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
