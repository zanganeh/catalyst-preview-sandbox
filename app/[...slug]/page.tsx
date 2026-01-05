import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import { renderPage, resolvePageMetadata } from '@/generated/page-renderer'
import { needsCanonicalRedirect, resolveRoute, resolveRedirect } from '@/generated/runtime/routing'
import {
  normalizeSearchParams,
  normalizeSlugParam,
  resolveMaybePromise
} from '@/generated/runtime/request-helpers'

interface CatchAllPageProps {
  params?: Promise<{ slug?: string[] }>
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

// Cache the route resolution for 60 seconds to improve performance
// This caches database queries at the data layer
const getCachedRouteResolution = unstable_cache(
  async (slugKey: string) => {
    const slugSegments = slugKey === '__root__' ? [] : slugKey.split('/')
    const headerRecord: Record<string, string> = {}
    const normalizedSearchParams: Record<string, string | string[]> = {}

    const requestContext: GeneratedProviderRequestContext = {
      requestId: `route:${slugKey}`,
      headers: headerRecord,
      searchParams: normalizedSearchParams
    }

    const redirectResolution = await resolveRedirect(slugSegments, { requestContext })
    const resolution = await resolveRoute(slugSegments, { requestContext })

    return {
      resolution,
      redirectResolution,
      slugSegments,
      headerRecord,
      normalizedSearchParams
    }
  },
  ['page-route-resolution'],
  { revalidate: 60, tags: ['pages'] }
)

async function resolveRouteForRequest({
  params,
  searchParams
}: CatchAllPageProps) {
  const resolvedParams = params ? await resolveMaybePromise(params) : undefined
  const slugSegments = normalizeSlugParam(resolvedParams?.slug)
  const slugKey = slugSegments.length > 0 ? slugSegments.join('/') : '__root__'

  // Use cached resolution for better performance
  return getCachedRouteResolution(slugKey)
}

// Enable ISR (Incremental Static Regeneration) for performance
// Pages will be cached and revalidated every 60 seconds
export const revalidate = 60

export async function generateMetadata({ params, searchParams }: CatchAllPageProps): Promise<Metadata> {
  const { resolution } = await resolveRouteForRequest({ params, searchParams })
  const metadata = resolvePageMetadata(resolution)
  if (!metadata) {
    return {}
  }
  return {
    title: metadata.title ?? undefined,
    description: metadata.description ?? undefined
  }
}

export default async function CatchAllPage({ params, searchParams }: CatchAllPageProps) {
  const {
    resolution,
    redirectResolution,
    slugSegments,
    headerRecord,
    normalizedSearchParams
  } = await resolveRouteForRequest({ params, searchParams })

  // Handle redirects first (before page resolution)
  if (redirectResolution.hasRedirect && redirectResolution.targetPath) {
    const redirectType = redirectResolution.redirect?.redirectType ?? 301
    if (redirectType === 301) {
      // 301 Permanent redirect (for SEO)
      permanentRedirect(redirectResolution.targetPath)
    } else {
      // 302 Temporary redirect
      redirect(redirectResolution.targetPath)
    }
  }

  if (needsCanonicalRedirect(resolution)) {
    permanentRedirect(resolution.canonicalPath || '/')
  }

  if (!resolution.payload) {
    notFound()
  }

  const url = slugSegments.length > 0 ? `/${slugSegments.join('/')}` : '/'
  return await renderPage(resolution, {
    headers: headerRecord,
    searchParams: normalizedSearchParams,
    url,
    requestId: `render:${slugSegments.join('/') || 'root'}`
  })
}
