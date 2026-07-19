'use client';

/**
 * ============================================================
 * MODULE 3: Multi-Layer Substitute Matching Engine
 * ============================================================
 *
 * ASAL CONCEPT: Jab customer ek medicine maangta hai jo STOCK-OUT hai,
 * seller ko FAURAN pata chalna chahiye: "Isi generic-salt ki DOOSRI
 * available-brands kaunsi hain, aur inmein se sabse ZYADA PROFITABLE
 * kaunsi hai?"
 *
 * REAL-DUNIYA KA MASLA: 23,000+ medicines ka data INCONSISTENT hai:
 * - generic_name field khali ho sakta hai
 * - Same-generic ko alag-alag tarike se likha ja sakta hai
 * - Strength alag-format mein ho sakti hai ("500mg" vs "500 MG" vs "500")
 *
 * SOLUTION: 5-layer fallback system — har layer pehle wale se behtar
 * match dhoondne ki koshish karta hai. Agar ek layer fail ho, next
 * layer try hota hai. Khali-list KABHI nahi milni chahiye.
 * ============================================================
 */

import type { Medicine } from './types';
import { normalize, levenshtein } from './fuzzy-search';

export interface SubstituteResult {
  medicine: Medicine;
  stock: number;
  batch_cost: number;
  margin_pct: number;
  margin_abs: number;
  match_layer: 1 | 2 | 3 | 4 | 5;
  match_confidence: number; // 0.0 - 1.0
  match_reason: string;
  is_top_recommendation: boolean;
  is_pinned: boolean;
}

/**
 * Normalize a generic name or strength for comparison.
 * - Lowercase
 * - Remove "tab", "tablet", "cap", "capsule", "syr", "syrup", "inj", "injection"
 * - Remove "mg", "MG", "mcg", "ml", "IU" (for strength)
 * - Remove extra spaces, punctuation
 * - Sort tokens (word-order independent)
 */
function normalizeGeneric(s: string): string {
  if (!s) return '';
  let v = s.toLowerCase().trim();
  // Remove common dosage form abbreviations
  v = v.replace(/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules|syr|syrup|inj|injection|drop|drops|cream|oint|ointment|gel|spray|suppo|suppository)\b/g, '');
  // Remove punctuation
  v = v.replace(/[^\w\s]/g, ' ');
  // Collapse spaces
  v = v.replace(/\s+/g, ' ').trim();
  // Sort tokens for word-order independence
  return v.split(' ').sort().join(' ');
}

function normalizeStrength(s: string): string {
  if (!s) return '';
  let v = s.toLowerCase().trim();
  // Remove units (mg, mcg, ml, IU, etc.)
  v = v.replace(/\b(mg|mcg|ml|iu|gm|g|mg\/ml|mg\/5ml|%\w*)\b/g, '');
  // Remove punctuation
  v = v.replace(/[^\w\s]/g, ' ');
  v = v.replace(/\s+/g, ' ').trim();
  return v;
}

/**
 * Extract keywords from a medicine name for Layer 4 fallback.
 * e.g., "Panadol Extra 500mg (1 strip = 10 tablets)" → ["panadol", "extra"]
 */
function extractNameKeywords(name: string): string[] {
  if (!name) return [];
  let v = name.toLowerCase().trim();
  // Remove dosage forms, units, pack info
  v = v.replace(/\b(tab|tablet|capsule|syrup|injection|drop|cream|strip|box|bottle|pack)\b/g, '');
  v = v.replace(/\d+\s*(mg|mcg|ml|iu|gm|g)\b/g, '');
  v = v.replace(/\(.*?\)/g, ''); // Remove parenthetical info
  v = v.replace(/[^\w\s]/g, ' ');
  v = v.replace(/\s+/g, ' ').trim();
  const words = v.split(' ').filter(w => w.length >= 3); // Ignore short words
  return words;
}

/**
 * Check if two medicine names share keywords (Layer 4).
 * Requires at least 1 shared keyword that is ≥4 characters.
 * This prevents matching on short common words while allowing
 * single-brand-name matches (e.g., "Panadol" in both names).
 */
function sharesKeywords(name1: string, name2: string): boolean {
  const kw1 = new Set(extractNameKeywords(name1));
  const kw2 = extractNameKeywords(name2);
  if (kw1.size === 0 || kw2.length === 0) return false;
  let shared = 0;
  for (const k of kw2) {
    // Only count keywords that are ≥4 chars (avoids matching "mg", "tab", etc.)
    if (k.length >= 4 && kw1.has(k)) shared++;
  }
  return shared >= 1;
}

