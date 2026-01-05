'use client'
import * as React from 'react'

interface GlobalErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

function reportRuntimeError(error: Error & { digest?: string }): () => void {
  const controller = new AbortController()
  const payload = {
    level: 'error',
    code: 'APP_GLOBAL_ERROR_BOUNDARY',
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

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  React.useEffect(() => {
    console.error('head-runtime:global-error-boundary', error)
    return reportRuntimeError(error)
  }, [error])

  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground">
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-6 px-6 text-center">
          <h1 className="text-3xl font-semibold">Application error</h1>
          <p className="text-muted-foreground">
            A fatal error occurred while rendering this experience. Try again or navigate home.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => reset()}
              className="rounded-md bg-primary px-4 py-2 text-primary-foreground transition hover:bg-primary/90"
            >
              Retry request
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
      </body>
    </html>
  )
}
