import type { ComponentType } from '@/lib/premium/components/cms/_core/types'
// PageTemplateRegionKey inlined to avoid dependency on pages module
export type PageTemplateRegionKey = 'header' | 'hero' | 'main' | 'footer'
import type { ComponentInstance } from '@/lib/premium/types/site-builder/component-instance'

export interface GeneratedSnapshotSiteInfo {
  id: string
  name: string
  description?: string
  origin?: string
}

export interface GeneratedSnapshotRegionSummary {
  region: PageTemplateRegionKey
  componentTypes: ComponentType[]
}

export interface GeneratedSnapshotPageMetadata {
  seoTitle?: string | null
  seoDescription?: string | null
  seoKeywords?: string[] | null
  ogImage?: string | null
  draft?: boolean
  [key: string]: unknown
}

export interface GeneratedSnapshotPage {
  id: string
  title: string
  fullPath: string
  templateKey: string | null
  templateProps: Record<string, unknown>
  regions: GeneratedSnapshotRegionSummary[]
  components: ComponentInstance[]
  metadata: GeneratedSnapshotPageMetadata
  sharedComponentIds?: string[]
}

export interface GeneratedSnapshotStructureNode {
  id: string
  websitePageId: string | null
  parentId: string | null
  slug: string
  fullPath: string
  position: number
  isFolder: boolean
  title?: string
}

export interface GeneratedSnapshotSharedComponent {
  id: string
  name: string
  componentType: ComponentType
  componentTypeId?: string
  content: Record<string, unknown> | null
  config: Record<string, unknown>
}

export interface GeneratedSiteSnapshot {
  site: GeneratedSnapshotSiteInfo
  pages: GeneratedSnapshotPage[]
  structure: GeneratedSnapshotStructureNode[]
  sharedComponents: GeneratedSnapshotSharedComponent[]
  capturedAt: string
  designSystem?: {
    tokens: Record<string, unknown>
    aliases?: Record<string, unknown>
    conceptId?: string
    conceptName?: string
  } | null
}

export interface GeneratedProviderDiagnostic {
  level: 'info' | 'warn' | 'error'
  code: string
  message: string
  context?: Record<string, unknown>
}

export interface GeneratedPageStructurePayload {
  current: GeneratedSnapshotStructureNode | null
  ancestors: GeneratedSnapshotStructureNode[]
  children: GeneratedSnapshotStructureNode[]
}

export interface GeneratedPagePayload {
  page: GeneratedSnapshotPage
  structure?: GeneratedPageStructurePayload
  sharedComponents: GeneratedSnapshotSharedComponent[]
  diagnostics: GeneratedProviderDiagnostic[]
}

export interface GeneratedProviderRequestContext {
  requestId?: string
  headers?: Record<string, string>
  searchParams?: Record<string, string | string[]>
  previewToken?: string
}

export interface GeneratedRedirectPayload {
  id: string
  sourcePath: string
  targetPath: string
  redirectType: number
  isActive: boolean
  isExternal: boolean
  showInNav: boolean
  navLabel?: string
  openInNewTab: boolean
}

export interface GeneratedHeadDataProvider {
  name: string
  supportsLiveData: boolean
  fetchSiteSnapshot(options?: { includeStructure?: boolean }): Promise<GeneratedSiteSnapshot>
  resolvePageBySlug(slug: string[], context: GeneratedProviderRequestContext): Promise<GeneratedPagePayload | null>
  resolveRedirectByPath?(path: string, context: GeneratedProviderRequestContext): Promise<GeneratedRedirectPayload | null>
  preloadSharedComponents?(
    ids: string[],
    context: GeneratedProviderRequestContext
  ): Promise<Record<string, GeneratedSnapshotSharedComponent>>
  getDiagnostics?(): GeneratedProviderDiagnostic[] | Promise<GeneratedProviderDiagnostic[]>
}
