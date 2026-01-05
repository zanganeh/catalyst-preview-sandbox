import { activeProvider } from '@/generated/providers'
import { loadSiteSnapshot, registerSnapshotRefreshListener } from '@/generated/runtime/site-data'
import type {
  GeneratedPagePayload,
  GeneratedPageStructurePayload,
  GeneratedProviderRequestContext,
  GeneratedSiteSnapshot,
  GeneratedSnapshotPage,
  GeneratedSnapshotSharedComponent,
  GeneratedSnapshotStructureNode
} from '@/generated/providers/types'
import { resolveSharedComponentReference } from '@/lib/premium/types/site-builder/component-instance'

type SlugSegments = string[]

export interface GeneratedSlugRegistryEntry {
  pageId: string
  slug: string[]
  canonicalSlug: string[]
  canonicalFullPath: string
  originalSlug: string[]
  originalFullPath: string
  fullPath: string
  templateKey: string | null
  title: string
  aliasOf?: string | null
  structureId?: string | null
  parentId?: string | null
}

interface StructureIndexData {
  nodes: GeneratedSnapshotStructureNode[]
  childrenByParent: Record<string, string[]>
  pageToStructure: Record<string, string | null>
}

interface ResolveRouteOptions {
  requestContext?: GeneratedProviderRequestContext
  refresh?: boolean
  preferLive?: boolean
}

export interface RouteResolution {
  slug: SlugSegments
  matchedSlug: SlugSegments
  canonicalSlug: SlugSegments
  canonicalPath: string
  shouldRedirect: boolean
  entry: GeneratedSlugRegistryEntry | null
  payload: GeneratedPagePayload | null
  source: 'static' | 'live' | 'cache' | 'none'
  aliasResolved: boolean
}

/**
 * Redirect entry from site snapshot
 */
export interface GeneratedRedirect {
  id: string
  sourcePath: string
  targetPath: string
  redirectType: number
  isActive: boolean
  isExternal: boolean
  showInNav: boolean
  navLabel?: string
  openInNewTab: boolean
  source?: string
  description?: string
}

/**
 * Result of redirect resolution
 */
export interface RedirectResolution {
  hasRedirect: boolean
  redirect: GeneratedRedirect | null
  targetPath: string | null
  isExternal: boolean
}

const staticRegistryEntries: GeneratedSlugRegistryEntry[] = []
const staticStructureIndex: StructureIndexData = {
  "nodes": [],
  "childrenByParent": {},
  "pageToStructure": {}
}
const staticRedirects: GeneratedRedirect[] = []

// Build redirect map for fast lookup by source path
const redirectMap = new Map<string, GeneratedRedirect>()
staticRedirects.forEach(redirect => {
  if (redirect.isActive) {
    // Normalize the source path for lookup
    const normalizedPath = redirect.sourcePath.toLowerCase().replace(/^\/+|\/+$/g, '')
    const key = normalizedPath === '' ? '__root__' : normalizedPath
    redirectMap.set(key, redirect)
  }
})

const registryMap = new Map<string, GeneratedSlugRegistryEntry>()
staticRegistryEntries.forEach(entry => {
  const key = toSlugKey(entry.canonicalSlug ?? entry.slug)
  registryMap.set(key, cloneRegistryEntry(entry))
})

const dynamicPayloadCache = new Map<string, GeneratedPagePayload>()
const dynamicStructureCache = new Map<string, GeneratedPageStructurePayload>()

const structureNodeById = new Map<string, GeneratedSnapshotStructureNode>(
  staticStructureIndex.nodes.map(node => [node.id, node])
)

function clearDynamicEntry(key: string): void {
  dynamicPayloadCache.delete(key)
  dynamicStructureCache.delete(key)
}

const childrenByParent = new Map<string, string[]>(
  Object.entries(staticStructureIndex.childrenByParent)
)

const pageToStructure = new Map<string, string | null>(
  Object.entries(staticStructureIndex.pageToStructure)
)

function normalizeSlug(slug: SlugSegments): SlugSegments {
  return Array.from(slug)
    .map(segment => segment.trim().toLowerCase())
    .filter(segment => segment.length > 0)
}

