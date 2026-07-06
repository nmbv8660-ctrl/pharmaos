'use client';

/**
 * Bulk Medicine Processor — PharmaOS Invoice Parser Upgrade
 *
 * Handles 300-500 medicine items from 4 input formats (Excel, CSV, Image, Text)
 * with validation, fuzzy matching, and processing modes.
 */

import { fuzzySearch, normalize, levenshtein } from './fuzzy-search';
import type { Medicine } from './types';

// ============================================================
// TYPES
// ============================================================

export interface BulkItem {
  medicine_name: string;
  price: number | null;
  stock_quantity: number | null;
  expiry_date: string | null; // ISO format YYYY-MM-DD
  confidence_flags: string[];
  source_format: 'excel' | 'csv' | 'image' | 'text';
  row_index: number;
}

export type MatchType = 'new' | 'update' | 'ambiguous';
export type FlagType = 'price_anomaly' | 'expired_date' | 'ambiguous_date' | 'stock_anomaly' | 'duplicate_in_batch' | 'low_confidence' | 'missing_field' | 'none';

export interface ProcessedItem extends BulkItem {
  match_type: MatchType;
  matched_medicine_id?: string;
  matched_medicine_name?: string;
  match_confidence: number; // 0-100
  flags: FlagType[];
  flag_details: string[];
  status: 'clean' | 'flagged' | 'failed';
}

export interface ProcessingSummary {
  total_rows: number;
  clean_count: number;
  flagged_count: number;
  failed_count: number;
  new_items: number;
  update_items: number;
  ambiguous_items: number;
  items: ProcessedItem[];
}

export type ProcessingMode = 'fast' | 'review';

// ============================================================
// VALIDATION CONFIG
// ============================================================

const PRICE_CHANGE_THRESHOLD = 300; // ±300% change = flag
const STOCK_MAX_THRESHOLD = 50000; // >50,000 units = flag
const MATCH_UPDATE_THRESHOLD = 95; // 95%+ = true match (update)
const MATCH_AMBIGUOUS_LOW = 70; // 70-94% = ambiguous (needs review)
const MATCH_AMBIGUOUS_HIGH = 95; // Same as update threshold now (95%)

// ============================================================
// PARSERS — 4 Input Formats
// ============================================================

/**
 * Parse CSV/Excel text into BulkItem array.
 * Auto-detects columns and delimiters.
 */
export function parseCSVText(text: string): BulkItem[] {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (lines.length === 0) return [];

  // Auto-detect delimiter
  const delimiters = [',', '\t', '|', ';'];
  let bestDelimiter = ',';
  let maxColumns = 0;
  for (const d of delimiters) {
    const cols = lines[0].split(d).length;
    if (cols > maxColumns) {
      maxColumns = cols;
      bestDelimiter = d;
    }
  }

  // Parse header row (if exists)
  const headerRow = lines[0].split(bestDelimiter).map(h => h.trim().toLowerCase());
  const hasHeader = headerRow.some(h =>
    h.includes('name') || h.includes('medicine') || h.includes('price') ||
    h.includes('stock') || h.includes('qty') || h.includes('quantity') ||
    h.includes('expir') || h.includes('rate')
  );

  const dataStart = hasHeader ? 1 : 0;
  const items: BulkItem[] = [];

  // Map columns if header exists
  let nameCol = 0, priceCol = 1, stockCol = 2, expiryCol = 3;
  if (hasHeader) {
    for (let i = 0; i < headerRow.length; i++) {
      const h = headerRow[i];
      if (h.includes('name') || h.includes('medicine') || h.includes('product')) nameCol = i;
      else if (h.includes('price') || h.includes('rate') || h.includes('mrp') || h.includes('cost')) priceCol = i;
      else if (h.includes('stock') || h.includes('qty') || h.includes('quantity') || h.includes('units')) stockCol = i;
      else if (h.includes('expir') || h.includes('batch') || h.includes('date')) expiryCol = i;
    }
  }

  for (let i = dataStart; i < lines.length; i++) {
    const cols = lines[i].split(bestDelimiter).map(c => c.trim());
    const flags: string[] = [];

    const name = cols[nameCol] || '';
    const priceStr = priceCol < cols.length ? cols[priceCol] : '';
    const stockStr = stockCol < cols.length ? cols[stockCol] : '';
    const expiryStr = expiryCol < cols.length ? cols[expiryCol] : '';

    if (!name) flags.push('Missing medicine name');
    if (!priceStr && priceStr !== '0') flags.push('Missing price');
    if (!stockStr && stockStr !== '0') flags.push('Missing stock quantity');
    if (!expiryStr) flags.push('Missing expiry date');

    items.push({
      medicine_name: name,
      price: priceStr ? parseFloat(priceStr.replace(/[^0-9.]/g, '')) || null : null,
      stock_quantity: stockStr ? parseInt(stockStr.replace(/[^0-9]/g, '')) || null : null,
      expiry_date: expiryStr || null,
      confidence_flags: flags,
      source_format: 'csv',
      row_index: i,
    });
  }

  return items;
}

