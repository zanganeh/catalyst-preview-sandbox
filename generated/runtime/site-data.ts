import type { GeneratedSiteSnapshot } from '@/generated/providers/types'
import { activeProvider } from '@/generated/providers'
import { getSiteSnapshotCache } from './cache'
import { getRuntimeConfig } from './config'

let inFlight: Promise<GeneratedSiteSnapshot> | null = null
let lastSnapshotMetadata: { fetchedAt: string; provider: string } | null = null

type SnapshotRefreshListener = () => void
const snapshotRefreshListeners = new Set<SnapshotRefreshListener>()

export function registerSnapshotRefreshListener(listener: SnapshotRefreshListener): void {
  snapshotRefreshListeners.add(listener)
}

export function unregisterSnapshotRefreshListener(listener: SnapshotRefreshListener): void {
  snapshotRefreshListeners.delete(listener)
}

function notifySnapshotRefresh(): void {
  snapshotRefreshListeners.forEach(listener => {
    try {
      listener()
    } catch (error) {
      console.error('head-runtime:snapshot-refresh-listener-error', { error })
    }
  })
}

export interface LoadSiteSnapshotOptions {
  refresh?: boolean
}

export async function loadSiteSnapshot(options: LoadSiteSnapshotOptions = {}): Promise<GeneratedSiteSnapshot> {
  const cache = getSiteSnapshotCache()

  if (options.refresh) {
    await cache.clear().catch(() => {})
    inFlight = null
    notifySnapshotRefresh()
  } else {
    const cached = await cache.get()
    if (cached) {
      return cached
    }
  }

  if (!inFlight) {
    const { cacheTtlSeconds } = getRuntimeConfig()
    const promise = activeProvider.fetchSiteSnapshot().then(async snapshot => {
      if (cacheTtlSeconds > 0) {
        try {
          await cache.set(snapshot, cacheTtlSeconds)
        } catch (error) {
          console.warn('head-runtime:cache-set-failed', { error })
        }
      }

      if (cacheTtlSeconds === 0) {
        await cache.clear().catch(() => {})
      }

      lastSnapshotMetadata = {
        fetchedAt: new Date().toISOString(),
        provider: activeProvider.name
      }

      notifySnapshotRefresh()

      return snapshot
    })

    inFlight = promise
    promise
      .catch(error => {
        console.error('head-runtime:snapshot-fetch-failed', { error })
      })
      .finally(() => {
        if (inFlight === promise) {
          inFlight = null
        }
      })
  }

  if (!inFlight) {
    throw new Error('Failed to load site snapshot')
  }

  return inFlight
}

export async function invalidateSiteSnapshotCache(): Promise<void> {
  await getSiteSnapshotCache().clear()
  lastSnapshotMetadata = null
  notifySnapshotRefresh()
}

export function getSnapshotFetchMetadata(): { fetchedAt: string; provider: string } | null {
  return lastSnapshotMetadata ? { ...lastSnapshotMetadata } : null
}