function sanitizeSlug(slug: SlugSegments): SlugSegments {
  return Array.from(slug)
    .map(segment => segment.trim())
    .filter(segment => segment.length > 0)
}

function toSlugKey(slug: SlugSegments): string {
  const normalized = normalizeSlug(slug)
  if (normalized.length === 0) {
    return '__root__'
  }
  return normalized.join('/')
}

function slugKeyToSegments(slugKey: string): SlugSegments {
  if (slugKey === '__root__') {
    return []
  }
  return slugKey.split('/').filter(segment => segment.length > 0)
}

function slugSegmentsToPath(segments: SlugSegments): string {
  if (segments.length === 0) {
    return '/'
  }
  return '/' + segments.join('/')
}

function pathToSegments(path: string): SlugSegments {
  const trimmed = path.replace(/^\/+|\/+$/g, '')
  if (!trimmed) {
    return []
  }
  return trimmed.split('/').filter(segment => segment.length > 0)
}

function segmentsEqualCaseSensitive(a: SlugSegments, b: SlugSegments): boolean {
  if (a.length !== b.length) {
    return false
  }
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) {
      return false
    }
  }
  return true
}

interface RegistryResolution {
  slugKey: string
  entry: GeneratedSlugRegistryEntry | null
  matchedAlias: boolean
  trail: string[]
}

function resolveRegistryEntry(slugKey: string): RegistryResolution {
  const visited = new Set<string>()
  const trail: string[] = []
  let currentKey = slugKey

  while (true) {
    if (visited.has(currentKey)) {
      console.warn('head-runtime:alias-cycle', { slugKey, trail })
      return {
        slugKey,
        entry: registryMap.get(slugKey) ?? null,
        matchedAlias: trail.length > 0,
        trail: trail.slice()
      }
    }

    visited.add(currentKey)
    trail.push(currentKey)

    const entry = registryMap.get(currentKey)
    if (!entry || !entry.aliasOf) {
      return {
        slugKey: currentKey,
        entry: entry ?? null,
        matchedAlias: trail.length > 1,
        trail: trail.slice()
      }
    }

    currentKey = entry.aliasOf
  }
}

/**
 * Resolves a redirect for the given path segments.
 * When provider supports live data, fetches from database (dynamic).
 * Otherwise, uses static redirects baked in at export time.
 * Returns redirect info if a redirect exists, null otherwise.
 */
export async function resolveRedirect(
  slugSegments: SlugSegments,
  context?: { requestContext?: GeneratedProviderRequestContext }
): Promise<RedirectResolution> {
  const normalizedPath = normalizeSlug(slugSegments).join('/')
  const path = '/' + normalizedPath

  // When provider supports live data, use dynamic redirects from database
  // This ensures redirects can be changed without re-exporting the site
  if (activeProvider.supportsLiveData && typeof activeProvider.resolveRedirectByPath === 'function') {
    try {
      const dynamicRedirect = await activeProvider.resolveRedirectByPath(
        path,
        context?.requestContext ?? { requestId: `redirect:${normalizedPath || 'root'}` }
      )

      if (dynamicRedirect) {
        return {
          hasRedirect: true,
          redirect: {
            id: dynamicRedirect.id,
            sourcePath: dynamicRedirect.sourcePath,
            targetPath: dynamicRedirect.targetPath,
            redirectType: dynamicRedirect.redirectType,
            isActive: dynamicRedirect.isActive,
            isExternal: dynamicRedirect.isExternal,
            showInNav: dynamicRedirect.showInNav,
            navLabel: dynamicRedirect.navLabel,
            openInNewTab: dynamicRedirect.openInNewTab
          },
          targetPath: dynamicRedirect.targetPath,
          isExternal: dynamicRedirect.isExternal
        }
      }

      // No dynamic redirect found
      return {
        hasRedirect: false,
        redirect: null,
        targetPath: null,
        isExternal: false
      }
    } catch (error) {
      console.error('head-runtime:redirect-resolution-error', {
        path,
        error: error instanceof Error ? error.message : String(error)
      })
      // Fall through to static redirects on error
    }
  }

  // Use static redirects (for static providers or as fallback)
  const key = normalizedPath === '' ? '__root__' : normalizedPath
  const redirect = redirectMap.get(key)
  if (!redirect) {
    return {
      hasRedirect: false,
      redirect: null,
      targetPath: null,
      isExternal: false
    }
  }

  return {
    hasRedirect: true,
    redirect,
    targetPath: redirect.targetPath,
    isExternal: redirect.isExternal
  }
}

