# Generated Providers

HEAD_RUNTIME_PROVIDER selects the runtime provider (default: ucs).

Supported providers:
- static: uses the embedded snapshot shipped in generated/data; no network or database required.
- ucs: Prisma-backed runtime for live UCS data (requires DATABASE_URL, optional DIRECT_URL).

Update .env/.env.local to switch providers; no regeneration is required.
The provider contract lives in generated/providers/types.ts. Providers should return the full site snapshot and any diagnostics they want surfaced.