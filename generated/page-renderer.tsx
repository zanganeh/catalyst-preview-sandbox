import * as React from 'react'
import type { GeneratedSnapshotPage } from '@/generated/providers/types'
import { activeProvider } from '@/generated/providers'
import { getGeneratedComponentRenderer } from '@/generated/components'
import type { GeneratedComponentRenderer } from '@/generated/components'
import { buildComponentTree, type ComponentTreeNode } from '@/generated/runtime/component-tree'
import { createRenderContext, type RenderContext } from '@/generated/runtime/render-context'
import type { RouteResolution } from '@/generated/runtime/routing'
import { ComponentCategory, ComponentType } from '@/lib/premium/components/cms/_core/types'
import { resolveSharedComponentReference } from '@/lib/premium/types/site-builder/component-instance'

interface RenderPageOptions {
  headers?: Record<string, string>
  searchParams?: Record<string, string | string[]>
  url?: string
  requestId?: string
}

interface RenderComponentResult {
  element: React.ReactNode
  region: string
}

function renderMissingPage(slug: string[]): React.ReactElement {
  const slugPath = slug.length > 0 ? '/' + slug.join('/') : '/'
  return (
    <main className="container mx-auto space-y-6 py-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Missing page</h1>
        <p className="text-muted-foreground">No page data was found for {slugPath}</p>
      </header>
      <p className="text-sm text-muted-foreground">
        Ensure the slug exists in the route registry or is resolvable by the active provider.
      </p>
    </main>
  )
}

function renderMissingComponent(node: ComponentTreeNode, reason: string): React.ReactElement {
  return (
    <article className="rounded-md border border-dashed px-6 py-4">
      <p className="text-sm font-medium">Unable to render {node.instance.type}</p>
      <p className="text-xs text-muted-foreground">{reason}</p>
    </article>
  )
}

