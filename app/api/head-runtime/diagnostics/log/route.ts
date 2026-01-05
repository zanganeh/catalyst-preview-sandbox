import { NextResponse } from 'next/server'
import { logRuntimeDiagnostic } from '@/generated/runtime/diagnostics'

export const dynamic = 'force-dynamic'

function parseBody(value: unknown): { level?: 'info' | 'warn' | 'error'; code: string; message: string; context?: Record<string, unknown> } | null {
  if (typeof value !== 'object' || value === null) {
    return null
  }

  const payload = value as Record<string, unknown>
  if (typeof payload.code !== 'string' || payload.code.trim().length === 0) {
    return null
  }
  if (typeof payload.message !== 'string' || payload.message.trim().length === 0) {
    return null
  }

  const context = typeof payload.context === 'object' && payload.context !== null ? (payload.context as Record<string, unknown>) : undefined
  const level = typeof payload.level === 'string' ? payload.level : undefined

  return {
    level: level === 'info' || level === 'warn' || level === 'error' ? level : 'error',
    code: payload.code.trim(),
    message: payload.message.trim(),
    context
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const payload = parseBody(body)
  if (!payload) {
    return NextResponse.json({ error: 'Invalid diagnostic payload' }, { status: 400 })
  }

  logRuntimeDiagnostic(payload)
  return NextResponse.json({ ok: true })
}
