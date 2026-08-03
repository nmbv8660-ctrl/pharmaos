#!/usr/bin/env node
/**
 * ============================================================
 * ⚠️ STATIC SOURCE VERIFICATION — BULK PROCESSOR FREEZE GUARD
 * ============================================================
 *
 * DO NOT DELETE — companion to verify-bulk-processor.js.
 *
 * This script checks the SOURCE CODE of store.ts to ensure all 3
 * fix layers are present. It does NOT need a browser — it reads
 * the file directly. Run it from the command line:
 *
 *   node scripts/verify-bulk-processor-source.js
 *
 * WHAT IT CHECKS:
 *   1. _bulkSaveInProgress flag is declared
 *   2. isBulkSaveInProgress() + setBulkSaveInProgress() are exported
 *   3. _bulkSaveAffectedTypes includes 'medicines' and 'inventory'
 *   4. bulkProcessMedicines wrapper sets flag + uses try/finally
 *   5. _bulkProcessMedicinesImpl is the renamed implementation
 *   6. syncAllFromDb fetchOneType checks _bulkSaveInProgress
 *   7. Deferred sync is SEQUENTIAL (for...of loop, not .map)
 *   8. Merge strategy: local data wins for conflicts (not overwrite)
 *
 * If ANY of these are missing, a future performance optimization
 * has broken the freeze guard. Fix it immediately.
 * ============================================================
 */

const fs = require('fs');
const path = require('path');

const STORE_PATH = path.join(__dirname, '..', 'src', 'lib', 'pharma', 'store.ts');

if (!fs.existsSync(STORE_PATH)) {
  console.error('❌ FATAL: store.ts not found at:', STORE_PATH);
  process.exit(1);
}

const source = fs.readFileSync(STORE_PATH, 'utf8');

let passCount = 0;
let totalChecks = 0;

function check(name, condition, details) {
  totalChecks++;
  if (condition) {
    passCount++;
    console.log(`  ✅ ${name}`);
  } else {
    console.log(`  ❌ ${name}${details ? ' — ' + details : ''}`);
  }
}

console.log('============================================================');
console.log('🔍 STATIC SOURCE VERIFICATION — BULK PROCESSOR FREEZE GUARD');
console.log('============================================================\n');

// ============================================================
// LAYER A: _bulkSaveInProgress flag
// ============================================================
console.log('LAYER A: _bulkSaveInProgress flag');

check(
  'Flag variable declared',
  source.includes('let _bulkSaveInProgress = false;'),
  'Expected: `let _bulkSaveInProgress = false;` in store.ts. This flag prevents the deferred sync from overwriting freshly-saved data.'
);

check(
  'isBulkSaveInProgress() exported',
  source.includes('export function isBulkSaveInProgress()'),
  'Expected: `export function isBulkSaveInProgress(): boolean` in store.ts.'
);

check(
  'setBulkSaveInProgress() exported',
  source.includes('export function setBulkSaveInProgress('),
  'Expected: `export function setBulkSaveInProgress(inProgress: boolean): void` in store.ts.'
);

check(
  '_bulkSaveAffectedTypes includes medicines',
  source.includes("_bulkSaveAffectedTypes = new Set(['medicines', 'inventory'])"),
  'Expected: `const _bulkSaveAffectedTypes = new Set([\'medicines\', \'inventory\']);` — these are the types the deferred sync must skip during a bulk save.'
);

// ============================================================
// LAYER B: bulkProcessMedicines wrapper
// ============================================================
console.log('\nLAYER B: bulkProcessMedicines wrapper (try/finally)');

check(
  'bulkProcessMedicines is a wrapper (not the impl)',
  source.includes('return await _bulkProcessMedicinesImpl(items);'),
  'Expected: bulkProcessMedicines should be a thin wrapper that calls _bulkProcessMedicinesImpl. The impl was renamed to separate the flag management from the business logic.'
);

check(
  'Wrapper sets flag to true',
  /export async function bulkProcessMedicines[\s\S]*?_bulkSaveInProgress = true;/.test(source),
  'Expected: `_bulkSaveInProgress = true;` at the start of the bulkProcessMedicines wrapper.'
);

