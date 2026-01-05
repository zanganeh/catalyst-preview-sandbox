// Static snapshot not generated (use --include-static-snapshot flag if needed)
// This site uses the UCS database provider at runtime.
import type { GeneratedSiteSnapshot } from '@/generated/providers/types'

export const siteSnapshot: GeneratedSiteSnapshot | null = null

export function getPageByFullPath(_fullPath: string): never {
  throw new Error(
    'Static snapshot not available. This site was generated with --provider ucs and uses the database at runtime. ' +
    'To generate a static snapshot for debugging, re-run with --include-static-snapshot flag.'
  )
}
