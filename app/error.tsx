'use client'
import * as React from 'react'

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

function reportRuntimeError(error: Error & { digest?: string }): () => void {
  const controller = new AbortController()
  const payload = {
    level: 'error',
    code: 'APP_ERROR_BOUNDARY',
    message: error?.message ?? 'Unknown runtime error',
    context: {
      digest: typeof error?.digest === 'string' ? error.digest : null
    }
  }

  fetch('/api/head-runtime/diagnostics/log', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: controller.signal
  }).catch(() => undefined)

  return () => controller.abort()
}

export default function Error({ error, reset }: ErrorPageProps) {
  React.useEffect(() => {
    console.error('head-runtime:app-error-boundary', error)
    return reportRuntimeError(error)
  }, [error])

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-3xl font-semibold">Something went wrong</h1>
      <p className="text-muted-foreground">
        We could not render this page. You can retry the request or return to the home page.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-md bg-primary px-4 py-2 text-primary-foreground transition hover:bg-primary/90"
        >
          Try again
        </button>
        <a
          href="/"
          className="rounded-md border border-border px-4 py-2 text-sm font-medium transition hover:bg-muted"
        >
          Go home
        </a>
      </div>
      {typeof error?.digest === 'string' && error.digest.trim().length > 0 ? (
        <p className="text-xs text-muted-foreground">
          Error digest: <span className="font-mono">{error.digest}</span>
        </p>
      ) : null}
    </main>
  )
}
