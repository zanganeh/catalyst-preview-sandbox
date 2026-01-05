import { siteSnapshot } from '@/data/site'
import type {
  GeneratedHeadDataProvider,
  GeneratedPagePayload,
  GeneratedPageStructurePayload,
  GeneratedProviderRequestContext,
  GeneratedSnapshotSharedComponent,
  GeneratedSiteSnapshot,
  GeneratedSnapshotPage,
  GeneratedSnapshotStructureNode
} from './types'
import { resolveSharedComponentReference } from '@/lib/premium/types/site-builder/component-instance'

// Static snapshot may be null if generated with --provider ucs without --include-static-snapshot
// In that case, the static provider will throw helpful errors directing to use the UCS provider
const SNAPSHOT_NOT_AVAILABLE_ERROR =
  'Static snapshot not available. This site was generated with --provider ucs and uses the database at runtime. ' +
  'Set HEAD_RUNTIME_PROVIDER=ucs in .env.local, or re-generate with --include-static-snapshot for debugging.'

type GeneratedSlugRegistryEntry = {
  pageId: string
  slug: string[]
  fullPath: string
  templateKey: string | null
  title: string
  aliasOf?: string | null
  structureId?: string | null
  parentId?: string | null
}

type SlugSegments = string[]
type SlugInput = readonly string[]

// Lazy initialization state - only initialize when snapshot is available and provider is accessed
let _initialized = false
let _snapshot: GeneratedSiteSnapshot | null = null
let _structureNodes: GeneratedSnapshotStructureNode[] | null = null
let _nodeById: Map<string, GeneratedSnapshotStructureNode> | null = null
let _pageById: Map<string, GeneratedSnapshotPage> | null = null
let _sharedComponentById: Map<string, GeneratedSnapshotSharedComponent> | null = null
let _pageToStructure: Map<string, string | null> | null = null
let _childrenByParent: Map<string, string[]> | null = null
let _slugIndex: Map<string, { pageId: string; structureId: string | null }> | null = null
let _registryMap: Map<string, GeneratedSlugRegistryEntry> | null = null

function ensureInitialized(): void {
  if (_initialized) return

  if (!siteSnapshot) {
    throw new Error(SNAPSHOT_NOT_AVAILABLE_ERROR)
  }

  // Use local const for type narrowing - siteSnapshot is guaranteed non-null here
  const snapshot = siteSnapshot
  _snapshot = snapshot
  _structureNodes = snapshot.structure
  _nodeById = new Map()
  _structureNodes.forEach(node => {
    _nodeById!.set(node.id, node)
  })

  _pageById = new Map()
  snapshot.pages.forEach(page => {
    _pageById!.set(page.id, page)
  })

  _sharedComponentById = new Map()
  snapshot.sharedComponents.forEach(component => {
    _sharedComponentById!.set(component.id, component)
  })

  _pageToStructure = new Map()
  _structureNodes.forEach(node => {
    if (node.websitePageId) {
      _pageToStructure!.set(node.websitePageId, node.id)
    }
  })

  snapshot.pages.forEach(page => {
    if (!_pageToStructure!.has(page.id)) {
      _pageToStructure!.set(page.id, null)
    }
  })

  _childrenByParent = new Map()
  _structureNodes.forEach(node => {
    const key = node.parentId ?? '__root__'
    const list = _childrenByParent!.get(key) ?? []
    list.push(node.id)
    _childrenByParent!.set(key, list)
  })

  _childrenByParent.forEach(list => {
    list.sort((a, b) => {
      const left = _nodeById!.get(a)
      const right = _nodeById!.get(b)
      const leftPos = left?.position ?? 0
      const rightPos = right?.position ?? 0
      return leftPos - rightPos
    })
  })

  _slugIndex = new Map()
  _registryMap = new Map()

  _snapshot.pages.forEach(page => {
    const structureId = _pageToStructure!.get(page.id) ?? null
    const structureNode = structureId ? _nodeById!.get(structureId) : undefined
    const segments = structureNode ? toSegments(structureNode.fullPath) : toSegments(page.fullPath)
    const key = toSlugKey(segments)
    _slugIndex!.set(key, { pageId: page.id, structureId })
  })

  if (_snapshot.pages.length > 0) {
    const first = _snapshot.pages[0]
    const structureId = _pageToStructure!.get(first.id) ?? null
    _slugIndex!.set('__root__', { pageId: first.id, structureId })
  }

  _slugIndex.forEach(({ pageId, structureId }, slugKey) => {
    const page = _pageById!.get(pageId)
    if (!page) {
      return
    }
    _registryMap!.set(slugKey, {
      pageId,
      slug: slugKeyToSegments(slugKey),
      fullPath: page.fullPath,
      templateKey: page.templateKey ?? null,
      title: page.title ?? '',
      aliasOf: null,
      structureId,
      parentId: structureId ? _nodeById!.get(structureId)?.parentId ?? null : null
    })
  })

  _initialized = true
}

