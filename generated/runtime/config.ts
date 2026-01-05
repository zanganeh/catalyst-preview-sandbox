import { siteSnapshot } from '@/data/site'

export interface HeadRuntimeConfig {
  websiteId: string
  cacheTtlSeconds: number
  templateOverrideKey?: string
}

const DEFAULT_CACHE_TTL_SECONDS = 30

const DEFAULT_RUNTIME_CONFIG: HeadRuntimeConfig = {
  websiteId: "cmk0ihb5t00pmio6wz5akfo85",
  cacheTtlSeconds: DEFAULT_CACHE_TTL_SECONDS
}

function parseTtl(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback
  }

  const parsed = Number.parseInt(value, 10)
  if (!Number.isFinite(parsed) || parsed < 0) {
    return fallback
  }

  return parsed
}

let cachedConfig: HeadRuntimeConfig | null = null

export function getRuntimeConfig(): HeadRuntimeConfig {
  if (cachedConfig) {
    return cachedConfig
  }

  const websiteId = process.env.HEAD_RUNTIME_WEBSITE_ID ?? DEFAULT_RUNTIME_CONFIG.websiteId
  const templateOverrideKey = process.env.HEAD_RUNTIME_TEMPLATE_OVERRIDE_KEY ?? undefined
  const cacheTtlSeconds = parseTtl(process.env.HEAD_RUNTIME_CACHE_TTL_SECONDS, DEFAULT_RUNTIME_CONFIG.cacheTtlSeconds)

  const runtimeConfig: HeadRuntimeConfig = {
    websiteId: websiteId || (siteSnapshot ? siteSnapshot.site.id : ''),
    cacheTtlSeconds
  }

  if (templateOverrideKey) {
    runtimeConfig.templateOverrideKey = templateOverrideKey
  }

  cachedConfig = runtimeConfig

  return cachedConfig
}
