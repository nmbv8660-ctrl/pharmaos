'use client';

/**
 * ============================================================
 * AI CONVERSION FACTOR ENGINE
 * ============================================================
 * Automatically guesses conversion_factor for medicines based on:
 * 1. Product name keywords (Tab/Tablet → 10, Syrup → 1, etc.)
 * 2. Existing user-confirmed factors for similar products
 * 3. ZAI API for ambiguous cases
 *
 * Returns:
 *   - High confidence → auto-apply (confidence = "ai_guessed")
 *   - Low confidence → add to needs-review list
 * ============================================================
 */

import type { Medicine } from './types';

export interface ConversionGuess {
  factor: number;
  confidence: 'high' | 'medium' | 'low';
  source: 'keyword' | 'similar_product' | 'ai_api' | 'fallback';
  reason: string;
}

/**
 * Step 1: Keyword-based guessing (instant, no API call)
 */
function guessFromKeywords(name: string, dosageForm: string): ConversionGuess {
  const text = `${name} ${dosageForm}`.toLowerCase();

  // Tablets/Capsules — common strip sizes in Pakistan
  if (/\b(tab|tablet|tablets|cap|caps|capsule|capsules)\b/.test(text)) {
    // Check for explicit count in name (e.g., "10 tablets", "20 caps")
    const countMatch = text.match(/(\d+)\s*(?:tablet|tab|capsule|cap|caps)/);
    if (countMatch) {
      return {
        factor: parseInt(countMatch[1]),
        confidence: 'high',
        source: 'keyword',
        reason: `Name contains explicit count: ${countMatch[1]} tablets/capsules`,
      };
    }
    // Default for tablets/capsules in Pakistan: 10 per strip
    return {
      factor: 10,
      confidence: 'high',
      source: 'keyword',
      reason: 'Tablet/Capsule detected → standard strip = 10 units (Pakistan market default)',
    };
  }

  // Syrups/Suspensions — sold as full bottle (factor = 1)
  if (/\b(syrup|syp|susp|suspension|liquid|liq)\b/.test(text)) {
    return {
      factor: 1,
      confidence: 'high',
      source: 'keyword',
      reason: 'Syrup/Suspension → sold as full bottle (factor=1)',
    };
  }

  // Injections — sold as single vial/ampoule (factor = 1)
  if (/\b(inj|injection|vial|amp|ampoule)\b/.test(text)) {
    return {
      factor: 1,
      confidence: 'high',
      source: 'keyword',
      reason: 'Injection → sold as single vial (factor=1)',
    };
  }

  // Drops — sold as full bottle (factor = 1)
  if (/\b(drop|drops)\b/.test(text)) {
    return {
      factor: 1,
      confidence: 'high',
      source: 'keyword',
      reason: 'Drops → sold as full bottle (factor=1)',
    };
  }

  // Creams/Ointments — sold as full tube (factor = 1)
  if (/\b(cream|oint|ointment|gel|lotion)\b/.test(text)) {
    return {
      factor: 1,
      confidence: 'high',
      source: 'keyword',
      reason: 'Cream/Ointment → sold as full tube (factor=1)',
    };
  }

  // Powder/Sachet — may have multiple sachets per box
  if (/\b(sachet|sach|powder|pcs|pc|pieces)\b/.test(text)) {
    const countMatch = text.match(/(\d+)\s*(?:sachet|sach|pcs|pc|pieces)/);
    if (countMatch) {
      return {
        factor: parseInt(countMatch[1]),
        confidence: 'medium',
        source: 'keyword',
        reason: `Name contains count: ${countMatch[1]} sachets/pieces`,
      };
    }
  }

  // Unknown — can't guess from keywords
  return {
    factor: 1,
    confidence: 'low',
    source: 'fallback',
    reason: 'No keywords matched — needs AI or manual review',
  };
}

/**
 * Step 2: Check existing user-confirmed factors for similar products
 */
