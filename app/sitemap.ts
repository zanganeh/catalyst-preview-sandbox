import type { MetadataRoute } from 'next'
import { activeProvider } from '@/generated/providers'

// ISR sitemap - revalidates every hour from database
export const revalidate = 3600

/**
 * Generate sitemap.xml for SEO
 * Uses provider to fetch pages from database
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://example.com"

  try {
    // Fetch site snapshot from provider (includes all pages)
    const snapshot = await activeProvider.fetchSiteSnapshot()
    const pages = snapshot?.pages || []

    // Build sitemap entries from all pages
    // Note: Pages in the snapshot are real content pages, not redirect sources
    const sitemapEntries: MetadataRoute.Sitemap = pages
      .filter(page => !page.metadata?.draft) // Exclude draft pages
      .map(page => {
        const url = page.fullPath === '/'
          ? baseUrl
          : `${baseUrl}${page.fullPath}`

        return {
          url,
          lastModified: new Date(),
          changeFrequency: 'weekly' as const,
          priority: page.fullPath === '/' ? 1.0 : 0.8
        }
      })

    return sitemapEntries
  } catch (error) {
    console.error('head-runtime:sitemap-error', { error })
    return []
  }
}