/**
 * Parse raw text (WhatsApp invoice, unstructured list) into BulkItem array.
 */
export function parseRawText(text: string): BulkItem[] {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  const items: BulkItem[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Try to extract name, price, stock, expiry from unstructured line
    // Common patterns:
    // "Panadol 500mg | 50 | 550 | 12/2025"
    // "Augmentin 625mg, 30 strips, Rs.1200, Exp: 06/2026"
    // "Brufen 400mg 100 4500 03/2026"

    const flags: string[] = [];
    let name = line;
    let price: number | null = null;
    let stock: number | null = null;
    let expiry: string | null = null;

    // Extract price (look for numbers with Rs or after common keywords)
    const priceMatch = line.match(/(?:rs\.?|price|rate)[:\s]*([0-9]+(?:\.[0-9]+)?)/i);
    if (priceMatch) {
      price = parseFloat(priceMatch[1]);
      name = name.replace(priceMatch[0], '').trim();
    } else {
      // Try to find standalone numbers
      const numbers = line.match(/\b(\d+(?:\.\d+)?)\b/g);
      if (numbers && numbers.length >= 2) {
        // First number = stock, second = price (common pattern)
        stock = parseInt(numbers[0]);
        price = parseFloat(numbers[1]);
        if (numbers.length >= 3) {
          // Third could be expiry
          const dateStr = numbers[2];
          if (dateStr.length >= 4) expiry = dateStr;
        }
        // Remove numbers from name
        name = line.replace(/\b\d+(?:\.\d+)?\b/g, '').replace(/[|,\t]/g, ' ').trim();
      }
    }

    // Extract expiry date
    const expiryMatch = line.match(/(?:exp|expiry|batch)[:\s]*([0-9]{1,2}[/\-][0-9]{1,2}[/\-][0-9]{2,4}|[0-9]{1,2}[/\-][0-9]{2,4})/i);
    if (expiryMatch) {
      expiry = expiryMatch[1];
      name = name.replace(expiryMatch[0], '').trim();
    }

    // Clean up name
    name = name.replace(/[|,\t]+/g, ' ').replace(/\s+/g, ' ').trim();

    if (!name) flags.push('Missing medicine name');
    if (price === null) flags.push('Missing price');
    if (stock === null) flags.push('Missing stock quantity');
    if (!expiry) flags.push('Missing expiry date');

    items.push({
      medicine_name: name,
      price,
      stock_quantity: stock,
      expiry_date: expiry,
      confidence_flags: flags,
      source_format: 'text',
      row_index: i,
    });
  }

  return items;
}

// ============================================================
// DATE PARSING & AMBIGUITY DETECTION
// ============================================================

export interface ParsedDate {
  iso: string | null;
  ambiguous: boolean;
  reason?: string;
}