/**
 * Get all redirects that should appear in navigation
 */
export function getNavigationExternalLinks(): GeneratedRedirect[] {
  return staticRedirects.filter(r => r.isActive && r.showInNav)
}

/**
 * Get all redirects (for sitemap exclusion, etc.)
 */
export function getAllRedirects(): GeneratedRedirect[] {
  return staticRedirects.slice()
}

function cloneRegistryEntry(entry: GeneratedSlugRegistryEntry): GeneratedSlugRegistryEntry {
  return JSON.parse(JSON.stringify(entry)) as GeneratedSlugRegistryEntry
}

function clonePage(page: GeneratedSnapshotPage): GeneratedSnapshotPage {
  return JSON.parse(JSON.stringify(page)) as GeneratedSnapshotPage
}

function cloneSharedComponent(component: GeneratedSnapshotSharedComponent): GeneratedSnapshotSharedComponent {
  return JSON.parse(JSON.stringify(component)) as GeneratedSnapshotSharedComponent
}

function cloneStructureNode(node: GeneratedSnapshotStructureNode): GeneratedSnapshotStructureNode {
  return JSON.parse(JSON.stringify(node)) as GeneratedSnapshotStructureNode
}

function cloneStructurePayload(payload: GeneratedPageStructurePayload): GeneratedPageStructurePayload {
  return JSON.parse(JSON.stringify(payload)) as GeneratedPageStructurePayload
}

function clonePagePayload(payload: GeneratedPagePayload): GeneratedPagePayload {
  return JSON.parse(JSON.stringify(payload)) as GeneratedPagePayload
}

function registerStructureNode(node: GeneratedSnapshotStructureNode): void {
  structureNodeById.set(node.id, cloneStructureNode(node))
  const parentKey = node.parentId ?? '__root__'
  const children = childrenByParent.get(parentKey) ?? []
  if (!children.includes(node.id)) {
    children.push(node.id)
    children.sort((a, b) => {
      const left = structureNodeById.get(a)?.position ?? 0
      const right = structureNodeById.get(b)?.position ?? 0
      return left - right
    })
    childrenByParent.set(parentKey, children)
  }
}

function buildStaticStructurePayload(structureId: string | null): GeneratedPageStructurePayload {
  if (!structureId) {
    return { current: null, ancestors: [], children: [] }
  }

  const current = structureNodeById.get(structureId)
  if (!current) {
    return { current: null, ancestors: [], children: [] }
  }

  const ancestors: GeneratedSnapshotStructureNode[] = []
  let parentId = current.parentId ?? null

  while (parentId) {
    const parent = structureNodeById.get(parentId)
    if (!parent) {
      break
    }
    ancestors.push(parent)
    parentId = parent.parentId ?? null
  }

  ancestors.reverse()

  const childIds = childrenByParent.get(current.id) ?? []
  const children = childIds
    .map(id => structureNodeById.get(id))
    .filter((value): value is GeneratedSnapshotStructureNode => Boolean(value))

  return {
    current: cloneStructureNode(current),
    ancestors: ancestors.map(cloneStructureNode),
    children: children.map(cloneStructureNode)
  }
}

function resolveSharedComponentsFromSnapshot(
  page: GeneratedSnapshotPage,
  snapshot: GeneratedSiteSnapshot
): GeneratedSnapshotSharedComponent[] {
  const identifiers = new Set<string>()
  const sharedIds = (page as { sharedComponentIds?: readonly string[] }).sharedComponentIds
  if (Array.isArray(sharedIds)) {
    sharedIds.forEach(id => identifiers.add(id))
  }
  const components = Array.isArray(page.components)
    ? Array.from(page.components)
    : []
  components.forEach(component => {
    const sharedId = resolveSharedComponentReference(component as any)
    if (typeof sharedId === 'string' && sharedId) {
      identifiers.add(sharedId)
    }
  })

  return Array.from(identifiers)
    .map(id => snapshot.sharedComponents.find(component => component.id === id))
    .filter((value): value is GeneratedSnapshotSharedComponent => Boolean(value))
    .map(cloneSharedComponent)
}