function normalizeSlug(slug: SlugInput): SlugSegments {
  return Array.from(slug)
    .map(segment => segment.trim())
    .filter(segment => segment.length > 0)
}

function toSlugKey(slug: SlugInput): string {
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

function toSegments(fullPath: string): SlugSegments {
  const trimmed = fullPath.replace(/^[/]+/g, '').replace(/[/]+$/g, '')
  if (!trimmed) {
    return []
  }
  return trimmed.split('/').filter(Boolean)
}

function cloneStructureNode(node: NonNullable<typeof siteSnapshot>['structure'][number]): NonNullable<typeof siteSnapshot>['structure'][number] {
  return JSON.parse(JSON.stringify(node))
}

function buildStructurePayload(structureId: string | null): GeneratedPageStructurePayload {
  ensureInitialized()

  if (!structureId) {
    return { current: null, ancestors: [], children: [] }
  }

  const current = _nodeById!.get(structureId)
  if (!current) {
    return { current: null, ancestors: [], children: [] }
  }

  const ancestors: NonNullable<typeof siteSnapshot>['structure'][number][] = []
  let parentId = current.parentId ?? null

  while (parentId) {
    const parent = _nodeById!.get(parentId)
    if (!parent) {
      break
    }
    ancestors.push(parent)
    parentId = parent.parentId ?? null
  }

  ancestors.reverse()

  const childIds = _childrenByParent!.get(structureId) ?? []
  const children = childIds
    .map(id => _nodeById!.get(id))
    .filter((value): value is NonNullable<typeof siteSnapshot>['structure'][number] => Boolean(value))

  return {
    current: cloneStructureNode(current),
    ancestors: ancestors.map(cloneStructureNode),
    children: children.map(cloneStructureNode)
  }
}

function clonePage(page: NonNullable<typeof siteSnapshot>['pages'][number]): NonNullable<typeof siteSnapshot>['pages'][number] {
  return JSON.parse(JSON.stringify(page))
}

function resolveSharedComponents(page: NonNullable<typeof siteSnapshot>['pages'][number]): GeneratedSnapshotSharedComponent[] {
  ensureInitialized()

  const identifiers = new Set<string>()
  const sharedIds = (page as { sharedComponentIds?: readonly string[] }).sharedComponentIds
  if (Array.isArray(sharedIds)) {
    sharedIds.forEach(id => identifiers.add(id))
  }
  const components = Array.isArray(page.components) ? Array.from(page.components) : []
  components.forEach(component => {
    const sharedId = resolveSharedComponentReference(component as any)
    if (typeof sharedId === 'string' && sharedId) {
      identifiers.add(sharedId)
    }
  })

  return Array.from(identifiers)
    .map(id => _sharedComponentById!.get(id))
    .filter((value): value is NonNullable<typeof siteSnapshot>['sharedComponents'][number] => Boolean(value))
    .map(component => JSON.parse(JSON.stringify(component)))
}

function resolveFromSnapshot(slug: SlugInput): GeneratedPagePayload | null {
  ensureInitialized()

  const normalized = normalizeSlug(slug)
  const key = toSlugKey(normalized)
  const entry = _slugIndex!.get(key)
  if (!entry) {
    return null
  }

  const page = _pageById!.get(entry.pageId)
  if (!page) {
    return null
  }

  const clonedPage = clonePage(page)
  const structure = buildStructurePayload(entry.structureId ?? null)
  const sharedComponents = resolveSharedComponents(page)

  return {
    page: clonedPage,
    structure,
    sharedComponents,
    diagnostics: []
  }
}

export const staticProvider: GeneratedHeadDataProvider = {
  name: 'static',
  supportsLiveData: false,
  async fetchSiteSnapshot() {
    ensureInitialized()
    return _snapshot!
  },
  async resolvePageBySlug(slug: SlugInput, _context: GeneratedProviderRequestContext): Promise<GeneratedPagePayload | null> {
    return resolveFromSnapshot(slug)
  },
  async preloadSharedComponents(ids: string[]): Promise<Record<string, GeneratedSnapshotSharedComponent>> {
    ensureInitialized()
    const result: Record<string, GeneratedSnapshotSharedComponent> = {}
    ids.forEach(id => {
      const component = _sharedComponentById!.get(id)
      if (component) {
        result[id] = JSON.parse(JSON.stringify(component))
      }
    })
    return result
  },
  getDiagnostics() {
    if (!siteSnapshot) {
      return [{ level: 'error' as const, code: 'STATIC_SNAPSHOT_NOT_AVAILABLE', message: SNAPSHOT_NOT_AVAILABLE_ERROR }]
    }
    return []
  }
}
