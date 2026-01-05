import { NextResponse } from 'next/server'
import { activeProvider } from '@/generated/providers'
import { getRuntimeConfig } from '@/generated/runtime/config'
import { getSnapshotFetchMetadata } from '@/generated/runtime/site-data'

export async function GET() {
  const metadata = getSnapshotFetchMetadata()
  const config = getRuntimeConfig()

  return NextResponse.json({
    status: 'ok',
    provider: activeProvider.name,
    cacheTtlSeconds: config.cacheTtlSeconds,
    lastFetch: metadata
  })
}