const COMPONENT_CATEGORY_LOOKUP: Partial<Record<ComponentType, ComponentCategory>> = {
  [ComponentType.AboutSection]: ComponentCategory.About,
  [ComponentType.TeamGrid]: ComponentCategory.About,
  [ComponentType.Timeline]: ComponentCategory.About,
  [ComponentType.ArticleHeader]: ComponentCategory.Blog,
  [ComponentType.AuthorBio]: ComponentCategory.Blog,
  [ComponentType.BlogList]: ComponentCategory.Blog,
  [ComponentType.BlogPost]: ComponentCategory.Blog,
  [ComponentType.RelatedPosts]: ComponentCategory.Blog,
  [ComponentType.ContactForm]: ComponentCategory.Contact,
  [ComponentType.ContactInfo]: ComponentCategory.Contact,
  [ComponentType.LocationMap]: ComponentCategory.Contact,
  [ComponentType.SimpleForm]: ComponentCategory.Contact,
  [ComponentType.Accordion]: ComponentCategory.Content,
  [ComponentType.CardGrid]: ComponentCategory.Content,
  [ComponentType.CardItem]: ComponentCategory.Content,
  [ComponentType.ContentFeed]: ComponentCategory.Content,
  [ComponentType.HtmlBlock]: ComponentCategory.Content,
  [ComponentType.ImageGallery]: ComponentCategory.Content,
  [ComponentType.QuoteBlock]: ComponentCategory.Content,
  [ComponentType.Tabs]: ComponentCategory.Content,
  [ComponentType.TextBlock]: ComponentCategory.Content,
  [ComponentType.TwoColumn]: ComponentCategory.Content,
  [ComponentType.VideoEmbed]: ComponentCategory.Content,
  [ComponentType.VideoPlayer]: ComponentCategory.Content,
  [ComponentType.CTABanner]: ComponentCategory.CTA,
  [ComponentType.CTAButtonGroup]: ComponentCategory.CTA,
  [ComponentType.CTASimple]: ComponentCategory.CTA,
  [ComponentType.CTAWithForm]: ComponentCategory.CTA,
  [ComponentType.Chart]: ComponentCategory.Data,
  [ComponentType.DataTable]: ComponentCategory.Data,
  [ComponentType.Statistics]: ComponentCategory.Data,
  [ComponentType.FeatureGrid]: ComponentCategory.Features,
  [ComponentType.FeatureList]: ComponentCategory.Features,
  [ComponentType.FeatureShowcase]: ComponentCategory.Features,
  [ComponentType.HeroBanner]: ComponentCategory.Heroes,
  [ComponentType.HeroCarousel]: ComponentCategory.Heroes,
  [ComponentType.HeroMinimal]: ComponentCategory.Heroes,
  [ComponentType.HeroSimple]: ComponentCategory.Heroes,
  [ComponentType.HeroSplit]: ComponentCategory.Heroes,
  [ComponentType.HeroVideo]: ComponentCategory.Heroes,
  [ComponentType.HeroWithImage]: ComponentCategory.Heroes,
  [ComponentType.Breadcrumbs]: ComponentCategory.Navigation,
  [ComponentType.Footer]: ComponentCategory.Navigation,
  [ComponentType.MobileMenu]: ComponentCategory.Navigation,
  [ComponentType.NavBar]: ComponentCategory.Navigation,
  [ComponentType.SidebarNav]: ComponentCategory.Navigation,
  [ComponentType.SideMenu]: ComponentCategory.Navigation,
  [ComponentType.PricingCard]: ComponentCategory.Pricing,
  [ComponentType.PricingTable]: ComponentCategory.Pricing,
  [ComponentType.LogoCloud]: ComponentCategory.SocialProof,
  [ComponentType.Reviews]: ComponentCategory.SocialProof,
  [ComponentType.Testimonials]: ComponentCategory.SocialProof
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function clone<T>(value: T): T {
  if (value === undefined || value === null) {
    return value
  }

  try {
    return JSON.parse(JSON.stringify(value)) as T
  } catch {
    return value
  }
}

function mergeContent(primary: unknown, fallback: unknown): Record<string, unknown> {
  const primaryRecord = isRecord(primary) ? clone(primary) : {}
  if (Object.keys(primaryRecord).length > 0) {
    return primaryRecord
  }

  return isRecord(fallback) ? clone(fallback) : {}
}

function deriveInlineStyle(explicitStyle: unknown, styles: unknown): Record<string, unknown> | undefined {
  if (explicitStyle && isRecord(explicitStyle)) {
    return explicitStyle
  }

  if (!styles || typeof styles !== 'object') {
    return undefined
  }

  const desktopStyles = (styles as Record<string, unknown>)['desktop']
  if (desktopStyles && isRecord(desktopStyles)) {
    const entries = Object.entries(desktopStyles).filter(([, value]) => {
      return typeof value === 'string' || typeof value === 'number'
    })
    if (entries.length > 0) {
      return Object.fromEntries(entries)
    }
  }

  return undefined
}

function resolveComponentCategory(type: string | undefined): ComponentCategory {
  if (type) {
    const resolved = COMPONENT_CATEGORY_LOOKUP[type as ComponentType]
    if (resolved) {
      return resolved
    }
  }
  return ComponentCategory.Content
}

function sanitizeComponentProps(props: unknown): Record<string, unknown> {
  if (!props || typeof props !== 'object') {
    return {}
  }

  const entries = Object.entries(props as Record<string, unknown>).filter(([key]) => key !== 'region')
  return JSON.parse(JSON.stringify(Object.fromEntries(entries)))
}

function buildRegionChildrenMap(
  nodes: ComponentTreeNode[],
  rendered: RenderComponentResult[]
): Record<string, React.ReactNode[]> {
  const regions: Record<string, React.ReactNode[]> = {}

  nodes.forEach((child, index) => {
    const key = child.region ?? 'default'
    if (!regions[key]) {
      regions[key] = []
    }
    regions[key].push(rendered[index]?.element ?? null)
  })

  return regions
}

function assignCoreAdapterProps(
  node: ComponentTreeNode,
  props: Record<string, unknown>,
  renderer: GeneratedComponentRenderer
): void {
  const resolvedType =
    renderer.componentType ??
    (typeof node.instance.componentType === 'string' ? node.instance.componentType : undefined) ??
    (typeof node.instance.type === 'string' ? node.instance.type : undefined)

  if (resolvedType) {
    props.type = resolvedType
  }

  if (typeof props.category !== 'string') {
    props.category = resolveComponentCategory((resolvedType ?? undefined) as string | undefined)
  }

  // Prioritize props.content over node.instance.content because props.content
  // contains the enriched data from snapshot-builder (with correct bodyHtml, columnRatio, etc.)
  // while node.instance.content may contain incomplete/stale data
  props.content = mergeContent(props.content, node.instance.content)

  const inlineStyle = deriveInlineStyle(props.style, node.instance.styles)
  if (inlineStyle) {
    props.style = inlineStyle
  } else if ('style' in props) {
    delete props.style
  }
}

async function renderComponentNode(node: ComponentTreeNode, context: RenderContext): Promise<RenderComponentResult> {
  const renderer = getGeneratedComponentRenderer(node.instance)
  if (!renderer) {
    context.diagnostics.add({
      level: 'warn',
      code: 'COMPONENT_RENDERER_MISSING',
      message: 'No renderer registered for component type',
      context: {
        componentId: node.instance.id,
        componentType: node.instance.type
      }
    })
    return {
      element: renderMissingComponent(node, 'Renderer not registered'),
      region: node.region ?? 'main'
    }
  }

  const childResults = await Promise.all(node.children.map(child => renderComponentNode(child, context)))
  const childElements = childResults.map(result => result.element)
  const regionChildren = buildRegionChildrenMap(node.children, childResults)

  const props = sanitizeComponentProps(node.instance.props)
  if (Object.keys(regionChildren).length > 0) {
    ;(props as Record<string, unknown>).__regions = regionChildren
  }

  if (typeof (props as Record<string, unknown>).id !== 'string') {
    ;(props as Record<string, unknown>).id = node.instance.id
  }

  assignCoreAdapterProps(node, props as Record<string, unknown>, renderer)

  if (renderer.loader) {
    const loaderData = await context.loadLoaderData(renderer.loader, node)
    if (loaderData !== undefined) {
      ;(props as Record<string, unknown>).loaderData = loaderData
    }
  }

  const sharedReference = resolveSharedComponentReference(node.instance)
  if (sharedReference) {
    const sharedComponent = await context.resolveSharedComponent(sharedReference)
    if (sharedComponent) {
      ;(props as Record<string, unknown>).sharedComponent = sharedComponent
    }
  }

  try {
    const element = renderer.render(node.instance, props, childElements)
    return {
      element,
      region: node.region ?? (renderer.regions[0] ?? 'main')
    }
  } catch (error) {
    const message =
      (error instanceof Error ? error.message : String(error)) || 'Unknown render error'

    console.error('head-runtime:component-render-failed', {
      componentId: node.instance.id,
      componentType: node.instance.type,
      error
    })

    context.diagnostics.add({
      level: 'error',
      code: 'COMPONENT_RENDER_FAILED',
      message: 'Component renderer threw an exception',
      context: {
        componentId: node.instance.id,
        componentType: node.instance.type,
        error: message
      }
    })

    return {
      element: renderMissingComponent(node, message),
      region: node.region ?? (renderer.regions[0] ?? 'main')
    }
  }
}

export interface PageSeoMetadata {
  title: string | null
  description: string | null
}

function resolveSeoMetadataFromPage(page: GeneratedSnapshotPage): PageSeoMetadata {
  const metadata = (page.metadata ?? {}) as {
    seoDescription?: string | null
    description?: string | null
    seo?: { title?: string | null; description?: string | null } | null
    title?: string | null
  }

  const title =
    typeof metadata.title === 'string' && metadata.title.trim().length > 0
      ? metadata.title.trim()
      : typeof page.title === 'string' && page.title.trim().length > 0
        ? page.title.trim()
        : null

  const description =
    typeof metadata.seoDescription === 'string' && metadata.seoDescription.trim().length > 0
      ? metadata.seoDescription.trim()
      : typeof metadata.description === 'string' && metadata.description.trim().length > 0
        ? metadata.description.trim()
        : typeof metadata.seo?.description === 'string' && metadata.seo.description.trim().length > 0
          ? metadata.seo.description.trim()
          : null

  return {
    title,
    description
  }
}

export async function renderPage(
  resolution: RouteResolution,
  options: RenderPageOptions = {}
): Promise<React.ReactElement> {
  const payload = resolution.payload

  if (!payload) {
    return renderMissingPage(resolution.slug)
  }

  const requestId =
    options.requestId ??
    `render:${resolution.matchedSlug.length > 0 ? resolution.matchedSlug.join('/') : 'root'}`

  const context = createRenderContext({
    provider: activeProvider,
    payload,
    slug: resolution.matchedSlug,
    request: {
      headers: options.headers ?? {},
      searchParams: options.searchParams ?? {},
      url: options.url
    },
    requestId
  })

  const tree = buildComponentTree(Array.isArray(payload.page.components) ? Array.from(payload.page.components) : [])
  const renderedRoots = await Promise.all(tree.map(node => renderComponentNode(node, context)))

  const diagnostics = context.diagnostics.drain()
  if (diagnostics.length > 0) {
    const target = Array.isArray(payload.diagnostics) ? payload.diagnostics : []
    target.push(
      ...diagnostics.map(diagnostic => ({
        level: diagnostic.level,
        code: diagnostic.code,
        message: diagnostic.message,
        context: diagnostic.context
      }))
    )
    if (!Array.isArray(payload.diagnostics)) {
      payload.diagnostics = target
    }
  }

  const renderedSections = renderedRoots.map((result, index) => {
    const node = tree[index]
    const renderer: GeneratedComponentRenderer | undefined = getGeneratedComponentRenderer(node.instance)
    const regionAttr = node.region ?? renderer?.regions?.[0] ?? result.region ?? 'main'

    return (
      <section
        key={node.instance.id}
        data-component-type={node.instance.type}
        data-region={regionAttr}
      >
        {result.element}
      </section>
    )
  })

  // Ensure components assigned to the 'header' region render ahead of main sections
  // Also identify full-bleed components (heroes, footers) vs contained content
  const headerSections: React.ReactNode[] = []
  const heroSections: React.ReactNode[] = []
  const mainSections: React.ReactNode[] = []
  const footerSections: React.ReactNode[] = []

  renderedSections.forEach(section => {
    const region = (section as any)?.props?.['data-region']
    const componentType = ((section as any)?.props?.['data-component-type'] || '').toLowerCase()

    if (region === 'header') {
      // Skip search-bar in header region - it should be integrated into NavBar
      // Having a standalone search-bar in header breaks the transparent overlay effect
      if (componentType === 'search-bar') {
        return // Skip this component
      }
      headerSections.push(section)
    } else if (region === 'hero' || componentType.includes('hero')) {
      heroSections.push(section)
    } else if (region === 'footer' || componentType.includes('footer')) {
      footerSections.push(section)
    } else {
      mainSections.push(section)
    }
  })

  // When there's a hero, use absolute positioning so nav overlays it (Easter Show style)
  // The NavBar component handles its own fixed positioning when sticky+transparent
  const hasHero = heroSections.length > 0
  const headerWrapperClass = hasHero
    ? 'absolute top-0 left-0 right-0 z-50 w-full' // Overlay the hero
    : 'sticky top-0 z-50 w-full' // Normal sticky behavior without hero

  return (
    <main className="min-h-screen" data-has-hero={hasHero ? 'true' : 'false'}>
      {/* Navigation/header region - absolute when hero present, sticky otherwise */}
      {headerSections.length > 0 && (
        <div className={headerWrapperClass} data-has-hero={hasHero ? 'true' : 'false'}>
          {headerSections}
        </div>
      )}

      {/* Hero sections - full-bleed, no container */}
      {heroSections.length > 0 && (
        <div className="w-full">
          {heroSections}
        </div>
      )}

      {/* Main content - contained */}
      {mainSections.length > 0 && (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-0">
            {mainSections}
          </div>
        </div>
      )}

      {/* Footer sections - full-bleed, no container */}
      {footerSections.length > 0 && (
        <div className="w-full mt-auto">
          {footerSections}
        </div>
      )}
    </main>
  )
}

export function resolvePageMetadata(resolution: RouteResolution): PageSeoMetadata | null {
  const payload = resolution.payload
  if (!payload) {
    return null
  }
  return resolveSeoMetadataFromPage(payload.page)
}

