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
const envFile = loadEnvFile(envPath);

const correctUrl = envFile.DATABASE_URL;
const systemUrl = process.env.DATABASE_URL;

console.log('='.repeat(60));
console.log('🔍 Environment Validation');
console.log('='.repeat(60));

if (!correctUrl) {
  console.error('❌ FATAL: DATABASE_URL not found in .env file');
  console.error('   Please add DATABASE_URL=postgresql://... to .env');
  process.exit(1);
}

if (!correctUrl.startsWith('postgresql://') && !correctUrl.startsWith('postgres://')) {
  console.error('❌ FATAL: .env DATABASE_URL must start with postgresql:// or postgres://');
  console.error('   Current .env value: ' + correctUrl.substring(0, 50) + '...');
  process.exit(1);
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