async function resolveStaticEntry(
  entry: GeneratedSlugRegistryEntry,
  slugKey: string,
  refresh = false
): Promise<GeneratedPagePayload | null> {
  const snapshot = refresh
    ? await loadSiteSnapshot({ refresh: true })
    : await loadSiteSnapshot()
  const page = snapshot.pages.find(candidate => candidate.id === entry.pageId) ??
    snapshot.pages.find(candidate => candidate.fullPath === entry.fullPath)

  if (!page) {
    return null
  }

  const structure = dynamicStructureCache.has(slugKey)
    ? cloneStructurePayload(dynamicStructureCache.get(slugKey)!)
    : buildStaticStructurePayload(entry.structureId ?? null)

  return {
    page: clonePage(page),
    structure,
    sharedComponents: resolveSharedComponentsFromSnapshot(page, snapshot),
    diagnostics: []
  }
}

function registerDynamicEntry(
  slugKey: string,
  slug: SlugSegments,
  payload: GeneratedPagePayload
): GeneratedSlugRegistryEntry {
  if (payload.structure) {
    if (payload.structure.current) {
      registerStructureNode(payload.structure.current)
    }
    payload.structure.ancestors.forEach(registerStructureNode)
    payload.structure.children.forEach(registerStructureNode)
  }

  const canonicalSlug = slug.slice()
  const canonicalFullPath = slugSegmentsToPath(canonicalSlug)
  const originalFullPath = payload.page.fullPath
  const originalSlug = pathToSegments(originalFullPath)

  const entry: GeneratedSlugRegistryEntry = {
    pageId: payload.page.id,
    slug: canonicalSlug,
    canonicalSlug,
    canonicalFullPath,
    originalSlug,
    originalFullPath,
    fullPath: originalFullPath,
    templateKey: payload.page.templateKey ?? null,
    title: payload.page.title,
    aliasOf: null,
    structureId: payload.structure?.current?.id ?? null,
    parentId: payload.structure?.current?.parentId ?? null
  }

  const stored = cloneRegistryEntry(entry)
  registryMap.set(slugKey, stored)
  if (entry.structureId) {
    pageToStructure.set(entry.pageId, entry.structureId)
  }

  return stored
}

export function getSlugRegistrySnapshot(): GeneratedSlugRegistryEntry[] {
  return Array.from(registryMap.values()).map(cloneRegistryEntry)
}

