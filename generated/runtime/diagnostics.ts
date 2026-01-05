import diagnostics from '@/generated/diagnostics.json'
import { activeProvider, providerRegistry } from '@/generated/providers'
import type { GeneratedProviderDiagnostic } from '@/generated/providers/types'
import { getRuntimeConfig } from './config'
import { getSnapshotFetchMetadata } from './site-data'

type GeneratorDiagnostics = typeof diagnostics

export interface RuntimeDiagnosticEvent {
  timestamp: string
  level: 'info' | 'warn' | 'error'
  code: string
  message: string
  context?: Record<string, unknown>
}

const runtimeDiagnostics: RuntimeDiagnosticEvent[] = []
const MAX_RUNTIME_DIAGNOSTICS = 200

export interface RuntimeDiagnosticsPayload {
  provider: string
  providerDiagnostics: GeneratedProviderDiagnostic[]
  generatorDiagnostics: GeneratorDiagnostics
  cache: {
    ttlSeconds: number
    lastFetch: ReturnType<typeof getSnapshotFetchMetadata>
  }
  supportedProviders: string[]
  runtimeDiagnostics: RuntimeDiagnosticEvent[]
}

function cloneContext(context: Record<string, unknown> | undefined): Record<string, unknown> | undefined {
  if (!context) {
    return undefined
  }
  return Object.entries(context).reduce<Record<string, unknown>>((acc, [key, value]) => {
    acc[key] = value
    return acc
  }, {})
}

export function logRuntimeDiagnostic(event: {
  level?: 'info' | 'warn' | 'error'
  code: string
  message: string
  context?: Record<string, unknown>
  timestamp?: string
}): void {
  const entry: RuntimeDiagnosticEvent = {
    timestamp: event.timestamp ?? new Date().toISOString(),
    level: event.level ?? "error",
    code: event.code,
    message: event.message,
    context: cloneContext(event.context)
  }

  runtimeDiagnostics.push(entry)
  if (runtimeDiagnostics.length > MAX_RUNTIME_DIAGNOSTICS) {
    runtimeDiagnostics.splice(0, runtimeDiagnostics.length - MAX_RUNTIME_DIAGNOSTICS)
  }
}

export function listRuntimeDiagnostics(): RuntimeDiagnosticEvent[] {
  return runtimeDiagnostics.map(entry => ({
    timestamp: entry.timestamp,
    level: entry.level,
    code: entry.code,
    message: entry.message,
    context: cloneContext(entry.context)
  }))
}

export function clearRuntimeDiagnostics(): void {
  runtimeDiagnostics.splice(0, runtimeDiagnostics.length)
}

export async function getProviderDiagnostics(): Promise<GeneratedProviderDiagnostic[]> {
  if (typeof activeProvider.getDiagnostics !== "function") {
    return []
  }

  const diagnostics = await activeProvider.getDiagnostics()
  return Array.isArray(diagnostics) ? diagnostics : []
}

export function getGeneratorDiagnostics(): GeneratorDiagnostics {
  return diagnostics
}

export async function buildRuntimeDiagnostics(): Promise<RuntimeDiagnosticsPayload> {
  const config = getRuntimeConfig()
  const providerDiagnostics = await getProviderDiagnostics()

  return {
    provider: activeProvider.name,
    providerDiagnostics,
    generatorDiagnostics: diagnostics,
    cache: {
      ttlSeconds: config.cacheTtlSeconds,
      lastFetch: getSnapshotFetchMetadata()
    },
    supportedProviders: Object.keys(providerRegistry),
    runtimeDiagnostics: listRuntimeDiagnostics()
  }
}