/**
 * ============================================================
 * MAIN: findSubstitutes — Multi-Layer Matching
 * ============================================================
 *
 * @param searchedMed  The medicine the customer asked for (out of stock)
 * @param allMeds      Full medicine catalog (from localStorage — 23K+ items)
 * @param inventory    Inventory batches (to find in-stock items + batch costs)
 * @param overrides    Admin overrides (pin_top, hide, weight_adjust)
 * @param salePrice    Optional: override sale price for margin calc
 * ============================================================
 */
export function findSubstitutes(
  searchedMed: Medicine,
  allMeds: Medicine[],
  inventory: Array<{
    medicine_id: string;
    quantity: number;
    purchase_price: number;
    sale_price?: number;
  }>,
  overrides: Array<{
    medicine_id: string;
    override_type: string;
    override_value?: string | null;
  }> = []
): SubstituteResult[] {
  const results: SubstituteResult[] = [];
  const seenIds = new Set<string>();
  const hiddenIds = new Set(
    overrides.filter(o => o.override_type === 'hide').map(o => o.medicine_id)
  );
  const pinnedIds = new Set(
    overrides.filter(o => o.override_type === 'pin_top').map(o => o.medicine_id)
  );
  const weightAdjustments = new Map(
    overrides
      .filter(o => o.override_type === 'weight_adjust')
      .map(o => [o.medicine_id, parseFloat(o.override_value || '1')])
  );

  // ============================================================
  // GENERIC_NAME INFERENCE
  // ============================================================
  // If the searched medicine has empty generic_name, try to infer it
  // ONLY from another medicine with the EXACT same name (case-insensitive).
  //
  // CRITICAL FIX: We DO NOT do fuzzy/prefix inference anymore.
  // Previous code tried to match by first-keyword, which caused a bug
  // where if only ONE medicine in the catalog had generic_name filled,
  // that generic was inferred for EVERY searched medicine — producing
  // the same substitute list every time regardless of what was searched.
  //
  // Now: if no exact name match, effectiveGeneric stays empty, and
  // Layers 1-3 are skipped. Layers 4-5 match by NAME/CATEGORY only.
  // If no genuine match is found, the empty-state is shown (correct).
  // ============================================================
  let effectiveGeneric = searchedMed.generic_name || '';
  let effectiveStrength = searchedMed.strength || '';

  if (!effectiveGeneric) {
    // Try EXACT name match only (case-insensitive)
    for (const m of allMeds) {
      if (m.generic_name && m.name?.toLowerCase() === searchedMed.name?.toLowerCase()) {
        effectiveGeneric = m.generic_name;
        if (!effectiveStrength) effectiveStrength = m.strength || '';
        break;
      }
    }
    // If no exact match, effectiveGeneric stays empty — Layers 1-3 skipped
  }

  // Build a map of in-stock medicines with their cheapest batch cost
  const inStockMap = new Map<string, { stock: number; batch_cost: number }>();
  for (const inv of inventory) {
    if (inv.quantity <= 0) continue;
    const existing = inStockMap.get(inv.medicine_id);
    if (!existing || inv.purchase_price < existing.batch_cost) {
      inStockMap.set(inv.medicine_id, {
        stock: (existing?.stock || 0) + inv.quantity,
        batch_cost: inv.purchase_price,
      });
    }
  }

  // Also consider medicines with total_stock > 0 even without inventory batches
  for (const med of allMeds) {
    if (med.total_stock > 0 && !inStockMap.has(med.id)) {
      inStockMap.set(med.id, {
        stock: med.total_stock,
        batch_cost: med.purchase_price || 0,
      });
    }
  }

  // The searched medicine's generic + strength (use inferred values if original is empty)
  const targetGeneric = normalizeGeneric(effectiveGeneric);
  const targetStrength = normalizeStrength(effectiveStrength);
  const targetNameKeywords = extractNameKeywords(searchedMed.name || '');
  const targetCategory = searchedMed.category || '';

  // ISSUE G FIX: Exclude the searched medicine itself AND any medicine with
  // the exact same name (case-insensitive). A medicine cannot be its own
  // substitute — even if there's another entry with the same name but
  // different manufacturer, it's not a genuine "substitute".
  const searchedNameLower = (searchedMed.name || '').toLowerCase().trim();
  const isSameMedicine = (med: Medicine): boolean => {
    if (med.id === searchedMed.id) return true;
    const medNameLower = (med.name || '').toLowerCase().trim();
    if (medNameLower === searchedNameLower && medNameLower.length > 0) return true;
    return false;
  };

  // ============================================================
  // LAYER 1: Exact Match (generic_name, optionally + strength)
  // Confidence: 1.0 (with strength) or 0.9 (generic-only)
  // ============================================================
  // If searched medicine has strength, require both generic+strength to match.
  // If searched medicine has NO strength, match on generic_name alone.
  // This handles catalog medicines where strength is often empty.
  // ============================================================
  if (targetGeneric) {
    for (const med of allMeds) {
      if (isSameMedicine(med)) continue;
      if (seenIds.has(med.id)) continue;
      if (hiddenIds.has(med.id)) continue;

      const medGeneric = normalizeGeneric(med.generic_name || '');
      if (medGeneric !== targetGeneric) continue;

      const medStrength = normalizeStrength(med.strength || '');
      const isExactMatch = targetStrength && medStrength && medStrength === targetStrength;
      const isGenericOnlyMatch = !targetStrength || !medStrength;

      if (isExactMatch || isGenericOnlyMatch) {
        const stockInfo = inStockMap.get(med.id);
        if (stockInfo && stockInfo.stock > 0) {
          const confidence = isExactMatch ? 1.0 : 0.9;
          const reason = isExactMatch
            ? `Exact match: ${med.generic_name} ${med.strength || ''}`
            : `Generic match: ${med.generic_name} (strength not specified)`;
          results.push(createResult(med, stockInfo, 1, confidence, reason));
          seenIds.add(med.id);
        }
      }
    }
  }

  // ============================================================
  // LAYER 2: Normalized Match (remove suffixes like "Tab", "mg" etc.)
  // Confidence: 0.9
  // ============================================================
  if (targetGeneric) {
    for (const med of allMeds) {
      if (isSameMedicine(med)) continue;
      if (seenIds.has(med.id)) continue;
      if (hiddenIds.has(med.id)) continue;

      const medGeneric = normalizeGeneric(med.generic_name || '');
      const medStrength = normalizeStrength(med.strength || '');

      // Compare normalized generic (tokens sorted, suffixes removed)
      if (medGeneric === targetGeneric) {
        // Strength doesn't need to be exact — just close
        const strengthDist = targetStrength && medStrength
          ? levenshtein(targetStrength, medStrength)
          : 0;
        if (strengthDist <= 2) {
          const stockInfo = inStockMap.get(med.id);
          if (stockInfo && stockInfo.stock > 0) {
            results.push(createResult(med, stockInfo, 2, 0.9, `Normalized match: ${med.generic_name} ${med.strength || ''}`));
            seenIds.add(med.id);
          }
        }
      }
    }
  }

  // ============================================================
  // LAYER 3: Fuzzy Match (Levenshtein distance ≤ 2 on generic_name)
  // Confidence: 0.75
  // ============================================================
  if (targetGeneric) {
    for (const med of allMeds) {
      if (isSameMedicine(med)) continue;
      if (seenIds.has(med.id)) continue;
      if (hiddenIds.has(med.id)) continue;

      const medGeneric = normalizeGeneric(med.generic_name || '');
      if (!medGeneric) continue;

      const dist = levenshtein(targetGeneric, medGeneric);
      // Allow up to 2 character differences (handles "Paracetamol" vs "Paracetimol")
      if (dist > 0 && dist <= 2) {
        const stockInfo = inStockMap.get(med.id);
        if (stockInfo && stockInfo.stock > 0) {
          results.push(createResult(med, stockInfo, 3, 0.75, `Fuzzy match (distance=${dist}): ${med.generic_name} ${med.strength || ''}`));
          seenIds.add(med.id);
        }
      }
    }
  }

  // ============================================================
  // LAYER 4: Name-Based Fallback (if generic_name is missing or no match)
  // Uses keywords from the medicine NAME to find similar products
  // Confidence: 0.5
  // ============================================================
  if (results.length < 5 && targetNameKeywords.length > 0) {
    for (const med of allMeds) {
      if (isSameMedicine(med)) continue;
      if (seenIds.has(med.id)) continue;
      if (hiddenIds.has(med.id)) continue;

      if (sharesKeywords(searchedMed.name, med.name)) {
        const stockInfo = inStockMap.get(med.id);
        if (stockInfo && stockInfo.stock > 0) {
          // PRICE-SANITY CHECK — reject items with bogus prices
          const medPrice = med.sale_price || 0;
          if (medPrice < 1) continue; // Reject < 1 PKR

          results.push(createResult(med, stockInfo, 4, 0.5, `Name-based match: shares keywords with "${searchedMed.name}"`));
          seenIds.add(med.id);
        }
      }
    }
  }

  // ============================================================
  // LAYER 5: Category-Based Fallback (last resort — same category)
  // Confidence: 0.25 — clearly labeled "not exact substitute"
  //
  // CRITICAL FIX: Skip Layer 5 if the category is "Other" (default for
  // most catalog medicines). "Other" is not a meaningful category —
  // matching on it would return random unrelated medicines.
  //
  // PRICE-SANITY CHECK: Reject items with anomalous prices.
  // ============================================================
  if (results.length < 3 && targetCategory && targetCategory.toLowerCase() !== 'other') {
    // Calculate category average price for sanity check
    const categoryPrices = allMeds
      .filter(m => m.category === targetCategory && m.sale_price > 0 && m.sale_price < 100000)
      .map(m => m.sale_price);
    const categoryAvg = categoryPrices.length > 0
      ? categoryPrices.reduce((a, b) => a + b, 0) / categoryPrices.length
      : 0;

    const searchedPrice = searchedMed.sale_price || 0;

    for (const med of allMeds) {
      if (isSameMedicine(med)) continue;
      if (seenIds.has(med.id)) continue;
      if (hiddenIds.has(med.id)) continue;

      if (med.category === targetCategory) {
        const stockInfo = inStockMap.get(med.id);
        if (stockInfo && stockInfo.stock > 0) {
          // PRICE-SANITY CHECK — reject anomalous items
          const medPrice = med.sale_price || 0;

          // Check 1: Price < 1 PKR → clearly bogus
          if (medPrice < 1) continue;

          // Check 2: If searched medicine has a price, reject if this item's price
          // is > 10x different (too expensive or too cheap to be a real substitute)
          if (searchedPrice > 0) {
            const ratio = medPrice / searchedPrice;
            if (ratio > 10 || ratio < 0.1) continue;
          }

          // Check 3: If category average is known, reject if price is > 90% below average
          if (categoryAvg > 0 && medPrice < categoryAvg * 0.1) continue;

          results.push(createResult(med, stockInfo, 5, 0.25, `Same category fallback: "${med.category}" (not an exact substitute)`));
          seenIds.add(med.id);
        }
      }
    }
  }

  // ============================================================
  // Sort by: (1) pinned first, (2) match layer ASC, (3) margin DESC
  // ============================================================
  results.sort((a, b) => {
    // Pinned items always first
    const aPinned = pinnedIds.has(a.medicine.id) ? 0 : 1;
    const bPinned = pinnedIds.has(b.medicine.id) ? 0 : 1;
    if (aPinned !== bPinned) return aPinned - bPinned;

    // Then by match layer (lower = better match)
    if (a.match_layer !== b.match_layer) return a.match_layer - b.match_layer;

    // Apply weight adjustments for sorting
    const aWeight = weightAdjustments.get(a.medicine.id) || 1;
    const bWeight = weightAdjustments.get(b.medicine.id) || 1;
    const aScore = a.margin_pct * aWeight;
    const bScore = b.margin_pct * bWeight;

    // Then by margin DESC (highest profit first)
    return bScore - aScore;
  });

  // Set is_top_recommendation + is_pinned flags
  results.forEach((r, idx) => {
    r.is_top_recommendation = idx === 0;
    r.is_pinned = pinnedIds.has(r.medicine.id);
  });

  return results;
}

