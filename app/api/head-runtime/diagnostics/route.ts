import { NextResponse } from 'next/server'
import { buildRuntimeDiagnostics } from '@/generated/runtime/diagnostics'

export async function GET() {
  const diagnostics = await buildRuntimeDiagnostics()
  return NextResponse.json(diagnostics)
}
