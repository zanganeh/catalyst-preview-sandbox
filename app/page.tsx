import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import { renderPage, resolvePageMetadata } from '@/generated/page-renderer'
import { getSlugRegistrySnapshot, needsCanonicalRedirect, resolveRoute, resolveRedirect } from '@/generated/runtime/routing'
import { normalizeSearchParams, resolveMaybePromise } from '@/generated/runtime/request-helpers'

interface RootPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

// Cache the root route resolution for 60 seconds to improve performance
const getCachedRootResolution = unstable_cache(
  async () => {
    const headerRecord: Record<string, string> = {}
    const normalizedSearchParams: Record<string, string | string[]> = {}

    const requestContext: GeneratedProviderRequestContext = {
      requestId: 'route:root',
      headers: headerRecord,
      searchParams: normalizedSearchParams
    }

    const redirectResolution = await resolveRedirect([], { requestContext })
    const resolution = await resolveRoute([], { requestContext })

    return {
      resolution,
      redirectResolution,
      headerRecord,
      normalizedSearchParams
    }
  },
  ['root-route-resolution'],
  { revalidate: 60, tags: ['pages'] }
)

async function resolveRootRoute(_searchParams?: Promise<Record<string, string | string[] | undefined>>) {
  // Use cached resolution for better performance
  return getCachedRootResolution()
}

// Enable ISR (Incremental Static Regeneration) for performance
// Pages will be cached and revalidated every 60 seconds
export const revalidate = 60

export async function generateMetadata({ searchParams }: RootPageProps): Promise<Metadata> {
  const { resolution } = await resolveRootRoute(searchParams)
  const metadata = resolvePageMetadata(resolution)
  if (!metadata) {
    return {}
  }
  return {
    title: metadata.title ?? undefined,
    description: metadata.description ?? undefined
  }
}

export default async function RootPage({ searchParams }: RootPageProps) {
  const { resolution, redirectResolution, headerRecord, normalizedSearchParams } = await resolveRootRoute(searchParams)

  // Handle redirects first (before page resolution)
  if (redirectResolution.hasRedirect && redirectResolution.targetPath) {
    const redirectType = redirectResolution.redirect?.redirectType ?? 301
    if (redirectType === 301) {
      permanentRedirect(redirectResolution.targetPath)
    } else {
      redirect(redirectResolution.targetPath)
    }
  }

  if (needsCanonicalRedirect(resolution)) {
    permanentRedirect(resolution.canonicalPath || '/')
  }

  if (!resolution.payload) {
    const registry = getSlugRegistrySnapshot().filter(entry => entry.slug.length > 0)
    if (registry.length > 0) {
      const target = '/' + registry[0].slug.join('/')
      redirect(target)
    }
    notFound()
  }

  return await renderPage(resolution, {
    headers: headerRecord,
    searchParams: normalizedSearchParams,
    url: '/',
    requestId: 'render:root'
  })
}
