import type { GeneratedSiteSnapshot } from '@/generated/providers/types'

export interface SiteSnapshotCacheAdapter {
  get(): Promise<GeneratedSiteSnapshot | null>
  set(snapshot: GeneratedSiteSnapshot, ttlSeconds: number): Promise<void>
  clear(): Promise<void>
}

interface CacheEntry {
  snapshot: GeneratedSiteSnapshot
  expiresAt: number | null
}

class InMemorySiteSnapshotCache implements SiteSnapshotCacheAdapter {
  private entry: CacheEntry | null = null

  async get(): Promise<GeneratedSiteSnapshot | null> {
    if (!this.entry) {
      return null
    }

    const now = Date.now()
    if (this.entry.expiresAt !== null && this.entry.expiresAt <= now) {
      this.entry = null
      return null
    }

    return this.entry.snapshot
  }

  async set(snapshot: GeneratedSiteSnapshot, ttlSeconds: number): Promise<void> {
    const expiresAt = ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null
    this.entry = { snapshot, expiresAt }
  }

  async clear(): Promise<void> {
    this.entry = null
  }
}

let activeCache: SiteSnapshotCacheAdapter = new InMemorySiteSnapshotCache()

export function setSiteSnapshotCache(cache: SiteSnapshotCacheAdapter): void {
  activeCache = cache
}

export function getSiteSnapshotCache(): SiteSnapshotCacheAdapter {
  return activeCache
}

export function createInMemorySiteSnapshotCache(): SiteSnapshotCacheAdapter {
  return new InMemorySiteSnapshotCache()
}