export async function resolveRoute(
  slug: SlugSegments,
  options: ResolveRouteOptions = {}
): Promise<RouteResolution> {
  const originalSlug = sanitizeSlug(slug)
  const normalized = normalizeSlug(slug)
  const requestedSlugKey = toSlugKey(normalized)
  const registryResolution = resolveRegistryEntry(requestedSlugKey)
  const canonicalKey = registryResolution.slugKey
  const aliasResolved = registryResolution.matchedAlias && canonicalKey !== requestedSlugKey
  const cacheKeys = Array.from(new Set([canonicalKey, requestedSlugKey]))
  const matchedSlug = slugKeyToSegments(canonicalKey)
  const canonicalSlug = matchedSlug.slice()
  const canonicalPath = slugSegmentsToPath(canonicalSlug)
  const canonicalEntry = registryMap.get(canonicalKey) ?? registryResolution.entry ?? null
  const hasCanonicalEntry = Boolean(canonicalEntry)
  const caseMismatch = hasCanonicalEntry && !segmentsEqualCaseSensitive(originalSlug, canonicalSlug)
  const shouldRedirect = Boolean(hasCanonicalEntry && (aliasResolved || caseMismatch))

  if (options.refresh) {
    cacheKeys.forEach(clearDynamicEntry)
  }

  for (const key of cacheKeys) {
    const cached = dynamicPayloadCache.get(key)
    if (!cached) {
      continue
    }
    const entry = registryMap.get(canonicalKey) ?? registryResolution.entry ?? null
    return {
      slug: originalSlug,
      matchedSlug,
      canonicalSlug,
      canonicalPath,
      shouldRedirect,
      entry: entry ? cloneRegistryEntry(entry) : null,
      payload: clonePagePayload(cached),
      source: 'cache',
      aliasResolved
    }
  }

  if (canonicalEntry && !options.preferLive) {
    const staticPayload = await resolveStaticEntry(
      canonicalEntry,
      canonicalKey,
      Boolean(options.refresh)
    )
    if (staticPayload) {
      return {
        slug: originalSlug,
        matchedSlug,
        canonicalSlug,
        canonicalPath,
        shouldRedirect,
        entry: cloneRegistryEntry(canonicalEntry),
        payload: staticPayload,
        source: 'static',
        aliasResolved
      }
    }
  }

  if (activeProvider.supportsLiveData) {
    const canonicalSlugForRequest = canonicalSlug.slice()
    const context =
      options.requestContext ??
      {
        requestId: aliasResolved
          ? `slug:${requestedSlugKey}=>${canonicalKey}`
          : `slug:${canonicalKey}`
      }

    let livePayload: GeneratedPagePayload | null = null
    try {
      livePayload = await activeProvider.resolvePageBySlug(canonicalSlugForRequest, context)
    } catch (error) {
      console.error('head-runtime:resolve-page-error', {
        provider: activeProvider.name,
        slugKey: canonicalKey,
        slug: canonicalSlugForRequest,
        error
      })
    }

    if (livePayload) {
      const payloadForCache = clonePagePayload(livePayload)
      const structureForCache = payloadForCache.structure
        ? cloneStructurePayload(payloadForCache.structure)
        : null

      cacheKeys.forEach((key, index) => {
        dynamicPayloadCache.set(
          key,
          index === 0 ? payloadForCache : clonePagePayload(payloadForCache)
        )
        if (structureForCache) {
          dynamicStructureCache.set(
            key,
            index === 0 ? structureForCache : cloneStructurePayload(structureForCache)
          )
        }
      })

      const effectiveEntry =
        canonicalEntry ?? registerDynamicEntry(canonicalKey, canonicalSlugForRequest, payloadForCache)

      // Determine canonical path from provider response (database is source of truth)
      const liveCanonicalPath = payloadForCache.page.fullPath || canonicalPath
      const liveCanonicalSlug = pathToSegments(liveCanonicalPath)

      // Detect if redirect is needed based on provider response
      // This handles case normalization for UCS/GraphQL providers
      const liveCaseMismatch = !segmentsEqualCaseSensitive(originalSlug, liveCanonicalSlug)
      const liveShouldRedirect = shouldRedirect || liveCaseMismatch

      return {
        slug: originalSlug,
        matchedSlug: liveCanonicalSlug,
        canonicalSlug: liveCanonicalSlug,
        canonicalPath: liveCanonicalPath,
        shouldRedirect: liveShouldRedirect,
        entry: cloneRegistryEntry(effectiveEntry),
        payload: clonePagePayload(payloadForCache),
        source: 'live',
        aliasResolved
      }
    }
  }

  if (canonicalEntry && options.preferLive) {
    const staticPayload = await resolveStaticEntry(
      canonicalEntry,
      canonicalKey,
      Boolean(options.refresh)
    )
    if (staticPayload) {
      return {
        slug: originalSlug,
        matchedSlug,
        canonicalSlug,
        canonicalPath,
        shouldRedirect,
        entry: cloneRegistryEntry(canonicalEntry),
        payload: staticPayload,
        source: 'static',
        aliasResolved
      }
    }
  }

  return {
    slug: originalSlug,
    matchedSlug,
    canonicalSlug,
    canonicalPath,
    shouldRedirect,
    entry: canonicalEntry ? cloneRegistryEntry(canonicalEntry) : null,
    payload: null,
    source: 'none',
    aliasResolved
  }
}

export function needsCanonicalRedirect(resolution: RouteResolution): boolean {
  return Boolean(resolution.shouldRedirect)
}

export function clearDynamicRouteCache(): void {
  dynamicPayloadCache.clear()
  dynamicStructureCache.clear()
}

registerSnapshotRefreshListener(clearDynamicRouteCache)
