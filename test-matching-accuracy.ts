// ============================================================
// STANDALONE MATCHING ACCURACY TEST
// Tests fuzzy matching without needing browser/server
// ============================================================

const globalForPolyfill = globalThis as any;
globalForPolyfill.window = { localStorage: { getItem: () => null, setItem: () => {} } };
globalForPolyfill.document = { querySelector: () => null };

const { matchAgainstInventory, deepNormalize, extractBaseAndStrength } = require('./src/lib/pharma/bulk-processor.ts');
const { levenshtein } = require('./src/lib/pharma/fuzzy-search.ts');

const catalog = require('./src/lib/pharma/medicines.json');
console.log(`Loaded ${catalog.length} medicines from catalog\n`);

// Replicate extractSuffix (not exported)
function extractSuffix(name) {
  const m = name.match(/\b(extra|plus|forte|ds|ec|xr|sr|cr|pd|cf|cold|flu|night|day|kids|child|infant|junior|advance|advanced|gold|plain)\b/);
  return m ? m[1] : '';
}

function hasStrengthDifference(a, b) {
  if (a.strength === null && b.strength === null) return false;
  if (a.strength === null || b.strength === null) return true;
  return a.strength !== b.strength;
}

// Build index
const index = catalog.map(m => ({
  item: m,
  normalizedName: deepNormalize(m.name),
  normalizedGeneric: m.generic_name ? deepNormalize(m.generic_name) : '',
  parsed: extractBaseAndStrength(m.name),
  suffix: extractSuffix(deepNormalize(m.name)),
}));
console.log(`Built index with ${index.length} entries\n`);

// Replicate matchAgainstInventoryFast (not exported)
function testMatchFast(query) {
  const queryNorm = deepNormalize(query);
  if (!queryNorm) return { match_type: 'new', match_confidence: 0 };
  const queryParsed = extractBaseAndStrength(query);
  const querySuffix = extractSuffix(queryNorm);
  const queryCompact = queryNorm.replace(/\s/g, '');

  let bestConfidence = 0;
  let bestItem = null;

  for (const entry of index) {
    if (!entry.normalizedName) continue;
    let confidence = 0;
    let hasStrengthDiff = false;
    let hasSuffixDiff = false;

    if (entry.normalizedName === queryNorm) {
      confidence = 100;
    } else if (entry.normalizedName.replace(/\s/g, '') === queryCompact) {
      confidence = 99;
    } else {
      hasStrengthDiff = hasStrengthDifference(queryParsed, entry.parsed);
      hasSuffixDiff = querySuffix !== entry.suffix;

      if (!hasStrengthDiff && !hasSuffixDiff) {
        const qBase = queryParsed.base;
        const eBase = entry.parsed.base;
        if (qBase && eBase) {
          if (qBase === eBase) {
            if (queryParsed.strength !== null && entry.parsed.strength !== null && queryParsed.strength === entry.parsed.strength) {
              confidence = 96;
            } else {
              confidence = 92;
            }
          } else if (eBase.startsWith(qBase) || qBase.startsWith(eBase)) {
            const diff = Math.abs(eBase.length - qBase.length);
            confidence = Math.max(0, 90 - diff * 4);
          } else if (eBase.includes(qBase) || qBase.includes(eBase)) {
            const diff = Math.abs(eBase.length - qBase.length);
            confidence = Math.max(0, 85 - diff * 4);
          } else {
            const dist = levenshtein(qBase, eBase);
            const maxLen = Math.max(qBase.length, eBase.length);
            if (maxLen > 0) {
              const similarity = 1 - (dist / maxLen);
              confidence = Math.round(similarity * 88);
            }
          }
        }

        if (confidence === 0) {
          const dist = levenshtein(queryNorm, entry.normalizedName);
          const maxLen = Math.max(queryNorm.length, entry.normalizedName.length);
          if (maxLen > 0) {
            const similarity = 1 - (dist / maxLen);
            // FIX: Only give confidence if similarity ≥85%, cap at 40 (below 50 threshold)
            if (similarity >= 0.85) {
              confidence = Math.round(similarity * 40);
            }
          }
        }

        if (entry.normalizedGeneric && entry.normalizedGeneric === queryNorm) {
          confidence = Math.max(confidence, 90);
        }
      } else {
        // ============================================================
        // CRITICAL FIX: Different strength OR suffix = DIFFERENT product
        // ============================================================
        // Previous code capped confidence at 75 (above the 50 UPDATE threshold),
        // which caused "Risek 20mg" to merge into "Risek 40mg" — WRONG!
        // Different strength = different product. These MUST be NEW.
        //
        // FIX: Cap confidence at 45 (below 50 threshold) so different-strength
        // items are ALWAYS created as NEW, never merged as UPDATE.
        // ============================================================
        const qBase = queryParsed.base;
        const eBase = entry.parsed.base;
        if (qBase && eBase) {
          if (qBase === eBase) {
            confidence = 45; // Same base, different strength/suffix → NEW (was 75)
          }
          else if (eBase.startsWith(qBase) || qBase.startsWith(eBase)) {
            const diff = Math.abs(eBase.length - qBase.length);
            confidence = Math.max(0, 42 - diff * 4);
          }
          else if (eBase.includes(qBase) || qBase.includes(eBase)) {
            const diff = Math.abs(eBase.length - qBase.length);
            confidence = Math.max(0, 38 - diff * 4);
          }
          else {
            const dist = levenshtein(qBase, eBase);
            const maxLen = Math.max(qBase.length, eBase.length);
            if (maxLen > 0) {
              const similarity = 1 - (dist / maxLen);
              confidence = Math.round(similarity * 42);
            }
          }
        }
      }
    }

    if (confidence > bestConfidence) {
      bestConfidence = confidence;
      bestItem = entry.item;
    }
  }

  if (!bestItem || bestConfidence === 0) {
    return { match_type: 'new', match_confidence: 0 };
  }
  if (bestConfidence >= 50) {
    return { match_type: 'update', matched_medicine_id: bestItem.id, matched_medicine_name: bestItem.name, match_confidence: bestConfidence };
  }
  return { match_type: 'new', match_confidence: bestConfidence };
}

