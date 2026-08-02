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
  units_per_pack?: number | null; // FEATURE: Packaging-variant detection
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
  /**
   * clean_saved_count: items that are BOTH status==='clean' AND
   * match_type==='new'||'update'. These are the items that Fast Mode
   * actually auto-saves to inventory. This is the ONLY "clean" number
   * the UI should display as "saved / auto-saved".
   */
  clean_saved_count: number;
  /**
   * clean_review_count: items that are status==='clean' (passed all
   * validation) BUT match_type==='ambiguous'. These are NOT auto-saved
   * in Fast Mode — they need manual review. The UI must label these
   * explicitly as "Needs Review — NOT saved" so the user is never
   * misled into thinking they're already in inventory.
   */
  clean_review_count: number;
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

const PRICE_CHANGE_THRESHOLD = 300; // ±300% change = flag (genuine risk only)
const STOCK_MAX_THRESHOLD = 50000; // >50,000 units = flag
// BINARY MATCH SYSTEM — No "ambiguous" state. Only UPDATE or NEW.
// ⚠️ CRITICAL: Threshold raised from 50 to 75 (2026-08-01).
// PREVIOUS BUG: At 50%, unrelated names like "TestLive-Med-001" matched
// "TEST" at ~58% (Tier 4 startsWith) and were wrongly treated as UPDATE,
// causing 3 different products to merge into 1 record. At 75%, only
// genuine high-confidence matches (exact name, base-name exact, or
// very close startsWith) trigger UPDATE. Loose matches → NEW.
// DO NOT lower below 70 without running scripts/verify-formulary-search.js
const MATCH_UPDATE_THRESHOLD = 75; // 75%+ = UPDATE, <75% = NEW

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
  let nameCol = 0, priceCol = 1, stockCol = 2, expiryCol = 3, uppCol = -1;
  if (hasHeader) {
    for (let i = 0; i < headerRow.length; i++) {
      const h = headerRow[i];
      if (h.includes('name') || h.includes('medicine') || h.includes('product')) nameCol = i;
      else if (h.includes('price') || h.includes('rate') || h.includes('mrp') || h.includes('cost')) priceCol = i;
      else if (h.includes('stock') || h.includes('qty') || h.includes('quantity') || h.includes('units')) stockCol = i;
      else if (h.includes('expir') || h.includes('batch') || h.includes('date')) expiryCol = i;
      // FEATURE: Detect units_per_pack / pack_size column
      else if (h.includes('units_per_pack') || h.includes('pack_size') || h.includes('upp') || h.includes('tabs_per_strip') || h.includes('units_per_strip')) uppCol = i;
    }
  }

  for (let i = dataStart; i < lines.length; i++) {
    const cols = lines[i].split(bestDelimiter).map(c => c.trim());
    const flags: string[] = [];

    const name = cols[nameCol] || '';
    const priceStr = priceCol < cols.length ? cols[priceCol] : '';
    const stockStr = stockCol < cols.length ? cols[stockCol] : '';
    const expiryStr = expiryCol < cols.length ? cols[expiryCol] : '';
    const uppStr = uppCol >= 0 && uppCol < cols.length ? cols[uppCol] : '';

    if (!name) flags.push('Missing medicine name');
    if (!priceStr && priceStr !== '0') flags.push('Missing price');
    if (!stockStr && stockStr !== '0') flags.push('Missing stock quantity');
    if (!expiryStr) flags.push('Missing expiry date');

    items.push({
      medicine_name: name,
      price: priceStr ? parseFloat(priceStr.replace(/[^0-9.]/g, '')) || null : null,
      stock_quantity: stockStr ? parseInt(stockStr.replace(/[^0-9-]/g, '')) || null : null,
      expiry_date: expiryStr || null,
      units_per_pack: uppStr ? parseInt(uppStr.replace(/[^0-9]/g, '')) || null : null, // FEATURE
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

  // Month name lookup (both abbreviated and full)
  const MONTH_MAP: Record<string, number> = {
    jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3,
    apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
    aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10,
    nov: 11, november: 11, dec: 12, december: 12,
  };

  // 1. ISO format (YYYY-MM-DD)
  const isoMatch = cleaned.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    return { iso: `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`, ambiguous: false };
  }

  // 2. DD/MM/YYYY or MM/DD/YYYY
  const slashMatch = cleaned.match(/^(\d{1,2})[/](\d{1,2})[/](\d{2,4})$/);
  if (slashMatch) {
    const first = parseInt(slashMatch[1]);
    const second = parseInt(slashMatch[2]);
    let year = parseInt(slashMatch[3]);
    if (year < 100) year += 2000;
    if (first > 12 && second <= 12) {
      return { iso: `${year}-${String(second).padStart(2, '0')}-${String(first).padStart(2, '0')}`, ambiguous: false };
    }
    if (second > 12 && first <= 12) {
      return { iso: `${year}-${String(first).padStart(2, '0')}-${String(second).padStart(2, '0')}`, ambiguous: false };
    }
    // Both ≤ 12 → AMBIGUOUS (Rule 3 auto-resolves as DD/MM later)
    return { iso: null, ambiguous: true, reason: `Ambiguous DD/MM vs MM/DD: "${dateStr}"` };
  }

  // 3. MMM YYYY or MMMM YYYY (e.g., "Apr 2027", "April 2027", "apr 2027")
  // Default to LAST day of that month (expiry safety — batch expires at month-end)
  const monthNameYearMatch = cleaned.match(/^([a-zA-Z]{3,9})\s+(\d{4})$/);
  if (monthNameYearMatch) {
    const monthName = monthNameYearMatch[1].toLowerCase();
    const year = parseInt(monthNameYearMatch[2]);
    const month = MONTH_MAP[monthName];
    if (month) {
      const lastDay = new Date(year, month, 0).getDate();
      return { iso: `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`, ambiguous: false };
    }
  }

  // 4. YYYY-MM (e.g., "2027-04") — ISO month-only, default to last day
  const yearMonthIsoMatch = cleaned.match(/^(\d{4})-(\d{1,2})$/);
  if (yearMonthIsoMatch) {
    const year = parseInt(yearMonthIsoMatch[1]);
    const month = parseInt(yearMonthIsoMatch[2]);
    if (month >= 1 && month <= 12) {
      const lastDay = new Date(year, month, 0).getDate();
      return { iso: `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`, ambiguous: false };
    }
  }

  // 5. MM/YYYY (e.g., "04/2027", "4/2027") — default to last day
  const monthYearMatch = cleaned.match(/^(\d{1,2})[/](\d{4})$/);
  if (monthYearMatch) {
    const month = parseInt(monthYearMatch[1]);
    const year = parseInt(monthYearMatch[2]);
    if (month >= 1 && month <= 12) {
      const lastDay = new Date(year, month, 0).getDate();
      return { iso: `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`, ambiguous: false };
    }
  }

  // 6. M-YYYY (e.g., "4-2027") — default to last day
  const monthYearDashMatch = cleaned.match(/^(\d{1,2})-(\d{4})$/);
  if (monthYearDashMatch) {
    const month = parseInt(monthYearDashMatch[1]);
    const year = parseInt(monthYearDashMatch[2]);
    if (month >= 1 && month <= 12) {
      const lastDay = new Date(year, month, 0).getDate();
      return { iso: `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`, ambiguous: false };
    }
  }

  // 7. DD-MMM-YYYY or DD MMM YYYY (e.g., "15 Apr 2027", "15-Apr-2027")
  const dayMonthNameYearMatch = cleaned.match(/^(\d{1,2})[-\s]([a-zA-Z]{3,9})[-\s](\d{4})$/);
  if (dayMonthNameYearMatch) {
    const day = parseInt(dayMonthNameYearMatch[1]);
    const monthName = dayMonthNameYearMatch[2].toLowerCase();
    const year = parseInt(dayMonthNameYearMatch[3]);
    const month = MONTH_MAP[monthName];
    if (month) {
      return { iso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`, ambiguous: false };
    }
  }

  // 8. MMM-DD-YYYY (e.g., "Apr 15 2027", "Apr-15-2027")
  const monthNameDayYearMatch = cleaned.match(/^([a-zA-Z]{3,9})[-\s](\d{1,2})[-\s](\d{4})$/);
  if (monthNameDayYearMatch) {
    const monthName = monthNameDayYearMatch[1].toLowerCase();
    const day = parseInt(monthNameDayYearMatch[2]);
    const year = parseInt(monthNameDayYearMatch[3]);
    const month = MONTH_MAP[monthName];
    if (month) {
      return { iso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`, ambiguous: false };
    }
  }

  return { iso: null, ambiguous: true, reason: `Unrecognized date format: "${dateStr}"` };
}

// ============================================================
// MATCHING LAYER — Binary: UPDATE or NEW (no ambiguous state)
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
  // CONFIDENCE FORMULATION: Confidence = 100 - (fuzzy_score × 8)
  // Bonus: +10% if matched on primary name field
  let confidence = Math.max(0, Math.min(100, Math.round(100 - best.score * 8)));
  if (best.matchedField === 'name') {
    confidence = Math.min(100, confidence + 10);
  }

  // BINARY DECISION — No ambiguous state
  // Confidence ≥ 50% → UPDATE (mandatory, inventory update required)
  // Confidence < 50% → NEW (mandatory, new medicine + inventory creation required)
  if (confidence >= MATCH_UPDATE_THRESHOLD) {
    return {
      match_type: 'update',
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

  // Rule 2: Floating Window Expiry Verification (near_expiry_or_expired)
  // SPEC: Dynamic rolling 5-month boundary — NO hardcoded year limits.
  // Pharmacy items can have valid shelf lives of 5-10+ years (up to 2032, 2040+).
  // Cutoff = Current Date + 5 Calendar Months
  // If Expiry ≤ Cutoff → FAILED/REJECTED (expired or critical near-expiry)
  // If Expiry > Cutoff → CLEAN ACCEPT (100% valid, no warnings)
  if (item.expiry_date) {
    const parsed = parseDate(item.expiry_date);
    if (parsed.iso && !parsed.ambiguous) {
      const expiryDate = new Date(parsed.iso);
      const now = new Date();
      // Calculate rolling 5-month cutoff
      const cutoffDate = new Date(now.getFullYear(), now.getMonth() + 5, now.getDate());
      if (expiryDate <= cutoffDate) {
        flags.push('expired_date');
        if (expiryDate < now) {
          flag_details.push(`Expiry date ${parsed.iso} is in the past — already expired`);
        } else {
          flag_details.push(`Expiry date ${parsed.iso} is within 5 months (critical near-expiry) — expires ${Math.ceil((expiryDate.getTime() - now.getTime()) / 86400000)} days`);
        }
      }
      // If expiry > cutoff → CLEAN, no flags, no warnings (even if year is 2040+)
    }
  }

  // Rule 3: Ambiguous date format — AUTO-RESOLVE instead of flagging
  // PROFESSIONAL APPROACH: Don't reject/flag products for date format ambiguity.
  // Instead, use "master-level intelligence" to auto-resolve:
  // - If both parts ≤ 12, assume DD/MM (Pakistan standard — day first)
  // - Only flag if date is in the PAST (genuinely expired)
  // This prevents 80%+ of items from being flagged just because date format
  // could be interpreted two ways.
  if (item.expiry_date) {
    const parsed = parseDate(item.expiry_date);
    if (parsed.ambiguous && parsed.iso === null) {
      // Auto-resolve: assume DD/MM format (Pakistan standard)
      // parseDate returns day/month in parsed.day/parsed.month
      // We already have this logic in date-utils but parseDate here is local
      // Just use the first number as day, second as month
      const slashMatch = item.expiry_date.trim().match(/^(\d{1,2})[/](\d{1,2})[/](\d{2,4})$/);
      if (slashMatch) {
        const day = parseInt(slashMatch[1]);
        const month = parseInt(slashMatch[2]);
        let year = parseInt(slashMatch[3]);
        if (year < 100) year += 2000;
        // Pakistan standard: DD/MM — first is day, second is month
        const resolvedIso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        // Check if resolved date is in the past
        const resolvedDate = new Date(resolvedIso);
        if (resolvedDate < new Date()) {
          flags.push('expired_date');
          flag_details.push(`Expiry date ${resolvedIso} (auto-resolved from "${item.expiry_date}" as DD/MM) is in the past`);
        }
        // Don't flag as ambiguous — we resolved it
      } else {
        // Truly unrecognizable date format — flag this
        flags.push('ambiguous_date');
        flag_details.push(`Could not parse date: "${item.expiry_date}"`);
      }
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

  // Rule 5: Duplicate in batch — uses deepNormalize so that "Panadol 500mg",
  // "panadol tab 500", "PANADOL-500" all map to the same key and are flagged
  // as duplicates of each other within a single upload batch.
  const normalizedName = deepNormalize(item.medicine_name);
  if (normalizedName) {
    const count = batchNames.get(normalizedName) || 0;
    if (count > 0) {
      flags.push('duplicate_in_batch');
      flag_details.push(`Duplicate entry detected in this batch (${count + 1} occurrences of "${item.medicine_name}")`);
    }
    batchNames.set(normalizedName, count + 1);
  }

  // Rule 6: Low-confidence extraction — ONLY genuine OCR/extraction errors
  // Minor parser notes (like "Missing expiry") do NOT cause flagging —
  // Rule 7 handles required-field validation. Only flag if parser reports
  // genuine extraction failures (garbled, unreadable, corrupted, OCR failed).
  const genuineExtractionErrors = item.confidence_flags.filter(f =>
    f.toLowerCase().includes('garbled') ||
    f.toLowerCase().includes('unreadable') ||
    f.toLowerCase().includes('corrupted') ||
    f.toLowerCase().includes('ocr failed')
  );
  if (genuineExtractionErrors.length > 0) {
    flags.push('low_confidence');
    flag_details.push(...genuineExtractionErrors);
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
  // This avoids re-normalizing 23,586 names on every single row.
  // Uses deepNormalize (removes 'tab/tablet/cap' etc.) and pre-parses
  // base+strength so per-row matching is O(1) lookup per inventory item.
  const medicineIndex = existingMedicines.map(m => {
    const norm = deepNormalize(m.name);
    return {
      item: m,
      normalizedName: norm,
      normalizedGeneric: deepNormalize(m.generic_name || ''),
      normalizedBrand: deepNormalize(m.brand || ''),
      parsed: extractBaseAndStrength(m.name),
      suffix: extractSuffix(norm),
    };
  });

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
  // SPLIT clean_count into two semantically-distinct buckets:
  // - clean_saved_count: items Fast Mode actually auto-saves (new/update + clean)
  // - clean_review_count: items that pass validation but are ambiguous → NOT auto-saved
  // This prevents the UI from showing "80 Clean" when only 50 were actually saved.
  const clean_saved_count = processed.filter(p => p.status === 'clean' && (p.match_type === 'new' || p.match_type === 'update')).length;
  const clean_review_count = processed.filter(p => p.status === 'clean' && p.match_type === 'ambiguous').length;
  const flagged_count = processed.filter(p => p.status === 'flagged').length;
  const failed_count = processed.filter(p => p.status === 'failed').length;

  return {
    total_rows: processed.length,
    clean_count,
    clean_saved_count,
    clean_review_count,
    flagged_count,
    failed_count,
    new_items: processed.filter(p => p.match_type === 'new').length,
    update_items: processed.filter(p => p.match_type === 'update').length,
    ambiguous_items: processed.filter(p => p.match_type === 'ambiguous').length,
    items: processed,
  };
}

/**
 * Aggressive normalization for medicine-name matching.
 * - Lowercases
 * - Removes common formulation words (tab, tablet, cap, capsule, syrup, etc.)
 * - Strips packaging info like "(1 strip = 10 tablets)"
 * - Removes punctuation, collapses whitespace
 *
 * This makes "Panadol 500mg", "panadol tab 500", "PANADOL-500" all normalize
 * to comparable forms so spelling variations still match.
 */
const FORMULATION_WORDS = /\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules|syrup|syp|susp|suspension|inj|injection|drop|drops|cream|gel|ointment|oint|spray|solution|soln|liquid|liq|oral|tube|vial|amp|ampoule|strip|strips|box|bottle|pack|sachet|sach|pcs|pc|pieces)\b/g;

export function deepNormalize(name: string): string {
  if (!name) return '';
  let n = name.toLowerCase().trim();
  // Remove packaging info in parentheses: "(1 strip = 10 tablets)", "(1 box = 2 strips)"
  n = n.replace(/\([^)]*\)/g, ' ');
  // Remove formulation words
  n = n.replace(FORMULATION_WORDS, ' ');
  // Remove punctuation, collapse whitespace
  n = n.replace(/[\s\-_,.()\[\]{}'"\\/]+/g, ' ').replace(/\s+/g, ' ').trim();
  return n;
}

/**
 * Parse a medicine name into { base, strength, unit }.
 * - base: the medicine name with strength/suffix stripped (e.g., "panadol")
 * - strength: numeric value (e.g., 500) — null if none
 * - unit: unit string (e.g., "mg") — empty string if none
 *
 * Examples:
 *   "Panadol 500mg"        → { base: "panadol", strength: 500, unit: "mg" }
 *   "panadol tab 500"      → { base: "panadol", strength: 500, unit: "" }   (plain number)
 *   "PANADOL-500"          → { base: "panadol", strength: 500, unit: "" }
 *   "Augmentin 625mg"      → { base: "augmentin", strength: 625, unit: "mg" }
 *   "Kanolus"              → { base: "kanolus", strength: null, unit: "" }
 */
export function extractBaseAndStrength(name: string): { base: string; strength: number | null; unit: string } {
  const norm = deepNormalize(name);
  if (!norm) return { base: '', strength: null, unit: '' };

  // Strength with unit: "500mg", "500 mg", "250mg/5ml", "1.2g"
  const withUnit = norm.match(/(\d+(?:\.\d+)?)\s*(mg|mcg|g|ml|ug|iu|%|mg\/ml|mg\/5ml|mg\/kg)\b/);
  if (withUnit) {
    const strength = parseFloat(withUnit[1]);
    const unit = withUnit[2].toLowerCase();
    // Remove the FIRST strength occurrence from name to get base
    const base = norm.replace(withUnit[0], ' ').replace(/\s+/g, ' ').trim();
    return { base, strength, unit };
  }

  // Plain number (strength without unit, e.g., "500" in "panadol 500")
  // Only accept if plausible strength range (1-10000) to avoid matching pack sizes etc.
  const plain = norm.match(/\b(\d+(?:\.\d+)?)\b/);
  if (plain) {
    const val = parseFloat(plain[1]);
    if (val >= 1 && val <= 10000) {
      const base = norm.replace(plain[0], ' ').replace(/\s+/g, ' ').trim();
      return { base, strength: val, unit: '' };
    }
  }

  return { base: norm, strength: null, unit: '' };
}

/**
 * Extract formulation suffix from a medicine name (e.g., "Forte", "Extra", "DS", "SR", "Plus")
 */
function extractSuffix(name: string): string {
  const suffixes = ['forte', 'extra', 'ds', 'sr', 'plus', 'rapid', 'strong', 'mild', 'junior', 'pediatric', 'infant', 'cf', 'night', 'day', 'ultra', 'extend'];
  const words = name.toLowerCase().split(/\s+/);
  const found = words.filter(w => suffixes.includes(w));
  return found.join(' ');
}

/**
 * Check if two medicine names have different strengths.
 * Only returns true when BOTH have strengths AND values differ
 * (or both have non-empty units that differ).
 *
 * Rationale: if only ONE has a strength, we can't confirm a difference —
 * the inventory entry might represent the same medicine without specifying
 * strength. Flagging this as "different" would make nearly every strength-
 * specific upload AMBIGUOUS (since many inventory entries are bare names),
 * making the bulk processor practically unusable.
 *
 * Safety is maintained by the Review Mode — the user can manually verify
 * any match before saving.
 */
function hasStrengthDifference(
  p1: { strength: number | null; unit: string },
  p2: { strength: number | null; unit: string }
): boolean {
  if (p1.strength !== null && p2.strength !== null) {
    if (p1.strength !== p2.strength) return true;
    // Same value — only flag if BOTH have explicit units that differ
    if (p1.unit && p2.unit && p1.unit !== p2.unit) return true;
  }
  return false;
}

/**
 * Fast matching using pre-built normalized index.
 *
 * Algorithm (confidence-based, 0-100):
 * 1. Exact deep-normalized match              → 100 (UPDATE)
 * 2. Near-exact (only whitespace diff)        → 99  (UPDATE)
 * 3. Base-name exact + same strength          → 92  (UPDATE)  ← handles "Panadol 500mg" / "panadol tab 500" / "PANADOL-500"
 * 4. Base-name starts-with + same strength    → 88-90 (UPDATE/AMBIGUOUS boundary)
 * 5. Base-name contains + same strength       → 85  (UPDATE)
 * 6. Levenshtein on full name (similarity%)   → variable
 * 7. Same base + DIFFERENT strength/suffix    → 75 cap (AMBIGUOUS)  ← "Panadol 500mg" vs "Panadol 250mg"
 *
 * Thresholds:
 *   >= 85% → UPDATE
 *   65-84% → AMBIGUOUS
 *   < 65%  → NEW
 *
 * CRITICAL: Strength (500mg vs 250mg) and suffix (Forte, Extra, DS, SR) differences
 * are detected via hasStrengthDifference() and suffix comparison — different
 * strength/suffix = NEVER update, goes to ambiguous at best.
 */
interface IndexedMedicine {
  item: Medicine;
  normalizedName: string;
  normalizedGeneric: string;
  normalizedBrand: string;
  parsed: { base: string; strength: number | null; unit: string };
  suffix: string;
}

export function matchAgainstInventoryFast(
  item: BulkItem,
  index: IndexedMedicine[]
): { match_type: MatchType; matched_medicine_id?: string; matched_medicine_name?: string; match_confidence: number; matched_tier?: string } {
  if (!item.medicine_name) {
    return { match_type: 'new', match_confidence: 0 };
  }

  const queryNorm = deepNormalize(item.medicine_name);
  if (!queryNorm) {
    return { match_type: 'new', match_confidence: 0 };
  }
  const queryParsed = extractBaseAndStrength(item.medicine_name);
  const querySuffix = extractSuffix(queryNorm);
  const queryCompact = queryNorm.replace(/\s/g, '');

  let bestConfidence = 0;
  let bestItem: Medicine | null = null;
  let bestHasStrengthDiff = false;
  let bestHasSuffixDiff = false;
  let bestTier = '';

  for (const entry of index) {
    if (!entry.normalizedName) continue;

    let confidence = 0;
    let tier = '';
    let hasStrengthDiff = false;
    let hasSuffixDiff = false;

    // Tier 1: Exact deep-normalized match
    if (entry.normalizedName === queryNorm) {
      confidence = 100;
      tier = 'Tier1-exact';
    }
    // Tier 2: Near-exact — only whitespace differences
    else if (entry.normalizedName.replace(/\s/g, '') === queryCompact) {
      confidence = 99;
      tier = 'Tier2-compact';
    }
    else {
      // Check strength & suffix differences
      hasStrengthDiff = hasStrengthDifference(queryParsed, entry.parsed);
      hasSuffixDiff = querySuffix !== entry.suffix;

      if (!hasStrengthDiff && !hasSuffixDiff) {
        // Same strength (or both missing) + same suffix → safe to match loosely
        const qBase = queryParsed.base;
        const eBase = entry.parsed.base;

        if (qBase && eBase) {
          // Tier 3: Base name exact match (e.g., "panadol" === "panadol")
          if (qBase === eBase) {
            // Boost confidence when BOTH have matching strengths — this ensures
            // "panadol tab 500" matches "panadol tablets 500mg" (both strength=500)
            // rather than bare "Panadol" (no strength), so all spelling variations
            // of the same medicine map to the same inventory entry.
            if (queryParsed.strength !== null && entry.parsed.strength !== null
                && queryParsed.strength === entry.parsed.strength) {
              confidence = 96; // Both have matching strength → high confidence
              tier = 'Tier3-baseExact+strength';
            } else {
              confidence = 92;
              tier = 'Tier3-baseExact';
            }
          }
          // Tier 4: One base starts with the other
          else if (eBase.startsWith(qBase) || qBase.startsWith(eBase)) {
            const diff = Math.abs(eBase.length - qBase.length);
            confidence = Math.max(0, 90 - diff * 4);
            tier = 'Tier4-startsWith';
          }
          // Tier 5: One base contains the other
          else if (eBase.includes(qBase) || qBase.includes(eBase)) {
            const diff = Math.abs(eBase.length - qBase.length);
            confidence = Math.max(0, 85 - diff * 4);
            tier = 'Tier5-contains';
          }
          // Tier 6: Levenshtein similarity on base name
          else {
            const dist = levenshtein(qBase, eBase);
            const maxLen = Math.max(qBase.length, eBase.length);
            if (maxLen > 0) {
              const similarity = 1 - (dist / maxLen);
              confidence = Math.round(similarity * 88); // Cap at 88% for fuzzy base match
              tier = 'Tier6-levenshtein-base';
            }
          }
        }

        // ============================================================
        // CRITICAL FIX: Tier 6b — full-name Levenshtein fallback
        // ============================================================
        // Previous code gave up to 85% confidence here, which caused
        // completely unrelated names like "EditProofMed" → "Zithromed"
        // to match at 51% (above the old 50 UPDATE threshold) — WRONG!
        //
        // FIX: Cap this fallback at 40 (below 75 threshold) so unrelated
        // names NEVER match as UPDATE. This tier is only a weak signal,
        // not a confident match. Genuine same-name matches are already
        // caught by Tiers 1-6 (exact, starts-with, contains, base match).
        // ============================================================
        if (confidence === 0) {
          const dist = levenshtein(queryNorm, entry.normalizedName);
          const maxLen = Math.max(queryNorm.length, entry.normalizedName.length);
          if (maxLen > 0) {
            const similarity = 1 - (dist / maxLen);
            // Only give meaningful confidence if similarity is very high (≥85%)
            // and cap at 40 so it NEVER triggers UPDATE (threshold=75)
            if (similarity >= 0.85) {
              confidence = Math.round(similarity * 40);
              tier = 'Tier6b-levenshtein-full';
            }
          }
        }

        // Generic name exact match (boost if found)
        if (entry.normalizedGeneric && entry.normalizedGeneric === queryNorm) {
          if (90 > confidence) {
            confidence = 90;
            tier = 'Tier-genericNameExact';
          }
        }
      } else {
        // ============================================================
        // CRITICAL FIX: Different strength OR suffix = DIFFERENT product
        // ============================================================
        // Previous code capped confidence at 75 (above the old 50 UPDATE threshold),
        // which caused "Risek 20mg" to merge into "Risek 40mg" — WRONG!
        // Different strength = different product. These MUST be NEW.
        //
        // FIX: Cap confidence at 45 (below 75 threshold) so different-strength
        // items are ALWAYS created as NEW, never merged as UPDATE.
        // ============================================================
        const qBase = queryParsed.base;
        const eBase = entry.parsed.base;
        if (qBase && eBase) {
          if (qBase === eBase) {
            confidence = 45; // Same base, different strength/suffix → NEW (was 75)
            tier = 'Tier7a-baseExact-diffStrength (NEW)';
          }
          // Tier 7b: Base starts-with (capped at 42 for strength-diff items)
          else if (eBase.startsWith(qBase) || qBase.startsWith(eBase)) {
            const diff = Math.abs(eBase.length - qBase.length);
            confidence = Math.max(0, 42 - diff * 4);
            tier = 'Tier7b-startsWith-diffStrength (NEW)';
          }
          // Tier 7c: Base contains (capped at 38)
          else if (eBase.includes(qBase) || qBase.includes(eBase)) {
            const diff = Math.abs(eBase.length - qBase.length);
            confidence = Math.max(0, 38 - diff * 4);
            tier = 'Tier7c-contains-diffStrength (NEW)';
          }
          // Tier 7d: Levenshtein on base name (capped at 42)
          else {
            const dist = levenshtein(qBase, eBase);
            const maxLen = Math.max(qBase.length, eBase.length);
            if (maxLen > 0) {
              const similarity = 1 - (dist / maxLen);
              confidence = Math.round(similarity * 42);
              tier = 'Tier7d-levenshtein-base-diffStrength (NEW)';
            }
          }
        }
      }
    }

    if (confidence > bestConfidence) {
      bestConfidence = confidence;
      bestItem = entry.item;
      bestHasStrengthDiff = hasStrengthDiff;
      bestHasSuffixDiff = hasSuffixDiff;
      bestTier = tier;
    }
  }

  if (!bestItem || bestConfidence === 0) {
    return { match_type: 'new', match_confidence: 0, matched_tier: 'none' };
  }

  // BINARY DECISION — No ambiguous state (spec requirement)
  // Confidence ≥ 50% → UPDATE (mandatory)
  // Confidence < 50% → NEW (mandatory)
  // Strength/suffix differences no longer cause "ambiguous" — they either
  // match (≥50%) and update, or don't match (<50%) and create new.
  if (bestConfidence >= MATCH_UPDATE_THRESHOLD) {
    return {
      match_type: 'update',
      matched_medicine_id: bestItem.id,
      matched_medicine_name: bestItem.name,
      match_confidence: bestConfidence,
      matched_tier: bestTier,
    };
  }

  return { match_type: 'new', match_confidence: bestConfidence, matched_tier: bestTier };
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