// PERF: Cache the confirmed-medicines list so we don't scan 23K medicines
// on every single item in a 500-item bulk upload (was causing UI freeze).
// The cache is rebuilt only when the medicines array changes.
let _confirmedFactorCache: Medicine[] | null = null;
let _confirmedFactorCacheKey: string = '';

function guessFromSimilarProducts(
  name: string,
  allMedicines: Medicine[]
): ConversionGuess | null {
  // PERF: Use cached confirmed list instead of scanning allMedicines every call.
  // The cache key is based on array length + last item ID (cheap to compute).
  const cacheKey = allMedicines.length + ':' + (allMedicines[allMedicines.length - 1]?.id || '');
  if (_confirmedFactorCacheKey !== cacheKey) {
    _confirmedFactorCache = allMedicines.filter(
      m => m.conversion_factor_confidence === 'user_confirmed' && m.conversion_factor > 1
    );
    _confirmedFactorCacheKey = cacheKey;
  }
  const confirmed = _confirmedFactorCache;

  if (confirmed.length === 0) return null;

  // Extract base name (first word, e.g., "Panadol" from "Panadol 500mg")
  const baseName = name.toLowerCase().split(/\s+/)[0];

  // Find exact base-name match
  const exactMatch = confirmed.find(m =>
    m.name.toLowerCase().startsWith(baseName)
  );

  if (exactMatch) {
    return {
      factor: exactMatch.conversion_factor,
      confidence: 'high',
      source: 'similar_product',
      reason: `Similar product "${exactMatch.name}" has user-confirmed factor=${exactMatch.conversion_factor}`,
    };
  }

  return null;
}

/**
 * Step 3: ZAI API for ambiguous cases (optional, slow path)
 */
async function guessFromAIAPI(
  name: string,
  dosageForm: string,
  category: string
): Promise<ConversionGuess | null> {
  try {
    const response = await fetch('/api/pharma/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'guess-conversion-factor',
        medicineName: name,
        dosageForm,
        category,
      }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    if (data.factor && data.factor > 0) {
      return {
        factor: data.factor,
        confidence: data.confidence || 'medium',
        source: 'ai_api',
        reason: data.reason || 'AI API guess',
      };
    }
  } catch {
    // Non-fatal — fall back to keyword
  }
  return null;
}

/**
 * MAIN: Get conversion factor guess for a medicine
 * Tries: Keywords → Similar Products → AI API → Fallback
 */
export async function guessConversionFactor(
  name: string,
  dosageForm: string,
  category: string,
  allMedicines: Medicine[]
): Promise<ConversionGuess> {
  // Step 1: Keywords (instant)
  const keywordGuess = guessFromKeywords(name, dosageForm);
  if (keywordGuess.confidence === 'high') {
    return keywordGuess;
  }

  // Step 2: Similar products (instant)
  const similarGuess = guessFromSimilarProducts(name, allMedicines);
  if (similarGuess && similarGuess.confidence === 'high') {
    return similarGuess;
  }

  // Step 3: AI API (slow, only for low-confidence)
  const aiGuess = await guessFromAIAPI(name, dosageForm, category);
  if (aiGuess && aiGuess.confidence !== 'low') {
    return aiGuess;
  }

  // Fallback: return keyword guess (even if low confidence)
  return keywordGuess;
}

/**
 * Synchronous version (no AI API call — for bulk processing where speed matters)
 * Uses only Keywords + Similar Products
 */
export function guessConversionFactorSync(
  name: string,
  dosageForm: string,
  allMedicines: Medicine[]
): ConversionGuess {
  // Step 1: Keywords
  const keywordGuess = guessFromKeywords(name, dosageForm);
  if (keywordGuess.confidence === 'high') {
    return keywordGuess;
  }

  // Step 2: Similar products
  const similarGuess = guessFromSimilarProducts(name, allMedicines);
  if (similarGuess) {
    return similarGuess;
  }

  // Return keyword guess (even if low confidence — will go to needs-review)
  return keywordGuess;
}