/**
 * Helper: create a SubstituteResult with margin calculation.
 */
function createResult(
  med: Medicine,
  stockInfo: { stock: number; batch_cost: number },
  layer: 1 | 2 | 3 | 4 | 5,
  confidence: number,
  reason: string
): SubstituteResult {
  const retailPrice = med.sale_price || 0;
  const netPurchasePrice = stockInfo.batch_cost;
  const marginPct = retailPrice > 0
    ? ((retailPrice - netPurchasePrice) / retailPrice) * 100
    : 0;
  const marginAbs = retailPrice - netPurchasePrice;

  return {
    medicine: med,
    stock: stockInfo.stock,
    batch_cost: netPurchasePrice,
    margin_pct: Math.round(marginPct * 100) / 100,
    margin_abs: Math.round(marginAbs * 100) / 100,
    match_layer: layer,
    match_confidence: confidence,
    match_reason: reason,
    is_top_recommendation: false,
    is_pinned: false,
  };
}

/**
 * Get human-readable label for a match layer.
 */
export function getLayerLabel(layer: number): string {
  switch (layer) {
    case 1: return 'Exact Match';
    case 2: return 'Normalized Match';
    case 3: return 'Fuzzy Match';
    case 4: return 'Name-Based Match';
    case 5: return 'Same Category (Fallback)';
    default: return 'Unknown';
  }
}

/**
 * Get confidence color for UI display.
 */
export function getLayerColor(layer: number): string {
  switch (layer) {
    case 1: return 'text-brand';           // Green — exact
    case 2: return 'text-emerald-400';     // Light green — normalized
    case 3: return 'text-amber-400';       // Amber — fuzzy
    case 4: return 'text-orange-400';      // Orange — name-based
    case 5: return 'text-slate-400';       // Gray — fallback
    default: return 'text-slate-400';
  }
}
