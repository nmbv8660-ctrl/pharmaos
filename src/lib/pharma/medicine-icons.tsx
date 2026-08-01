'use client';

/**
 * ============================================================
 * Category-Based Medicine Icons
 * ============================================================
 *
 * Visual-layer ONLY — this module does NOT touch any business logic
 * (Formulary search, Bulk Processor, Conversion Factor, etc.).
 *
 * It provides:
 *   1. detectIconCategory(name) — keyword-based category detection
 *   2. MedicineIcon component — renders the SVG icon for a category
 *   3. One-time batch process for existing 23K products
 *   4. Auto-detection hook for new products (Bulk Processor)
 *
 * The icon_category field is OPTIONAL — if missing, the icon is
 * detected on-the-fly from the medicine name. This means:
 *   - Existing products work immediately (no batch process required)
 *   - New products get auto-detected (no manual step)
 *   - The field is just a cache for performance
 * ============================================================
 */

import React from 'react';

// ============================================================
// CATEGORY TYPE
// ============================================================

export type IconCategory =
  | 'tablet'
  | 'syrup'
  | 'injection'
  | 'cream'
  | 'drops'
  | 'inhaler'
  | 'default';

// ============================================================
// DETECTION FUNCTION — keyword-based (same pattern as Conversion-Factor)
// ============================================================

/**
 * Detect the icon category from a medicine name.
 *
 * Keyword matching (case-insensitive):
 *   "Tab", "Tablet", "Cap", "Capsule" → tablet
 *   "Syrup", "Susp", "Suspension" → syrup
 *   "Inj", "Injection" → injection
 *   "Cream", "Ointment", "Gel" → cream
 *   "Drops", "Drop" → drops
 *   "Inhaler" → inhaler
 *   (no match) → default
 *
 * This is a PURE FUNCTION — no side effects, no I/O.
 * Safe to call on every render (memoized by caller if needed).
 */
export function detectIconCategory(name: string): IconCategory {
  if (!name) return 'default';
  const lower = name.toLowerCase();

  // Order matters — check more specific patterns first
  // Note: Use plural-aware patterns (tablets, capsules, drops, etc.)
  if (/\b(tab|tabs|tablet|tablets|cap|caps|capsule|capsules)\b/i.test(lower)) return 'tablet';
  if (/\b(syrup|syrups|susp|suspension|suspensions|elixir|linctus)\b/i.test(lower)) return 'syrup';
  if (/\b(inj|injection|injections|vial|vials|ampoule|ampoules|amp)\b/i.test(lower)) return 'injection';
  if (/\b(cream|creams|oint|ointment|ointments|gel|gels)\b/i.test(lower)) return 'cream';
  if (/\b(drop|drops)\b/i.test(lower)) return 'drops';
  if (/\b(inhaler|inhalers|inh)\b/i.test(lower)) return 'inhaler';

  return 'default';
}

// ============================================================
// SVG ICON COMPONENTS — simple, professional, 24x24 viewBox
// ============================================================

interface IconProps {
  className?: string;
}

function TabletIcon({ className }: IconProps) {
  // Pill shape — capsule with two halves
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="9" width="18" height="6" rx="3" fill="currentColor" opacity="0.2" />
      <rect x="3" y="9" width="9" height="6" rx="3" fill="currentColor" />
      <rect x="3" y="9" width="18" height="6" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <line x1="12" y1="9" x2="12" y2="15" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

function SyrupIcon({ className }: IconProps) {
  // Bottle with liquid
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <path d="M9 3h6v2h-1v2h1v12a2 2 0 01-2 2h-2a2 2 0 01-2-2V7h1V5H9V3z" fill="currentColor" opacity="0.2" />
      <path d="M9 3h6v2h-1v2h1v12a2 2 0 01-2 2h-2a2 2 0 01-2-2V7h1V5H9V3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="10" y="10" width="4" height="6" fill="currentColor" />
    </svg>
  );
}