check(
  'Wrapper uses try/finally',
  /export async function bulkProcessMedicines[\s\S]*?try\s*\{[\s\S]*?finally\s*\{[\s\S]*?_bulkSaveInProgress = false;[\s\S]*?\}/.test(source),
  'Expected: try { ... } finally { _bulkSaveInProgress = false; } — the finally block guarantees the flag is cleared even on exception.'
);

check(
  'Wrapper clears flag in finally',
  /finally\s*\{[\s\S]*?_bulkSaveInProgress = false;[\s\S]*?\}/.test(source),
  'Expected: `_bulkSaveInProgress = false;` inside a finally block.'
);

check(
  '_bulkProcessMedicinesImpl is the implementation',
  source.includes('async function _bulkProcessMedicinesImpl('),
  'Expected: `async function _bulkProcessMedicinesImpl(` — the renamed implementation function.'
);

// ============================================================
// LAYER C: syncAllFromDb deferred sync
// ============================================================
console.log('\nLAYER C: syncAllFromDb deferred sync (sequential + merge + guard)');

check(
  'fetchOneType checks _bulkSaveInProgress',
  source.includes('_bulkSaveInProgress && _bulkSaveAffectedTypes.has(type)'),
  'Expected: fetchOneType should check `if (_bulkSaveInProgress && _bulkSaveAffectedTypes.has(type))` and return early (skip) if true.'
);

check(
  'Deferred sync uses for...of (sequential)',
  /setTimeout\(async \(\) => \{[\s\S]*?for \(const type of deferredTypes\)/.test(source),
  'Expected: The deferred sync should use `for (const type of deferredTypes)` (sequential), NOT `deferredTypes.map(t => ...)` (concurrent). Concurrent = 11 parallel requests = connection pool saturation.'
);

check(
  'Deferred sync does NOT use .map for concurrent fetch (in code, not comments)',
  !/^\s*deferredTypes\.map\(/m.test(source),
  'The old concurrent pattern `deferredTypes.map(t => fetchOneType(t))` must be REMOVED from CODE (comments are OK). It causes 11 concurrent requests that saturate the connection pool (limit=5).'
);

check(
  'Merge strategy: local data wins',
  source.includes('const localIds = new Set(localData.map') && source.includes('const newFromDb = data.filter'),
  'Expected: Merge logic that filters DB items not in local (`!localIds.has(x.id)`) — this preserves local data (local wins for conflicts). The OLD pattern was `write(acctKey(key), data)` which OVERWRITES localStorage.'
);

check(
  'No raw overwrite of medicines/inventory in fetchOneType',
  !/if \(data && data\.length > 0\) \{\s*write\(acctKey\(key\), data\);/.test(source),
  'The OLD pattern `if (data && data.length > 0) { write(acctKey(key), data); }` must be REMOVED. It overwrites localStorage with DB data, destroying freshly-saved items.'
);

check(
  'Yield between deferred types',
  source.includes('await new Promise(resolve => setTimeout(resolve, 50))'),
  'Expected: `await new Promise(resolve => setTimeout(resolve, 50))` between deferred type fetches — yields to UI thread and prevents connection pool pressure.'
);

// ============================================================
// SUMMARY
// ============================================================
console.log('\n============================================================');
console.log(`📊 SUMMARY: ${passCount}/${totalChecks} PASS`);

if (passCount === totalChecks) {
  console.log('✅ ALL SOURCE CHECKS PASSED — 3 fix layers are intact in store.ts.');
  console.log('   A. _bulkSaveInProgress flag ✅');
  console.log('   B. bulkProcessMedicines try/finally wrapper ✅');
  console.log('   C. syncAllFromDb sequential + merge + guard ✅');
} else {
  console.log('❌ SOME CHECKS FAILED — a fix layer is MISSING or BROKEN.');
  console.log('   A future performance optimization may have removed one of the 3 layers.');
  console.log('   Fix src/lib/pharma/store.ts before deploying.');
}
console.log('============================================================');

process.exit(passCount === totalChecks ? 0 : 1);
