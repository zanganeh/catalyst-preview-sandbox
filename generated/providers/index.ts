import type { GeneratedHeadDataProvider } from './types'
import { staticProvider } from './static-provider'
import { ucsProvider } from './ucs-provider'

type RuntimeProviderKey = 'static' | 'ucs'

const registry: Record<RuntimeProviderKey, GeneratedHeadDataProvider> = {
  static: staticProvider,
  ucs: ucsProvider
}

const defaultProviderKey: RuntimeProviderKey = 'ucs'

function normalizeProviderKey(key?: string | null): RuntimeProviderKey {
  const normalized = (key ?? '').trim().toLowerCase()
  if (normalized && normalized in registry) {
    return normalized as RuntimeProviderKey
  }
  if (normalized) {
    console.warn('head-runtime:provider-unknown', { requested: normalized, available: Object.keys(registry) })
  }
  return defaultProviderKey
}

const envProviderKey = normalizeProviderKey(process.env.HEAD_RUNTIME_PROVIDER)

export function getActiveProvider(key?: string): GeneratedHeadDataProvider {
  const providerKey = key ? normalizeProviderKey(key) : envProviderKey
  return registry[providerKey] ?? registry[defaultProviderKey]
}

export const activeProvider = getActiveProvider()
export const providerRegistry = registry
export const supportedProviderKeys = Object.keys(registry)
