export type Awaitable<T> = T | Promise<T>

export function normalizeHeaders(entries: Iterable<[string, string]>): Record<string, string> {
  return Object.fromEntries(entries)
}

export function normalizeSlugParam(slug: string[] | undefined): string[] {
  if (!Array.isArray(slug)) {
    return []
  }
  return slug.filter(segment => typeof segment === 'string')
}

export function normalizeSearchParams(
  searchParams: Record<string, string | string[] | undefined> | undefined
): Record<string, string | string[]> {
  if (!searchParams) {
    return {}
  }

  const entries: Array<[string, string | string[]]> = []
  Object.entries(searchParams).forEach(([key, value]) => {
    if (typeof value === 'undefined') {
      return
    }
    entries.push([key, value])
  })

  return Object.fromEntries(entries)
}

export function isPromise<T>(value: unknown): value is Promise<T> {
  return Boolean(value) && typeof (value as Promise<T>).then === 'function'
}

export async function resolveMaybePromise<T>(value: Awaitable<T>): Promise<T> {
  if (isPromise<T>(value)) {
    return await value
  }
  return value
}