export function parseDate(dateStr: string): ParsedDate {
  if (!dateStr) return { iso: null, ambiguous: false };

  const cleaned = dateStr.trim().replace(/['"]/g, '');

  // Try ISO format first (YYYY-MM-DD)
  const isoMatch = cleaned.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    return { iso: `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`, ambiguous: false };
  }

  // Try DD/MM/YYYY or MM/DD/YYYY (ambiguous!)
  const slashMatch = cleaned.match(/^(\d{1,2})[/](\d{1,2})[/](\d{2,4})$/);
  if (slashMatch) {
    const first = parseInt(slashMatch[1]);
    const second = parseInt(slashMatch[2]);
    let year = parseInt(slashMatch[3]);
    if (year < 100) year += 2000;

    // If first > 12, it must be DD/MM
    if (first > 12 && second <= 12) {
      return { iso: `${year}-${String(second).padStart(2, '0')}-${String(first).padStart(2, '0')}`, ambiguous: false };
    }
    // If second > 12, it must be MM/DD
    if (second > 12 && first <= 12) {
      return { iso: `${year}-${String(first).padStart(2, '0')}-${String(second).padStart(2, '0')}`, ambiguous: false };
    }
    // Both <= 12 — AMBIGUOUS
    return {
      iso: null,
      ambiguous: true,
      reason: `Date "${dateStr}" is ambiguous — could be DD/MM (day ${first}, month ${second}) or MM/DD (month ${first}, day ${second})`,
    };
  }

  // Try MM/YYYY format
  const monthYearMatch = cleaned.match(/^(\d{1,2})[/](\d{4})$/);
  if (monthYearMatch) {
    const month = parseInt(monthYearMatch[1]);
    const year = parseInt(monthYearMatch[2]);
    if (month >= 1 && month <= 12) {
      // Use last day of month
      const lastDay = new Date(year, month, 0).getDate();
      return { iso: `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`, ambiguous: false };
    }
  }

  return { iso: null, ambiguous: true, reason: `Unrecognized date format: "${dateStr}"` };
}

// ============================================================
// MATCHING LAYER — New vs Update vs Ambiguous
// ============================================================

export function matchAgainstInventory(item: BulkItem, existingMedicines: Medicine[]): {
  match_type: MatchType;
  matched_medicine_id?: string;
  matched_medicine_name?: string;
  match_confidence: number;
} {
  if (!item.medicine_name) {
    return { match_type: 'new', match_confidence: 0 };
  }

  // Use fuzzy search to find best match
  const results = fuzzySearch(
    existingMedicines,
    item.medicine_name,
    [
      { field: (m) => m.name, weight: 1.0, name: 'name' },
      { field: (m) => m.generic_name || '', weight: 0.8, name: 'generic_name' },
      { field: (m) => m.brand || '', weight: 0.7, name: 'brand' },
    ],
    5
  );

  if (results.length === 0) {
    return { match_type: 'new', match_confidence: 0 };
  }

  const best = results[0];
  // Convert fuzzy score to percentage (lower score = better match)
  const confidence = Math.max(0, Math.min(100, Math.round(100 - best.score * 10)));

  if (confidence >= MATCH_AMBIGUOUS_HIGH) {
    return {
      match_type: 'update',
      matched_medicine_id: best.item.id,
      matched_medicine_name: best.item.name,
      match_confidence: confidence,
    };
  }

  if (confidence >= MATCH_AMBIGUOUS_LOW) {
    return {
      match_type: 'ambiguous',
      matched_medicine_id: best.item.id,
      matched_medicine_name: best.item.name,
      match_confidence: confidence,
    };
  }

  return { match_type: 'new', match_confidence: confidence };
}

// ============================================================
// VALIDATION ENGINE — 7 Red-Flag Rules
// ============================================================

export function validateItem(
  item: BulkItem,
  matchResult: ReturnType<typeof matchAgainstInventory>,
  existingMedicines: Medicine[],
  batchNames: Map<string, number> // For duplicate detection
): { flags: FlagType[]; flag_details: string[]; status: 'clean' | 'flagged' | 'failed' } {
  const flags: FlagType[] = [];
  const flag_details: string[] = [];

  // Rule 1: Price anomaly (±300% change from existing)
  if (item.price !== null && matchResult.match_type === 'update' && matchResult.matched_medicine_id) {
    const existing = existingMedicines.find(m => m.id === matchResult.matched_medicine_id);
    if (existing && existing.sale_price > 0) {
      const changePercent = Math.abs((item.price - existing.sale_price) / existing.sale_price * 100);
      if (changePercent >= PRICE_CHANGE_THRESHOLD) {
        flags.push('price_anomaly');
        flag_details.push(`Price change +${Math.round(changePercent)}% (Rs.${existing.sale_price} → Rs.${item.price}) — confirm karein`);
      }
    }
  }

  // Rule 2: Already-expired date
  if (item.expiry_date) {
    const parsed = parseDate(item.expiry_date);
    if (parsed.iso && !parsed.ambiguous) {
      const expiryDate = new Date(parsed.iso);
      const today = new Date();
      if (expiryDate < today) {
        flags.push('expired_date');
        flag_details.push(`Expiry date ${parsed.iso} is in the past — already expired`);
      }
    }
  }

  // Rule 3: Ambiguous date format
  if (item.expiry_date) {
    const parsed = parseDate(item.expiry_date);
    if (parsed.ambiguous) {
      flags.push('ambiguous_date');
      flag_details.push(parsed.reason || `Date "${item.expiry_date}" format is ambiguous`);
    }
  }

  // Rule 4: Stock anomaly
  if (item.stock_quantity !== null) {
    if (item.stock_quantity < 0) {
      flags.push('stock_anomaly');
      flag_details.push(`Negative stock quantity: ${item.stock_quantity}`);
    } else if (item.stock_quantity > STOCK_MAX_THRESHOLD) {
      flags.push('stock_anomaly');
      flag_details.push(`Unrealistically large stock: ${item.stock_quantity} units (threshold: ${STOCK_MAX_THRESHOLD})`);
    }
  }

  // Rule 5: Duplicate in batch
  const normalizedName = normalize(item.medicine_name);
  if (normalizedName) {
    const count = batchNames.get(normalizedName) || 0;
    if (count > 0) {
      flags.push('duplicate_in_batch');
      flag_details.push(`Duplicate entry detected in this batch (${count + 1} occurrences of "${item.medicine_name}")`);
    }
    batchNames.set(normalizedName, count + 1);
  }

  // Rule 6: Low-confidence extraction (from parser flags)
  if (item.confidence_flags.length > 0) {
    flags.push('low_confidence');
    flag_details.push(...item.confidence_flags);
  }

  // Rule 7: Missing required fields
  if (item.price === null || item.stock_quantity === null || !item.expiry_date || !item.medicine_name) {
    flags.push('missing_field');
    if (!item.medicine_name) flag_details.push('Missing medicine name');
    if (item.price === null) flag_details.push('Missing price');
    if (item.stock_quantity === null) flag_details.push('Missing stock quantity');
    if (!item.expiry_date) flag_details.push('Missing expiry date');
  }

  // Determine status
  let status: 'clean' | 'flagged' | 'failed' = 'clean';
  if (flags.includes('missing_field') && !item.medicine_name) {
    status = 'failed'; // Can't process without a name
  } else if (flags.length > 0) {
    status = 'flagged';
  }

  return { flags, flag_details, status };
}

// ============================================================
// MAIN PROCESSING FUNCTION — ASYNC, CHUNKED, NON-BLOCKING
// ============================================================

const CHUNK_SIZE = 25; // Process 25 rows per chunk, then yield to UI
const PROCESSING_TIMEOUT_MS = 120000; // 2 minute timeout

/**
 * Process bulk items in chunks, yielding to the main thread between chunks.
 * This prevents UI freeze when processing 300-500 rows against 23,586 medicines.
 *
 * @param onProgress - Called after each chunk with (processed, total)
 * @returns ProcessingSummary
 */
export async function processBulkItems(
  items: BulkItem[],
  existingMedicines: Medicine[],
  mode: ProcessingMode,
  onProgress?: (processed: number, total: number) => void
): Promise<ProcessingSummary> {
  const batchNames = new Map<string, number>();
  const processed: ProcessedItem[] = [];
  const startTime = Date.now();

  // Pre-build a search index from medicine names for faster matching
  // This avoids re-normalizing 23,586 names on every single row
  const medicineIndex = existingMedicines.map(m => ({
    item: m,
    normalizedName: normalize(m.name),
    normalizedGeneric: normalize(m.generic_name || ''),
    normalizedBrand: normalize(m.brand || ''),
  }));

  for (let i = 0; i < items.length; i++) {
    // Check timeout
    if (Date.now() - startTime > PROCESSING_TIMEOUT_MS) {
      // Timeout — mark remaining items as failed
      for (let j = i; j < items.length; j++) {
        processed.push({
          ...items[j],
          match_type: 'new' as MatchType,
          match_confidence: 0,
          flags: ['low_confidence' as FlagType],
          flag_details: ['Processing timeout — item not processed'],
          status: 'failed' as const,
        });
      }
      onProgress?.(items.length, items.length);
      break;
    }

    const item = items[i];

    // Optimized matching using pre-built index
    const matchResult = matchAgainstInventoryFast(item, medicineIndex);
    const validation = validateItem(item, matchResult, existingMedicines, batchNames);

    processed.push({
      ...item,
      match_type: matchResult.match_type,
      matched_medicine_id: matchResult.matched_medicine_id,
      matched_medicine_name: matchResult.matched_medicine_name,
      match_confidence: matchResult.match_confidence,
      flags: validation.flags,
      flag_details: validation.flag_details,
      status: validation.status,
    });

    // Yield to UI thread after each chunk
    if ((i + 1) % CHUNK_SIZE === 0 || i === items.length - 1) {
      onProgress?.(i + 1, items.length);
      // Yield to main thread — allows UI to repaint, user to interact
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }

  const clean_count = processed.filter(p => p.status === 'clean').length;
  const flagged_count = processed.filter(p => p.status === 'flagged').length;
  const failed_count = processed.filter(p => p.status === 'failed').length;

  return {
    total_rows: processed.length,
    clean_count,
    flagged_count,
    failed_count,
    new_items: processed.filter(p => p.match_type === 'new').length,
    update_items: processed.filter(p => p.match_type === 'update').length,
    ambiguous_items: processed.filter(p => p.match_type === 'ambiguous').length,
    items: processed,
  };
}

/**
 * Extract strength/dosage from a medicine name (e.g., "500mg", "250mg/5ml", "1g", "10mcg")
 */
function extractStrength(name: string): string {
  const match = name.match(/(\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|ug|iu|%|mg\/ml|mg\/5ml|mg\/kg))/i);
  return match ? match[1].toLowerCase().replace(/\s+/g, '') : '';
}

/**
 * Extract formulation suffix from a medicine name (e.g., "Forte", "Extra", "DS", "SR", "Plus")
 */
function extractSuffix(name: string): string {
  const suffixes = ['forte', 'extra', 'ds', 'sr', 'plus', 'rapid', 'strong', 'mild', 'junior', 'pediatric', 'infant'];
  const words = name.toLowerCase().split(/\s+/);
  const found = words.filter(w => suffixes.includes(w));
  return found.join(' ');
}

/**
 * Check if two medicine names have different strengths or suffixes.
 * If they do, they should NOT be considered duplicates — even if base name is same.
 */
function hasDifferentStrengthOrSuffix(name1: string, name2: string): boolean {
  const s1 = extractStrength(name1);
  const s2 = extractStrength(name2);
  if (s1 && s2 && s1 !== s2) return true; // Both have strength, different values

  const suf1 = extractSuffix(name1);
  const suf2 = extractSuffix(name2);
  if (suf1 !== suf2) return true; // Different suffix (one has "Forte", other doesn't)

  return false;
}

/**
 * Fast matching using pre-built normalized index.
 * Uses 2-tier system:
 * - 95%+ similarity (near-exact, only spacing/case diff) = True match (update)
 * - 70-94% similarity = Ambiguous (needs review)
 * - <70% = New entry
 *
 * CRITICAL: Strength (500mg vs 250mg) and suffix (Forte, Extra, DS, SR) differences
 * are heavily weighted — different strength/suffix = NOT a match, goes to ambiguous at best.
 */
function matchAgainstInventoryFast(
  item: BulkItem,
  index: Array<{ item: Medicine; normalizedName: string; normalizedGeneric: string; normalizedBrand: string }>
): { match_type: MatchType; matched_medicine_id?: string; matched_medicine_name?: string; match_confidence: number } {
  if (!item.medicine_name) {
    return { match_type: 'new', match_confidence: 0 };
  }

  const queryNorm = normalize(item.medicine_name);
  let bestScore = Infinity;
  let bestItem: Medicine | null = null;
  let bestHasStrengthDiff = false;

  for (const entry of index) {
    let score = Infinity;
    let hasStrengthDiff = false;

    // Exact match (fastest check) — score 0 = 100% confidence
    if (entry.normalizedName === queryNorm) {
      score = 0;
    }
    // NEAR-exact match: only case/spacing differences
    // Check if the only difference is extra whitespace or case
    else if (entry.normalizedName.replace(/\s+/g, '') === queryNorm.replace(/\s+/g, '')) {
      score = 0; // Effectively exact
    }
    // Check for strength/suffix difference BEFORE doing loose matching
    else {
      hasStrengthDiff = hasDifferentStrengthOrSuffix(queryNorm, entry.normalizedName);

      if (!hasStrengthDiff) {
        // Only do loose matching if strength/suffix are same (or both absent)
        // Starts with — but only if the difference is very small (1-2 extra chars)
        if (entry.normalizedName.startsWith(queryNorm) && entry.normalizedName.length - queryNorm.length <= 3) {
          score = 1;
        }
        // Contains — but only if lengths are very close
        else if (entry.normalizedName.includes(queryNorm) && Math.abs(entry.normalizedName.length - queryNorm.length) <= 3) {
          score = 2;
        }
        // Generic name exact match
        else if (entry.normalizedGeneric && entry.normalizedGeneric === queryNorm) {
          score = 3;
        }
        // Levenshtein — TIGHTER threshold (was 30% of length, now 15%)
        else {
          const nameLen = entry.normalizedName.length;
          const queryLen = queryNorm.length;
          if (Math.abs(nameLen - queryLen) <= Math.max(queryLen, nameLen) * 0.3) {
            const dist = levenshtein(queryNorm, entry.normalizedName);
            const threshold = Math.max(1, Math.ceil(queryLen * 0.15)); // 15% instead of 30%
            if (dist <= threshold) {
              score = 5 + dist;
            }
          }
        }
      } else {
        // Has strength/suffix difference — assign high score (low confidence)
        // Only allow as ambiguous match, never as update
        // Check if base name (without strength/suffix) is exact match
        const queryBase = queryNorm.replace(/\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|ug|iu|%|mg\/ml|mg\/5ml|mg\/kg)/gi, '').replace(/\b(forte|extra|ds|sr|plus|rapid|strong|mild|junior|pediatric|infant)\b/gi, '').trim();
        const entryBase = entry.normalizedName.replace(/\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|ug|iu|%|mg\/ml|mg\/5ml|mg\/kg)/gi, '').replace(/\b(forte|extra|ds|sr|plus|rapid|strong|mild|junior|pediatric|infant)\b/gi, '').trim();

        if (queryBase && entryBase && queryBase === entryBase) {
          // Same base name, different strength/suffix → ambiguous (NOT update)
          score = 8; // Score 8 = confidence 20% — will fall below ambiguous threshold
          // Actually, we want it in the ambiguous range (70-94%)
          // score 8 → 100 - 80 = 20% — too low
          // Let's use score 3 → 100 - 30 = 70% — just at ambiguous threshold
          score = 3;
        }
      }
    }

    if (score < bestScore) {
      bestScore = score;
      bestItem = entry.item;
      bestHasStrengthDiff = hasStrengthDiff;
    }
  }

  if (!bestItem || bestScore === Infinity) {
    return { match_type: 'new', match_confidence: 0 };
  }

  const confidence = Math.max(0, Math.min(100, Math.round(100 - bestScore * 10)));

  // If strength/suffix differs, NEVER classify as "update" — always "ambiguous" at best
  if (bestHasStrengthDiff) {
    return {
      match_type: 'ambiguous',
      matched_medicine_id: bestItem.id,
      matched_medicine_name: bestItem.name,
      match_confidence: Math.min(confidence, 75), // Cap at 75% for strength-different items
    };
  }

  // 95%+ confidence = update (true match)
  if (confidence >= 95) {
    return {
      match_type: 'update',
      matched_medicine_id: bestItem.id,
      matched_medicine_name: bestItem.name,
      match_confidence: confidence,
    };
  }

  // 70-94% = ambiguous (needs review)
  if (confidence >= 70) {
    return {
      match_type: 'ambiguous',
      matched_medicine_id: bestItem.id,
      matched_medicine_name: bestItem.name,
      match_confidence: confidence,
    };
  }

  return { match_type: 'new', match_confidence: confidence };
}

// ============================================================
// SAVE FUNCTION — Only saves clean items (or user-approved flagged items)
// ============================================================

export function saveProcessedItems(
  summary: ProcessingSummary,
  approvedItemIndices: Set<number>
): { saved: number; skipped: number } {
  // This function would call the store layer to save
  // For now, just return counts
  let saved = 0;
  let skipped = 0;

  for (let i = 0; i < summary.items.length; i++) {
    const item = summary.items[i];
    if (item.status === 'clean' || approvedItemIndices.has(i)) {
      saved++;
    } else {
      skipped++;
    }
  }

  return { saved, skipped };
}
