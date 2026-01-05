import type {
  GeneratedHeadDataProvider,
  GeneratedPagePayload,
  GeneratedProviderDiagnostic,
  GeneratedProviderRequestContext,
  GeneratedSnapshotSharedComponent
} from '@/generated/providers/types'
import type { ComponentTreeNode } from '@/generated/runtime/component-tree'
import { getRegisteredLoader } from '@/generated/runtime/loaders'
import type { ComponentLoaderKey } from '@/generated/runtime/loaders'

export interface RenderRequestContext {
  url: string
  headers: Record<string, string>
  searchParams: Record<string, string | string[]>
}

export interface RenderDiagnostic extends GeneratedProviderDiagnostic {}

export interface RenderDiagnosticsCollector {
  add(diagnostic: RenderDiagnostic): void
  list(): RenderDiagnostic[]
  drain(): RenderDiagnostic[]
}

class DiagnosticsCollector implements RenderDiagnosticsCollector {
  private readonly diagnostics: RenderDiagnostic[] = []

  add(diagnostic: RenderDiagnostic): void {
    this.diagnostics.push({
      level: diagnostic.level,
      code: diagnostic.code,
      message: diagnostic.message,
      context: diagnostic.context ? { ...diagnostic.context } : undefined
    })
  }

  list(): RenderDiagnostic[] {
    return this.diagnostics.map(diagnostic => ({
      level: diagnostic.level,
      code: diagnostic.code,
      message: diagnostic.message,
      context: diagnostic.context ? { ...diagnostic.context } : undefined
    }))
  }

  drain(): RenderDiagnostic[] {
    const copy = this.list()
    this.diagnostics.length = 0
    return copy
  }
}

function cloneSharedComponent(component: GeneratedSnapshotSharedComponent): GeneratedSnapshotSharedComponent {
  return JSON.parse(JSON.stringify(component)) as GeneratedSnapshotSharedComponent
}

export interface RenderContext {
  provider: GeneratedHeadDataProvider
  providerRequestContext: GeneratedProviderRequestContext
  request: RenderRequestContext
  diagnostics: RenderDiagnosticsCollector
  caches: {
    sharedComponents: Map<string, GeneratedSnapshotSharedComponent>
    loaderResults: Map<string, unknown>
  }
  resolveSharedComponent(id: string): Promise<GeneratedSnapshotSharedComponent | null>
  loadLoaderData<T = unknown>(key: ComponentLoaderKey, node: ComponentTreeNode): Promise<T | null>
}

interface CreateRenderContextOptions {
  provider: GeneratedHeadDataProvider
  payload: GeneratedPagePayload
  slug: string[]
  request?: Partial<RenderRequestContext> & { url?: string }
  requestId?: string
}

export function createRenderContext(options: CreateRenderContextOptions): RenderContext {
  const { provider, payload, slug } = options
  const headers = {
    ...(options.request?.headers ?? {})
  } as Record<string, string>
  const searchParams = {
    ...(options.request?.searchParams ?? {})
  } as Record<string, string | string[]>
  const url =
    options.request?.url ??
    (slug.length > 0 ? `/${slug.join('/')}` : '/')
  const requestContext: RenderRequestContext = { url, headers, searchParams }
  const providerRequestContext: GeneratedProviderRequestContext = {
    requestId:
      options.requestId ??
      `render:${slug.length > 0 ? slug.join('/') : 'root'}`,
    headers,
    searchParams
  }

  const diagnostics = new DiagnosticsCollector()

  const sharedComponents = new Map<string, GeneratedSnapshotSharedComponent>()
  payload.sharedComponents.forEach(component => {
    sharedComponents.set(component.id, cloneSharedComponent(component))
  })

  const loaderResults = new Map<string, unknown>()
  const loaderPromises = new Map<string, Promise<unknown>>()
  const sharedComponentPromises = new Map<string, Promise<GeneratedSnapshotSharedComponent | null>>()

  const context: RenderContext = {
    provider,
    providerRequestContext,
    request: requestContext,
    diagnostics,
    caches: {
      sharedComponents,
      loaderResults
    },
    async resolveSharedComponent(id: string): Promise<GeneratedSnapshotSharedComponent | null> {
      if (sharedComponents.has(id)) {
        return cloneSharedComponent(sharedComponents.get(id)!)
      }
      if (sharedComponentPromises.has(id)) {
        return sharedComponentPromises.get(id)!
      }
      if (typeof provider.preloadSharedComponents !== 'function') {
        diagnostics.add({
          level: 'warn',
          code: 'SHARED_COMPONENT_LOADER_UNAVAILABLE',
          message: 'Provider does not support shared component preloading',
          context: {
            provider: provider.name,
            sharedComponentId: id
          }
        })
        const fallback = Promise.resolve<GeneratedSnapshotSharedComponent | null>(null)
        sharedComponentPromises.set(id, fallback)
        return fallback
      }

      const promise = provider
        .preloadSharedComponents([id], providerRequestContext)
        .then(components => {
          const component = components[id]
          if (component) {
            sharedComponents.set(id, cloneSharedComponent(component))
            return cloneSharedComponent(component)
          }
          diagnostics.add({
            level: 'warn',
            code: 'SHARED_COMPONENT_NOT_FOUND',
            message: 'Provider did not return requested shared component',
            context: {
              provider: provider.name,
              sharedComponentId: id
            }
          })
          return null
        })
        .catch(error => {
          diagnostics.add({
            level: 'error',
            code: 'SHARED_COMPONENT_PRELOAD_FAILED',
            message: 'Provider failed to preload shared component',
            context: {
              provider: provider.name,
              sharedComponentId: id,
              error: error instanceof Error ? error.message : String(error)
            }
          })
          return null
        })
      sharedComponentPromises.set(id, promise)
      return promise
    },
    async loadLoaderData<T>(key: ComponentLoaderKey, node: ComponentTreeNode): Promise<T | null> {
      const cacheKey = `${key}::${node.instance.id}`
      if (loaderResults.has(cacheKey)) {
        return loaderResults.get(cacheKey) as T
      }
      if (loaderPromises.has(cacheKey)) {
        return loaderPromises.get(cacheKey)! as Promise<T | null>
      }

      const loader = getRegisteredLoader<T>(key)
      if (!loader) {
        diagnostics.add({
          level: 'warn',
          code: 'COMPONENT_LOADER_NOT_REGISTERED',
          message: 'No loader registered for component',
          context: {
            loaderKey: key,
            componentId: node.instance.id,
            componentType: node.instance.type
          }
        })
        const result = Promise.resolve<T | null>(null)
        loaderPromises.set(cacheKey, result)
        return result
      }

      const execution = loader
        .resolve(node, context)
        .then(value => {
          loaderResults.set(cacheKey, value as unknown)
          return value
        })
        .catch(error => {
          diagnostics.add({
            level: 'error',
            code: 'COMPONENT_LOADER_FAILED',
            message: 'Component loader execution failed',
            context: {
              loaderKey: key,
              componentId: node.instance.id,
              componentType: node.instance.type,
              error: error instanceof Error ? error.message : String(error)
            }
          })
          return null
        })

      loaderPromises.set(cacheKey, execution as Promise<unknown>)
      return execution
    }
  }

  return context
}
