'use client';

/**
 * ============================================================
 * AI ICON CATEGORY ENGINE — "Learn Once" pattern
 * ============================================================
 * Mirrors the Conversion-Factor engine. Automatically guesses
 * icon_category for medicines based on:
 * 1. Product name keywords (Tablet/Syrup/Injection/etc.) — instant
 * 2. Existing user-confirmed categories for similar products — instant
 * 3. ZAI API for ambiguous cases (brand names without keywords)
 *
 * Returns:
 *   - High confidence → auto-apply (confidence = "ai_guessed")
 *   - Low confidence → add to needs-review list (same dialog as
 *     Conversion-Factor, so admin reviews BOTH in one popup)
 *
 * SELF-LEARNING: When admin manually confirms a category, it's saved
 * with confidence="user_confirmed". Next time a similar-named product
 * arrives, the engine uses the confirmed category as reference.
 * ============================================================
 */

import type { Medicine } from './types';
import { detectIconCategory, type IconCategory } from './medicine-icons';

export interface IconCategoryGuess {
  category: IconCategory;
  confidence: 'high' | 'medium' | 'low';
  source: 'keyword' | 'similar_product' | 'ai_api' | 'fallback';
  reason: string;
}

/**
 * Step 1: Keyword-based detection (instant, no API call)
 * Uses the existing detectIconCategory from medicine-icons.tsx
 */
function guessFromKeywords(name: string): IconCategoryGuess {
  const cat = detectIconCategory(name);
  if (cat !== 'default') {
    return {
      category: cat,
      confidence: 'high',
      source: 'keyword',
      reason: `Keyword detected in name → ${cat}`,
    };
  }
  return {
    category: 'default',
    confidence: 'low',
    source: 'fallback',
    reason: 'No keywords matched — needs AI or manual review',
  };
}

/**
 * Step 2: Check existing user-confirmed categories for similar products
 * SELF-LEARNING: if "Panadol" was confirmed as 'tablet' by admin,
 * then "Panadol Extra" or "Panadol 500mg" will auto-get 'tablet'.
 */
// PERF: Cache the confirmed-medicines list so we don't scan 23K medicines
// on every single item in a 500-item bulk upload (was causing UI freeze).
let _confirmedIconCache: Medicine[] | null = null;
let _confirmedIconCacheKey: string = '';

function guessFromSimilarProducts(
  name: string,
  allMedicines: Medicine[]
): IconCategoryGuess | null {
  // PERF: Use cached confirmed list instead of scanning allMedicines every call.
  const cacheKey = allMedicines.length + ':' + (allMedicines[allMedicines.length - 1]?.id || '');
  if (_confirmedIconCacheKey !== cacheKey) {
    _confirmedIconCache = allMedicines.filter(
      m => m.icon_category_confidence === 'user_confirmed' &&
           m.icon_category && m.icon_category !== 'default'
    );
    _confirmedIconCacheKey = cacheKey;
  }
  const confirmed = _confirmedIconCache;

  if (!confirmed || confirmed.length === 0) return null;

  // Extract base name (first word, e.g., "Panadol" from "Panadol 500mg")
  const baseName = name.toLowerCase().split(/\s+/)[0];

  // Find exact base-name match
  const exactMatch = confirmed.find(m =>
    m.name.toLowerCase().startsWith(baseName) && baseName.length >= 3
  );

  if (exactMatch) {
    return {
      category: exactMatch.icon_category as IconCategory,
      confidence: 'high',
      source: 'similar_product',
      reason: `Similar product "${exactMatch.name}" has user-confirmed category=${exactMatch.icon_category}`,
    };
  }

  return null;
}

/**
 * Step 3: ZAI API for ambiguous cases (brand names without keywords)
 * Asks the AI: "What is the dosage form of this medicine?"
 */
export async function guessFromAIAPI(
  name: string,
  genericName?: string,
  category?: string
): Promise<IconCategoryGuess | null> {
  try {
    const response = await fetch('/api/pharma/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'guess-icon-category',
        medicineName: name,
        genericName: genericName || '',
        category: category || '',
      }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    if (data.category && isValidCategory(data.category)) {
      return {
        category: data.category as IconCategory,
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

function isValidCategory(cat: string): boolean {
  return ['tablet', 'syrup', 'injection', 'cream', 'drops', 'inhaler', 'default'].includes(cat);
}

/**
 * MAIN: Get icon category guess for a medicine
 * Tries: Keywords → Similar Products → AI API → Fallback
 */
export async function guessIconCategory(
  name: string,
  genericName: string,
  category: string,
  allMedicines: Medicine[]
): Promise<IconCategoryGuess> {
  // Step 1: Keywords (instant)
  const keywordGuess = guessFromKeywords(name);
  if (keywordGuess.confidence === 'high') {
    return keywordGuess;
  }

  // Step 2: Similar products (instant, self-learning)
  const similarGuess = guessFromSimilarProducts(name, allMedicines);
  if (similarGuess && similarGuess.confidence === 'high') {
    return similarGuess;
  }

  // Step 3: AI API (slow, only for low-confidence)
  const aiGuess = await guessFromAIAPI(name, genericName, category);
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
export function guessIconCategorySync(
  name: string,
  allMedicines: Medicine[]
): IconCategoryGuess {
  // Step 1: Keywords
  const keywordGuess = guessFromKeywords(name);
  if (keywordGuess.confidence === 'high') {
    return keywordGuess;
  }

  // Step 2: Similar products (self-learning)
  const similarGuess = guessFromSimilarProducts(name, allMedicines);
  if (similarGuess) {
    return similarGuess;
  }

  // Return keyword guess (even if low confidence — will go to needs-review)
  return keywordGuess;
}
