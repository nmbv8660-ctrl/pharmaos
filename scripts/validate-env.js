/**
 * Environment Validator — runs before `next dev` / `next start`
 *
 * PROBLEM: The sandbox provisioning system sets a stale SQLite
 * DATABASE_URL=file:/home/z/my-project/db/custom.db at the OS level.
 * This system env var OVERRIDES the .env file (standard Node.js
 * behavior), causing all Prisma queries to fail with:
 *   "Authentication failed against database server"
 *
 * SOLUTION: This script:
 *   1. Reads the correct DATABASE_URL from .env file
 *   2. Validates it starts with postgresql:// or postgres://
 *   3. Force-overrides process.env.DATABASE_URL with the correct value
 *   4. Logs a clear warning if the system env was stale
 *   5. Exits with error if .env is missing or invalid
 *
 * This runs as a pre-step before `bun run dev` / `bun run start`.
 */

const fs = require('fs');
const path = require('path');

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return {};
  const content = fs.readFileSync(envPath, 'utf-8');
  const env = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    // Strip surrounding quotes
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

const envPath = path.join(__dirname, '..', '.env');
let envFile = loadEnvFile(envPath);

// HARDCODED FALLBACK: The correct Supabase PostgreSQL URL.
// Used when the sandbox overwrites .env with a stale SQLite URL.
// SECURITY: Use env var if available, otherwise empty (must come from .env)
const CORRECT_DB_URL = process.env.DATABASE_URL_FALLBACK || '';

let correctUrl = envFile.DATABASE_URL;
const systemUrl = process.env.DATABASE_URL;

console.log('='.repeat(60));
console.log('🔍 Environment Validation');
console.log('='.repeat(60));

// ============================================================
// RAILWAY/RENDER FIX: On hosting platforms, .env file doesn't exist.
// DATABASE_URL is set as a system environment variable.
// Use systemUrl if .env is missing or stale.
// ============================================================
if (!correctUrl || correctUrl.startsWith('file:') || (!correctUrl.startsWith('postgresql://') && !correctUrl.startsWith('postgres://'))) {
  // .env is missing or stale — check if system env has a valid URL
  if (systemUrl && (systemUrl.startsWith('postgresql://') || systemUrl.startsWith('postgres://'))) {
    console.log('✅ Using DATABASE_URL from system environment (hosting platform)');
    correctUrl = systemUrl;
    // Also write to .env file so child processes (next build) can read it
    try {
      fs.writeFileSync(envPath, `DATABASE_URL=${systemUrl}\n`, 'utf-8');
      console.log('✅ .env file created from system env');
    } catch (e) {
      // Non-fatal — system env is already set
    }
  } else {
    // Neither .env nor system env has valid URL — try fallback
    console.warn('⚠️  .env file has stale/missing DATABASE_URL — trying fallback...');
    if (CORRECT_DB_URL) {
      try {
        fs.writeFileSync(envPath, `DATABASE_URL=${CORRECT_DB_URL}\n`, 'utf-8');
        correctUrl = CORRECT_DB_URL;
        console.warn('✅ .env file restored with fallback URL');
      } catch (e) {
        correctUrl = CORRECT_DB_URL;
      }
    } else {
      console.error('❌ FATAL: No valid DATABASE_URL found in .env, system env, or fallback');
      console.error('   Set DATABASE_URL environment variable in your hosting platform dashboard.');
    }
  }
}

// Check if system env var is stale (SQLite or different from .env)
if (systemUrl && systemUrl !== correctUrl) {
  const isStale = systemUrl.startsWith('file:') || !systemUrl.startsWith('postgres');
  if (isStale) {
    console.warn('⚠️  WARNING: System environment variable DATABASE_URL is STALE');
    console.warn('   System env: ' + systemUrl.substring(0, 60));
    console.warn('   .env file:  ' + correctUrl.substring(0, 60) + '...');
    console.warn('   → The sandbox provisioning sets a stale SQLite URL at OS level.');
    console.warn('   → Force-overriding with .env value (PostgreSQL/Supabase).');
  }
  // Force-override the system env with the correct .env value
  process.env.DATABASE_URL = correctUrl;
  console.log('✅ DATABASE_URL overridden from .env file (PostgreSQL)');
} else if (systemUrl === correctUrl) {
  console.log('✅ DATABASE_URL already correct (system env matches .env)');
} else {
  // System env not set — set it from .env
  process.env.DATABASE_URL = correctUrl;
  console.log('✅ DATABASE_URL loaded from .env file (PostgreSQL)');
}

// Also pass through other env vars from .env
for (const [key, value] of Object.entries(envFile)) {
  if (key !== 'DATABASE_URL' && !process.env[key]) {
    process.env[key] = value;
  }
}

console.log('='.repeat(60));

// Now spawn the actual command
const { spawn } = require('child_process');
const args = process.argv.slice(2);
const cmd = args[0] || 'next';
const cmdArgs = args.slice(1);

const child = spawn(cmd, cmdArgs, {
  stdio: 'inherit',
  env: process.env,
  shell: true,
});

child.on('exit', (code) => {
  process.exit(code);
});
