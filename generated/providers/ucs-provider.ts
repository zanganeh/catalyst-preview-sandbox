import { PrismaClient } from '@/lib/generated/prisma-client'
import type { GeneratedHeadDataProvider, GeneratedPagePayload, GeneratedProviderDiagnostic, GeneratedRedirectPayload, GeneratedSiteSnapshot } from './types'
import { getRuntimeConfig } from '@/generated/runtime/config'
import { buildUcsSiteSnapshot } from '@/lib/premium/headless/ucs/snapshot-builder'
import { loadSharedComponentsById, resolveUcsPageBySlug } from '@/lib/premium/headless/ucs/page-resolver'
import type { SnapshotSharedComponent } from '@/lib/premium/headless/site-snapshot/types'

type DiagnosticLevel = GeneratedProviderDiagnostic['level']
type SlugSegments = readonly string[]

let prismaInstance: PrismaClient | null = null

function getPrismaClient(): PrismaClient {
  const globalForPrisma = globalThis as unknown as { __generatedHeadPrisma?: PrismaClient }
  if (!prismaInstance) {
    prismaInstance = globalForPrisma.__generatedHeadPrisma ?? new PrismaClient()
    if (process.env.NODE_ENV !== 'production') {
      globalForPrisma.__generatedHeadPrisma = prismaInstance
    }
  }
  return prismaInstance
}

let lastDiagnostics: GeneratedProviderDiagnostic[] = []
let runtimeDiagnostics: GeneratedProviderDiagnostic[] = []
const slugCache = new Map<string, GeneratedPagePayload>()
const sharedComponentCache = new Map<string, SnapshotSharedComponent>()

function logDiagnostic(provider: string, diagnostic: GeneratedProviderDiagnostic): void {
  const payload = { provider, ...diagnostic }
  const level: DiagnosticLevel = diagnostic.level
  if (level === 'error') {
    console.error('head-runtime:diagnostic', payload)
    return
  }
  if (level === 'warn') {
    console.warn('head-runtime:diagnostic', payload)
    return
  }
  console.info('head-runtime:diagnostic', payload)
}

function clonePayload<T>(payload: T): T {
  return JSON.parse(JSON.stringify(payload)) as T
}

function sanitizeSlug(slug: SlugSegments): string[] {
  return Array.from(slug).map(segment => segment.trim()).filter(segment => segment.length > 0)
}

function canonicalizeSlug(slug: SlugSegments): string[] {
  return sanitizeSlug(slug).map(segment => segment.toLowerCase())
}

function toSlugKey(slug: SlugSegments): string {
  const canonical = canonicalizeSlug(slug)
  if (canonical.length === 0) {
    return '__root__'
  }
  return canonical.join('/')
}

export const ucsProvider: GeneratedHeadDataProvider = {
  name: 'ucs',
  supportsLiveData: true,
  async fetchSiteSnapshot() {
    const config = getRuntimeConfig()
    if (!config.websiteId) {
      throw new Error('Head runtime configuration is missing a websiteId; re-run the generator with --website-id')
    }

    const prisma = getPrismaClient()

    slugCache.clear()
    sharedComponentCache.clear()
    runtimeDiagnostics = []

    const { snapshot, diagnostics } = await buildUcsSiteSnapshot({
      prisma,
      websiteId: config.websiteId,
      templateOverrideKey: config.templateOverrideKey
    })

    lastDiagnostics = diagnostics.map(diagnostic => ({
      level: diagnostic.level,
      code: diagnostic.code,
      message: diagnostic.message,
      context: diagnostic.context
    }))

    lastDiagnostics.forEach(diagnostic => logDiagnostic('ucs', diagnostic))

    snapshot.sharedComponents.forEach(component => {
      sharedComponentCache.set(component.id, clonePayload(component))
    })

    return clonePayload(snapshot) as unknown as GeneratedSiteSnapshot
  },
  async resolvePageBySlug(slugSegments, _context) {
    const config = getRuntimeConfig()
    if (!config.websiteId) {
      throw new Error('Head runtime configuration is missing a websiteId; re-run the generator with --website-id')
    }

    const requestedSlug = sanitizeSlug(slugSegments)
    const slugKey = toSlugKey(requestedSlug)
    const canonicalSlug = canonicalizeSlug(requestedSlug)

    const cached = slugCache.get(slugKey)
    if (cached) {
      return clonePayload(cached)
    }

    const prisma = getPrismaClient()

    const result = await resolveUcsPageBySlug({
      prisma,
      websiteId: config.websiteId,
      slug: canonicalSlug,
      originalSlug: requestedSlug,
      sharedComponentCache
    })

    const mappedDiagnostics: GeneratedProviderDiagnostic[] = result.diagnostics.map(diagnostic => ({
      level: diagnostic.level,
      code: diagnostic.code,
      message: diagnostic.message,
      context: diagnostic.context
    }))

    runtimeDiagnostics = mappedDiagnostics

    mappedDiagnostics.forEach(diagnostic => logDiagnostic('ucs', diagnostic))

    if (!result.payload) {
      return null
    }

    const normalizedPayload = clonePayload(result.payload) as unknown as GeneratedPagePayload
    slugCache.set(slugKey, normalizedPayload)
    return clonePayload(normalizedPayload)
  },
  async preloadSharedComponents(ids) {
    const config = getRuntimeConfig()
    if (!config.websiteId || ids.length === 0) {
      return {}
    }

    const prisma = getPrismaClient()

    const components = await loadSharedComponentsById(
      prisma,
      config.websiteId,
      ids,
      sharedComponentCache
    )

    const result: Record<string, GeneratedPagePayload['sharedComponents'][number]> = {}
    components.forEach(component => {
      result[component.id] = clonePayload(component) as unknown as GeneratedPagePayload['sharedComponents'][number]
    })

    return result
  },
  async resolveRedirectByPath(path, context) {
    const config = getRuntimeConfig()
    if (!config.websiteId) {
      return null
    }

    const prisma = getPrismaClient()

    // Normalize the path for lookup
    const normalizedPath = path.toLowerCase().replace(/^\/+|\/+$/g, '')

    try {
      const redirect = await prisma.redirect.findFirst({
        where: {
          websiteId: config.websiteId,
          isActive: true,
          sourcePath: {
            in: [
              normalizedPath,
              `/${normalizedPath}`,
              normalizedPath === '' ? '/' : normalizedPath
            ]
          }
        }
      })

      if (!redirect) {
        return null
      }

      return {
        id: redirect.id,
        sourcePath: redirect.sourcePath,
        targetPath: redirect.targetPath,
        redirectType: redirect.redirectType,
        isActive: redirect.isActive,
        isExternal: redirect.isExternal,
        showInNav: redirect.showInNav,
        navLabel: redirect.navLabel ?? undefined,
        openInNewTab: redirect.openInNewTab
      }
    } catch (error) {
      const diagnostic: GeneratedProviderDiagnostic = {
        level: 'error',
        code: 'UCS_REDIRECT_RESOLUTION_ERROR',
        message: 'Failed to resolve redirect',
        context: {
          path,
          normalizedPath,
          error: error instanceof Error ? error.message : String(error)
        }
      }
      logDiagnostic('ucs', diagnostic)
      runtimeDiagnostics.push(diagnostic)
      return null
    }
  },
  async getDiagnostics() {
    return [...lastDiagnostics, ...runtimeDiagnostics]
  }
}
