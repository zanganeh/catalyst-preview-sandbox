import { NextResponse } from 'next/server'
import { invalidateSiteSnapshotCache, loadSiteSnapshot, getSnapshotFetchMetadata } from '@/generated/runtime/site-data'

export async function POST() {
  const snapshot = await loadSiteSnapshot({ refresh: true })
  return NextResponse.json({
    status: 'refreshed',
    pageCount: snapshot.pages.length,
    lastFetch: getSnapshotFetchMetadata()
  })
}

export async function DELETE() {
  await invalidateSiteSnapshotCache()
  return NextResponse.json({ status: 'cleared' })
}
