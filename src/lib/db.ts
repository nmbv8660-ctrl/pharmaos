import { PrismaClient } from '@prisma/client'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

/**
 * ============================================================
 * DATABASE_URL SELF-HEALING — ROOT CAUSE FIX
 * ============================================================
 *
 * PROBLEM:
 *   The sandbox provisioning system sets a STALE SQLite URL at the OS level:
 *     DATABASE_URL=file:/home/z/my-project/db/custom.db
 *   This OS env var OVERRIDES the .env file (standard Node.js behavior).
 *   When the server is started via `next dev` directly (bypassing
 *   `bun run dev` → `scripts/validate-env.js`), the stale SQLite URL
 *   reaches Prisma Client, which fails with:
 *
 *     PrismaClientInitializationError:
 *     Error validating datasource `db`: the URL must start with the
 *     protocol `postgresql://` or `postgres://`.
 *
 *   This caused EVERY /api/pharma/data/bulk and /api/payments/sync-account
 *   request to return HTTP 500. Data was only saved to localStorage
 *   (client-side), NEVER to the Supabase PostgreSQL database — meaning
 *   other devices/users could never see it.
 *
 * FIX:
 *   This module now validates `process.env.DATABASE_URL` BEFORE initializing
 *   PrismaClient. If the URL is stale/missing/wrong-protocol, it reads the
 *   correct PostgreSQL URL directly from the `.env` file and force-overrides
 *   `process.env.DATABASE_URL`. This makes the db module self-healing
 *   regardless of how the server is started (`bun run dev`, `next dev`
 *   directly, `next start`, Vercel, etc.).
 *
 *   The validate-env.js wrapper script remains as a belt-and-suspenders
 *   measure, but this module is now the SINGLE SOURCE OF TRUTH for ensuring
 *   the correct DATABASE_URL reaches Prisma.
 * ============================================================
 */

function loadDatabaseUrlFromEnvFile(): string | null {
  // Try multiple candidate paths for the .env file
  const candidates = [
    join(process.cwd(), '.env'),
    join(__dirname, '..', '..', '..', '.env'),
    join(__dirname, '..', '.env'),
    '/home/z/my-project/.env',
  ]

  for (const envPath of candidates) {
    if (!existsSync(envPath)) continue
    try {
      const content = readFileSync(envPath, 'utf-8')
      for (const line of content.split('\n')) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith('#')) continue
        const eqIdx = trimmed.indexOf('=')
        if (eqIdx === -1) continue
        const key = trimmed.slice(0, eqIdx).trim()
        if (key !== 'DATABASE_URL') continue
        let value = trimmed.slice(eqIdx + 1).trim()
        // Strip surrounding quotes
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1)
        }
        if (
          value.startsWith('postgresql://') ||
          value.startsWith('postgres://')
        ) {
          return value
        }
      }
    } catch {
      // Ignore read errors, try next candidate
    }
  }
  return null
}

function ensureCorrectDatabaseUrl(): void {
  const currentUrl = process.env.DATABASE_URL
  const isCorrect =
    currentUrl &&
    (currentUrl.startsWith('postgresql://') ||
      currentUrl.startsWith('postgres://'))

  let finalUrl: string | null = null;

  if (isCorrect) {
    finalUrl = currentUrl!;
  } else {
    // The current URL is stale (SQLite `file:...`), missing, or wrong protocol.
    // Try to recover from the .env file.
    const recoveredUrl = loadDatabaseUrlFromEnvFile()
    if (recoveredUrl) {
      if (currentUrl) {
        // Log only on first init (avoid spamming on every hot-reload)
        if (!globalForPrisma.__dbUrlFixed) {
          console.warn(
            `[db] DATABASE_URL was stale ("${currentUrl.substring(0, 40)}...") — ` +
              `recovered correct PostgreSQL URL from .env file.`
          )
        }
      }
      finalUrl = recoveredUrl;
    } else {
      // Last-resort fallback — must come from env var
      const FALLBACK_URL = process.env.DATABASE_URL_FALLBACK || ''
      if (FALLBACK_URL) {
        if (currentUrl) {
          console.error(
            `[db] DATABASE_URL is stale ("${currentUrl.substring(0, 40)}...") and .env file could not be read — using fallback PostgreSQL URL.`
          )
        } else {
          console.error('[db] DATABASE_URL is not set and .env file could not be read — using fallback PostgreSQL URL.')
        }
        finalUrl = FALLBACK_URL;
      }
    }
  }

  if (!finalUrl) {
    console.error('[db] No valid DATABASE_URL found — database operations will fail.')
    return;
  }

  // ============================================================
  // CONNECTION POOL PROTECTION (Supabase PgBouncer)
  // ============================================================
  // Supabase's connection pooler (PgBouncer) limits to 15 concurrent
  // connections in session mode. If Prisma opens multiple connections,
  // it exhausts the pool and ALL database operations fail with:
  //   "FATAL: max clients reached in session mode - max clients are limited to pool_size: 15"
  //
  // FIX: Append pgbouncer=true&connection_limit=1 to the DATABASE_URL.
  // This tells Prisma to use PgBouncer-compatible mode with a single
  // connection per PrismaClient instance, preventing pool exhaustion.
  //
  // Only append if not already present (idempotent).
  // ============================================================
  if (finalUrl && !finalUrl.includes('pgbouncer=true')) {
    const separator = finalUrl.includes('?') ? '&' : '?';
    finalUrl = finalUrl + separator + 'pgbouncer=true&connection_limit=1';
    if (!globalForPrisma.__dbUrlFixed) {
      console.log('[db] Added pgbouncer=true&connection_limit=1 to DATABASE_URL (Supabase pool protection)');
    }
  }

  process.env.DATABASE_URL = finalUrl;
  globalForPrisma.__dbUrlFixed = true;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  __dbUrlFixed?: boolean
}

// Ensure DATABASE_URL is correct BEFORE creating PrismaClient.
// This runs at module import time, so it's guaranteed to execute before
// any Prisma query.
ensureCorrectDatabaseUrl()

// PERF: Removed `log: ['query']` — was logging every SQL query to console
// in development, causing excessive memory usage and console spam.
export const db = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