function InjectionIcon({ className }: IconProps) {
  // Syringe
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <path d="M14 4l6 6M16 6l-9 9-3 1 1-3 9-9M13 7l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 21l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14 4l2-2 4 4-2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CreamIcon({ className }: IconProps) {
  // Tube
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <path d="M8 4h8l-1 4h-6L8 4z" fill="currentColor" opacity="0.3" />
      <path d="M8 4h8l-1 4h-6L8 4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="9" y="8" width="6" height="12" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="9" y="8" width="6" height="12" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <line x1="9" y1="14" x2="15" y2="14" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

function DropsIcon({ className }: IconProps) {
  // Dropper bottle with drop
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="8" width="8" height="12" rx="2" fill="currentColor" opacity="0.2" />
      <rect x="8" y="8" width="8" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <rect x="10" y="5" width="4" height="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 2v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="14" r="1.5" fill="currentColor" />
    </svg>
  );
}

function InhalerIcon({ className }: IconProps) {
  // Inhaler device (L-shape)
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="10" width="10" height="10" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="4" y="10" width="10" height="10" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="14" y="4" width="6" height="8" rx="1" fill="currentColor" opacity="0.2" />
      <rect x="14" y="4" width="6" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <path d="M18 12v4M18 18v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function DefaultIcon({ className }: IconProps) {
  // Generic medicine/pill container
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="6" width="14" height="16" rx="2" fill="currentColor" opacity="0.2" />
      <rect x="5" y="6" width="14" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <rect x="8" y="3" width="8" height="3" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

// ============================================================
// MAIN ICON COMPONENT
// ============================================================

/**
 * MedicineIcon — renders the category-based SVG icon.
 *
 * Usage:
 *   <MedicineIcon name="Panadol Tablet" className="h-5 w-5 text-brand" />
 *
 * Props:
 *   name      — medicine name (used for on-the-fly detection)
 *   category  — optional pre-detected category (from icon_category field)
 *   className  — Tailwind classes for sizing + color
 */
export function MedicineIcon({
  name,
  category,
  className = 'h-5 w-5',
}: {
  name?: string;
  category?: IconCategory | string;
  className?: string;
}) {
  // Use pre-detected category if available, otherwise detect on-the-fly
  let cat: IconCategory;
  if (category && isValidCategory(category)) {
    cat = category as IconCategory;
  } else {
    cat = detectIconCategory(name || '');
  }

  switch (cat) {
    case 'tablet': return <TabletIcon className={className} />;
    case 'syrup': return <SyrupIcon className={className} />;
    case 'injection': return <InjectionIcon className={className} />;
    case 'cream': return <CreamIcon className={className} />;
    case 'drops': return <DropsIcon className={className} />;
    case 'inhaler': return <InhalerIcon className={className} />;
    case 'default':
    default: return <DefaultIcon className={className} />;
  }
}

function isValidCategory(cat: string): boolean {
  return ['tablet', 'syrup', 'injection', 'cream', 'drops', 'inhaler', 'default'].includes(cat);
}

// ============================================================
// ONE-TIME BATCH PROCESS — for existing 23K products
// ============================================================

/**
 * Run icon-category detection on all existing medicines.
 * Sets the `icon_category` field on each medicine override.
 *
 * This is a ONE-TIME operation — run it once to populate the cache.
 * After that, new products auto-detect via detectIconCategory().
 *
 * VISUAL-LAYER ONLY — does NOT touch any business logic.
 * Safe to run multiple times (idempotent).
 */
export function populateIconCategoriesForAllMedicines(): {
  total: number;
  byCategory: Record<string, number>;
} {
  if (typeof window === 'undefined') return { total: 0, byCategory: {} };

  const stats: Record<string, number> = {
    tablet: 0, syrup: 0, injection: 0, cream: 0, drops: 0, inhaler: 0, default: 0,
  };

  try {
    // Read account-specific medicine overrides
    const accountId = window.localStorage.getItem('po_active_account');
    if (!accountId) return { total: 0, byCategory: stats };

    const key = `po_${accountId}_medicines`;
    const raw = window.localStorage.getItem(key);
    const meds = raw ? JSON.parse(raw) : [];

    let changed = false;
    for (const med of meds) {
      // Detect from name if not already set
      if (!med.icon_category) {
        med.icon_category = detectIconCategory(med.name);
        changed = true;
      }
      stats[med.icon_category] = (stats[med.icon_category] || 0) + 1;
    }

    if (changed) {
      window.localStorage.setItem(key, JSON.stringify(meds));
    }

    return { total: meds.length, byCategory: stats };
  } catch {
    return { total: 0, byCategory: stats };
  }
}