// ============================================================
// TEST 1: Why did test names match Zithromed?
// ============================================================
console.log('='.repeat(70));
console.log('TEST 1: Test-medicine names — what did they match?');
console.log('='.repeat(70));
console.log();

const test1Names = ['EditProofMed', 'ZZ-EditTest-Med', 'ConfirmTestMed', 'Brand-New-Test-Medicine-XYZ', 'BatchTestMed'];
for (const name of test1Names) {
  const r = testMatchFast(name);
  console.log(`  Query: "${name}"`);
  console.log(`    → match_type: ${r.match_type}`);
  console.log(`    → confidence: ${r.match_confidence}%`);
  console.log(`    → matched: ${r.matched_medicine_name || '(none — new)'}`);
  console.log();
}

// ============================================================
// TEST 2: Real-world similar names
// ============================================================
console.log('='.repeat(70));
console.log('TEST 2: Real-world similar names — correct behavior?');
console.log('='.repeat(70));
console.log();

const realWorldTests = [
  { query: 'Panadol 500mg', note: 'Should match Panadol (same brand+strength)' },
  { query: 'Panadol Extra', note: 'Panadol Extra vs Panadol — different product, should be NEW' },
  { query: 'Panadol CF', note: 'Different product' },
  { query: 'Panadol Night', note: 'Different product' },
  { query: 'Brufen 400mg', note: 'Should match Brufen (same)' },
  { query: 'Brufen 200mg', note: 'Different strength — should NOT merge' },
  { query: 'Augmentin 625mg', note: 'Same — should match' },
  { query: 'Augmentin 1g', note: 'Different strength — should NOT merge' },
  { query: 'Risek 20mg', note: 'Same — should match' },
  { query: 'Risek 40mg', note: 'Different strength — should NOT merge' },
];

for (const t of realWorldTests) {
  const r = testMatchFast(t.query);
  const status = r.match_type === 'update' ? `UPDATE (${r.match_confidence}%)` : `NEW (${r.match_confidence}%)`;
  console.log(`  Query: "${t.query}"`);
  console.log(`    → ${status} → matched: ${r.matched_medicine_name || '(none)'}`);
  console.log(`    Note: ${t.note}`);
  console.log();
}

// ============================================================
// TEST 3: 10 random items from 300-row CSV
// ============================================================
console.log('='.repeat(70));
console.log('TEST 3: 10 random items from 300-row CSV — verify matches');
console.log('='.repeat(70));
console.log();

const fs = require('fs');
const csv = fs.readFileSync('./test-300row.csv', 'utf-8');
const lines = csv.trim().split('\n').slice(1);
const rows = lines.map(l => {
  const parts = l.split(',');
  return { name: parts[0] };
});

const seedrandom = (s) => { let x = s; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
const rng = seedrandom(42);
const sampled = [];
const used = new Set();
while (sampled.length < 10 && sampled.length < rows.length) {
  const idx = Math.floor(rng() * rows.length);
  if (used.has(idx)) continue;
  used.add(idx);
  sampled.push(rows[idx]);
}

for (const row of sampled) {
  const r = testMatchFast(row.name);
  const status = r.match_type === 'update' ? `UPDATE (${r.match_confidence}%)` : `NEW (${r.match_confidence}%)`;
  let assessment = '✅ CORRECT (new item)';
  if (r.match_type === 'update') {
    const matchedNorm = deepNormalize(r.matched_medicine_name || '');
    const queryNorm = deepNormalize(row.name);
    const qBase = extractBaseAndStrength(row.name).base;
    const mBase = extractBaseAndStrength(r.matched_medicine_name || '').base;
    if (qBase && mBase && qBase === mBase) {
      assessment = '✅ CORRECT (same base name)';
    } else {
      const dist = levenshtein(queryNorm, matchedNorm);
      const maxLen = Math.max(queryNorm.length, matchedNorm.length);
      const sim = maxLen > 0 ? Math.round((1 - dist/maxLen) * 100) : 0;
      if (sim < 50) {
        assessment = `❌ WRONG (Levenshtein similarity only ${sim}%)`;
      } else {
        assessment = `⚠️  REVIEW (Levenshtein similarity ${sim}%)`;
      }
    }
  }
  console.log(`  "${row.name}"`);
  console.log(`    → ${status} → "${r.matched_medicine_name || '(none)'}"`);
  console.log(`    ${assessment}`);
  console.log();
}

console.log('='.repeat(70));
console.log('SUMMARY');
console.log('='.repeat(70));
console.log('Threshold: MATCH_UPDATE_THRESHOLD = 50');
console.log('Any confidence >= 50% → UPDATE (merges into existing)');
console.log('Any confidence < 50% → NEW (creates separate)');
