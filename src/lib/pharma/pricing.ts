'use client';

/**
 * PharmaOS Pricing System — plans, usage tracking, device limits
 *
 * This module provides:
 *   1. PRICING_PLANS — the 3-tier plan definitions (Starter / Pro / Enterprise)
 *   2. AI usage tracking — countAIUsage(), getAIUsageThisMonth(), checkAIUsageLimit()
 *   3. Device limit tracking — registerDevice(), getDeviceCount(), checkDeviceLimit()
 *   4. Trial management — isTrialExpired(), getTrialDaysRemaining()
 *   5. Plan management — getCurrentPlan(), setCurrentPlan()
 *
 * All data is account-scoped (po_{accountId}_ prefix) for data isolation.
 * This module does NOT touch any existing functionality — it's a NEW layer.
 */

// Helper to get localStorage safely
function getLS(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

import { getCurrentAccountId } from './store';
import { safeJson } from './api-client';
// INTERNAL DEV ACCOUNT — do not expose in production marketing or public signup
import { isDevAccount } from './dev-account';

// ============================================================
// TYPES
// ============================================================

export type PlanTier = 'starter' | 'pro' | 'enterprise' | 'lifetime';
export type BillingCycle = 'monthly' | 'yearly' | 'one_time';

export interface PricingPlan {
  tier: PlanTier;
  name: string;
  tagline: string;
  popular?: boolean; // Pro gets "Most Popular" badge
  setupFee: number;
  monthlyPrice: number;
  yearlyPrice: number; // 2 months free = 10x monthly
  branchesIncluded: number;
  sellersIncluded: number;
  managersIncluded: number;
  extraSellerPrice: number; // per month
  devicesPerBranch: number;
  aiCallsPerMonth: number; // 0 = no AI features
  bulkUploadLimit: number; // items per upload, 0 = no bulk
  bulkUploadMonthlyLimit: number; // uploads per month, 0 = none
  features: {
    // Core (all tiers)
    posBilling: boolean;
    batchTracking: boolean;
    perUnitSelling: boolean;
    expiryAlerts: boolean;          // 4-window (30/60/90/150 days)
    sellersStats: boolean;
    supplierPayments: boolean;
    branches: boolean;
    auditLog: boolean;
    udhaarTracking: boolean;        // Customer Credit
    barcodeScanning: boolean;
    refillReminders: boolean;       // Feature 2 — all tiers
    fraudPrevention: boolean;       // Rule-based (non-AI) — all tiers
    // Pro+ features
    bulkProcessor: boolean;
    aiAgentsHub: boolean;
    aiFeaturesHub: boolean;
    aiStoreManager: boolean;
    smartReorder: boolean;          // Feature 1 — Pro+
    dailyReport: boolean;           // Feature 3 — Pro+
    expiryDiscount: boolean;        // Feature 4 — Pro+
    fbrIntegration: boolean;        // Pro+
    inventoryFinancing: boolean;    // Pro+ (Coming Soon)
    // Enterprise extras (in addition to Pro)
    multiBranch: boolean;           // Enterprise only
    consolidatedReport: boolean;    // Enterprise only
    dedicatedSupport: boolean;      // Enterprise only
  };
  support: string;
  amcYearly: number; // AMC cost per year (if one-time+AMC route)
}

// ============================================================
// PLAN DEFINITIONS
// ============================================================

export const PRICING_PLANS: PricingPlan[] = [
  {
    tier: 'starter',
    name: 'Starter',
    tagline: 'Small pharmacy ke liye — billing aur inventory basics',
    setupFee: 12000,
    monthlyPrice: 2000,
    yearlyPrice: 20000,
    branchesIncluded: 1,
    sellersIncluded: 2,
    managersIncluded: 1,
    extraSellerPrice: 500,
    devicesPerBranch: 3,
    aiCallsPerMonth: 0,
    bulkUploadLimit: 0,
    bulkUploadMonthlyLimit: 0,
    features: {
      // Core (all tiers)
      posBilling: true,
      batchTracking: true,
      perUnitSelling: true,
      expiryAlerts: true,
      sellersStats: true,
      supplierPayments: true,
      branches: true,
      auditLog: true,
      udhaarTracking: true,
      barcodeScanning: true,
      refillReminders: true,
      fraudPrevention: true,
      // Pro+ (locked)
      bulkProcessor: false,
      aiAgentsHub: false,
      aiFeaturesHub: false,
      aiStoreManager: false,
      smartReorder: false,
      dailyReport: false,
      expiryDiscount: false,
      fbrIntegration: false,
      inventoryFinancing: false,
      // Enterprise (locked)
      multiBranch: false,
      consolidatedReport: false,
      dedicatedSupport: false,
    },
    support: 'Email / WhatsApp (business hours)',
    amcYearly: 6000,
  },
  {
    tier: 'pro',
    name: 'Pro',
    tagline: 'Growing pharmacy — AI features + bulk processing + automation',
    popular: true,
    setupFee: 24000,
    monthlyPrice: 5500,
    yearlyPrice: 55000,
    branchesIncluded: 1,
    sellersIncluded: 5,
    managersIncluded: 2,
    extraSellerPrice: 500,
    devicesPerBranch: 5,
    aiCallsPerMonth: 300,
    bulkUploadLimit: 50,
    bulkUploadMonthlyLimit: 20,
    features: {
      // Core (all tiers)
      posBilling: true,
      batchTracking: true,
      perUnitSelling: true,
      expiryAlerts: true,
      sellersStats: true,
      supplierPayments: true,
      branches: true,
      auditLog: true,
      udhaarTracking: true,
      barcodeScanning: true,
      refillReminders: true,
      fraudPrevention: true,
      // Pro+ (unlocked)
      bulkProcessor: true,
      aiAgentsHub: true,
      aiFeaturesHub: true,
      aiStoreManager: true,
      smartReorder: true,
      dailyReport: true,
      expiryDiscount: true,
      fbrIntegration: true,
      inventoryFinancing: true,
      // Enterprise (locked)
      multiBranch: false,
      consolidatedReport: false,
      dedicatedSupport: false,
    },
    support: 'Priority WhatsApp',
    amcYearly: 15000,
  },
  {
    tier: 'enterprise',
    name: 'Enterprise',
    tagline: 'Multi-branch chain — unlimited staff + higher AI limits',
    setupFee: 60000,
    monthlyPrice: 5000, // per branch
    yearlyPrice: 50000, // per branch
    branchesIncluded: 2,
    sellersIncluded: -1, // unlimited
    managersIncluded: -1, // unlimited
    extraSellerPrice: 0,
    devicesPerBranch: 5,
    aiCallsPerMonth: 1000, // per branch
    bulkUploadLimit: 100,
    bulkUploadMonthlyLimit: -1, // unlimited
    features: {
      // Core (all tiers)
      posBilling: true,
      batchTracking: true,
      perUnitSelling: true,
      expiryAlerts: true,
      sellersStats: true,
      supplierPayments: true,
      branches: true,
      auditLog: true,
      udhaarTracking: true,
      barcodeScanning: true,
      refillReminders: true,
      fraudPrevention: true,
      // Pro+ (unlocked)
      bulkProcessor: true,
      aiAgentsHub: true,
      aiFeaturesHub: true,
      aiStoreManager: true,
      smartReorder: true,
      dailyReport: true,
      expiryDiscount: true,
      fbrIntegration: true,
      inventoryFinancing: true,
      // Enterprise (unlocked)
      multiBranch: true,
      consolidatedReport: true,
      dedicatedSupport: true,
    },
    support: 'Dedicated support + phone',
    amcYearly: 15000, // per branch
  },
  // LIFETIME PLAN — public-visible price (Rs. 150,000), but NOT self-purchasable.
  // Customers see this on the pricing page with "Contact Sales" instead of a
  // Buy button. The Owner (Dev John) grants it manually via the Grant Lifetime
  // Access panel at a negotiated price (e.g., Rs. 100,000).
  // The actual charged amount is stored per-account — the public 150k is just
  // a marketing/list price and has no programmatic role in billing.
  {
    tier: 'lifetime',
    name: 'Lifetime',
    tagline: 'One-time payment — lifetime access, no monthly billing',
    setupFee: 0, // no separate setup — the lifetime price IS the one-time payment
    monthlyPrice: 0, // no monthly billing
    yearlyPrice: 0, // no yearly billing
    branchesIncluded: -1, // unlimited
    sellersIncluded: -1, // unlimited
    managersIncluded: -1, // unlimited
    extraSellerPrice: 0,
    devicesPerBranch: -1, // unlimited
    aiCallsPerMonth: 500, // default — Owner can override per-account (e.g., 300)
    bulkUploadLimit: -1, // unlimited
    bulkUploadMonthlyLimit: -1, // unlimited
    features: {
      // Core (all tiers)
      posBilling: true,
      batchTracking: true,
      perUnitSelling: true,
      expiryAlerts: true,
      sellersStats: true,
      supplierPayments: true,
      branches: true,
      auditLog: true,
      udhaarTracking: true,
      barcodeScanning: true,
      refillReminders: true,
      fraudPrevention: true,
      // Pro+ (unlocked)
      bulkProcessor: true,
      aiAgentsHub: true,
      aiFeaturesHub: true,
      aiStoreManager: true,
      smartReorder: true,
      dailyReport: true,
      expiryDiscount: true,
      fbrIntegration: true,
      inventoryFinancing: true,
      // Enterprise (unlocked)
      multiBranch: true,
      consolidatedReport: true,
      dedicatedSupport: true,
    },
    support: 'Dedicated lifetime support + phone',
    amcYearly: 0, // no AMC — lifetime
  },
];

export function getPlan(tier: PlanTier): PricingPlan {
  return PRICING_PLANS.find(p => p.tier === tier) || PRICING_PLANS[0];
}

// ============================================================
// LIFETIME PLAN — PUBLIC LIST PRICE (marketing only)
// ============================================================
// This is the publicly-displayed price on the pricing page. It is NOT used
// for billing — the actual charged amount is set per-account by the Owner
// via grantLifetimeAccess() and stored in the account's plan record.
// Customers cannot self-purchase; they must contact sales.
export const LIFETIME_PLAN_PUBLIC_PRICE = 150000;

/**
 * FEATURE ACCESS CHECK — checks if a feature is available for the current account's tier.
 * Dev account bypasses ALL restrictions.
 *
 * Usage: hasFeatureAccess('smartReorder') → true/false
 * If false, UI should show "Upgrade to Pro" prompt.
 */
export function hasFeatureAccess(feature: keyof PricingPlan['features']): boolean {
  // TEMPORARY: All accounts get full access — no plan restrictions.
  // Billing/payment system is temporarily disabled. All features are FREE.
  // To re-enable: remove this early return and restore the plan checks below.
  return true;

  // eslint-disable-next-line no-unreachable
  // Dev account — unlimited access to everything
  if (isDevAccount(getCurrentAccountId())) return true;

  const plan = getAccountPlan();
  if (!plan) return true; // backward compat — old accounts get everything

  const pricingPlan = getPlan(plan.tier);
  return pricingPlan.features[feature] === true;
}

/**
 * Returns the minimum tier required for a feature.
 * Useful for "Upgrade to Pro" prompts.
 */
export function getMinimumTierForFeature(feature: keyof PricingPlan['features']): PlanTier | null {
  for (const tier of ['starter', 'pro', 'enterprise'] as PlanTier[]) {
    if (getPlan(tier).features[feature]) return tier;
  }
  return null;
}

// ============================================================
// STORAGE KEYS (account-scoped)
// ============================================================

function pricingKey(suffix: string): string {
  const acctId = getCurrentAccountId();
  return `po_${acctId}_pricing_${suffix}`;
}

// ============================================================
// PLAN MANAGEMENT
// ============================================================

export interface AccountPlanInfo {
  tier: PlanTier;
  billingCycle: BillingCycle;
  trialStart: string; // ISO timestamp
  trialEnd: string; // ISO timestamp (trialStart + 3 days)
  planStart?: string; // ISO timestamp when plan was purchased
  planEnd?: string; // ISO timestamp when plan expires (monthly/yearly)
  extraSellers: number; // additional sellers purchased
  extraAICredits: number; // additional AI calls purchased (Rs. 800 per 100)
  status: 'trial' | 'active' | 'expired' | 'read-only' | 'lifetime';
  // LIFETIME-ONLY FIELDS — set when Owner grants lifetime access.
  // These are ignored for non-lifetime tiers.
  lifetimeGrantedAt?: string; // ISO timestamp when lifetime was granted
  lifetimeChargedAmount?: number; // actual amount charged (e.g., 100000) — NOT the public 150k list price
  lifetimeAICallsPerMonth?: number; // per-account AI limit override (default 500, Owner can set 300 etc.)
}

// TRIAL DAYS — aligned with AMC License trial (security.ts createTrialLicense)
// Both systems use 7 days so the "Free Trial" countdown and "AMC Active"
// countdown stay perfectly in sync.
const TRIAL_DAYS = 7;
const TRIAL_MS = TRIAL_DAYS * 24 * 60 * 60 * 1000;

export function initTrial(): AccountPlanInfo {
  const now = new Date();
  const trialStart = now.toISOString();
  const trialEnd = new Date(now.getTime() + TRIAL_MS).toISOString();
  return {
    tier: 'pro', // trial gets Pro features for 3 days
    billingCycle: 'monthly',
    trialStart,
    trialEnd,
    extraSellers: 0,
    extraAICredits: 0,
    status: 'trial',
  };
}

export function getAccountPlan(): AccountPlanInfo | null {
  if (typeof window === 'undefined') return null;
  const ls = getLS();
  if (!ls) return null;
  try {
    const raw = ls.getItem(pricingKey('plan'));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setAccountPlan(plan: AccountPlanInfo): void {
  if (typeof window === 'undefined') return;
  const ls = getLS();
  if (!ls) return;
  try {
    ls.setItem(pricingKey('plan'), JSON.stringify(plan));
  } catch {
    // quota exceeded — non-fatal
  }
}

export function purchasePlan(tier: PlanTier, billingCycle: BillingCycle): AccountPlanInfo {
  const existing = getAccountPlan();
  const now = new Date();
  const duration = billingCycle === 'yearly' ? 365 * 24 * 60 * 60 * 1000 : 30 * 24 * 60 * 60 * 1000;
  const plan: AccountPlanInfo = {
    tier,
    billingCycle,
    trialStart: existing?.trialStart || now.toISOString(),
    trialEnd: existing?.trialEnd || new Date(now.getTime() + TRIAL_MS).toISOString(),
    planStart: now.toISOString(),
    planEnd: new Date(now.getTime() + duration).toISOString(),
    extraSellers: existing?.extraSellers || 0,
    extraAICredits: existing?.extraAICredits || 0,
    status: 'active',
  };
  setAccountPlan(plan);
  return plan;
}

// ============================================================
// LIFETIME ACCESS — Owner-only grant function
// ============================================================

/**
 * Grant Lifetime Access to a specific store account.
 *
 * OWNER-ONLY — this function is called from the Grant Lifetime Access panel
 * (src/components/pharma/views/grant-lifetime-view.tsx) which is only
 * accessible to the Owner role. Sellers/Managers cannot reach it.
 *
 * This writes the lifetime plan directly to the TARGET account's plan record
 * (using the account-scoped storage key), NOT the current account's record.
 * The Owner is logged in as the platform admin (Dev John) and grants lifetime
 * to a client store by their account ID.
 *
 * Parameters:
 *   targetAccountId  — the store account ID to grant lifetime to (e.g., 'acct-xyz123')
 *   chargedAmount    — the ACTUAL negotiated price the Owner agreed on (e.g., 100000).
 *                      This is what shows on the store's invoice — NOT the public
 *                      150k list price.
 *   aiCallsPerMonth  — per-account AI monthly limit override (e.g., 300 or 500).
 *                      Defaults to 500 if not specified.
 *
 * Returns the granted plan record, or null if the target account doesn't exist.
 */
export function grantLifetimeAccess(
  targetAccountId: string,
  chargedAmount: number,
  aiCallsPerMonth: number = 500
): AccountPlanInfo | null {
  if (typeof window === 'undefined') return null;
  const ls = getLS();
  if (!ls) return null;

  // Verify the target account exists in the global accounts list
  // (getStoreAccounts is imported lazily to avoid circular deps)
  // We check by reading the global accounts list directly.
  let accountsRaw: any[] = [];
  try {
    const raw = ls.getItem('po_store_accounts');
    accountsRaw = raw ? JSON.parse(raw) : [];
  } catch {
    accountsRaw = [];
  }
  const targetExists = accountsRaw.some(a => a.id === targetAccountId);
  if (!targetExists) return null;

  // Build the lifetime plan record for the TARGET account
  const now = new Date();
  const plan: AccountPlanInfo = {
    tier: 'lifetime',
    billingCycle: 'one_time',
    trialStart: now.toISOString(), // fresh trial start (irrelevant — lifetime)
    trialEnd: new Date(now.getTime() + 100 * 365 * 24 * 60 * 60 * 1000).toISOString(), // 100 years — effectively never expires
    planStart: now.toISOString(),
    planEnd: new Date(now.getTime() + 100 * 365 * 24 * 60 * 60 * 1000).toISOString(), // 100 years — no expiry
    extraSellers: 0,
    extraAICredits: 0,
    status: 'lifetime',
    lifetimeGrantedAt: now.toISOString(),
    lifetimeChargedAmount: chargedAmount,
    lifetimeAICallsPerMonth: aiCallsPerMonth,
  };

  // Write to the TARGET account's plan key (account-scoped)
  const targetPlanKey = `po_${targetAccountId}_plan`;
  try {
    ls.setItem(targetPlanKey, JSON.stringify(plan));
  } catch {
    return null;
  }
  return plan;
}

/**
 * Check if the CURRENT account has lifetime access.
 * Used to skip monthly billing checks, trial expiry overlays, etc.
 */
export function isLifetimeAccount(): boolean {
  const plan = getAccountPlan();
  return plan?.tier === 'lifetime' && plan?.status === 'lifetime';
}

/**
 * Get the actual charged amount for the current account's lifetime plan.
 * Returns the negotiated price the Owner entered (e.g., 100000), NOT the
 * public 150k list price. Returns null if the account is not lifetime.
 */
export function getLifetimeChargedAmount(): number | null {
  const plan = getAccountPlan();
  if (plan?.tier !== 'lifetime') return null;
  return plan.lifetimeChargedAmount ?? null;
}

// ============================================================
// TRIAL MANAGEMENT
// ============================================================

export function getTrialDaysRemaining(): number {
  const plan = getAccountPlan();
  if (!plan || plan.status !== 'trial') return 0;
  const now = Date.now();
  const trialEnd = new Date(plan.trialEnd).getTime();
  const remaining = Math.ceil((trialEnd - now) / (24 * 60 * 60 * 1000));
  return Math.max(0, remaining);
}

/**
 * Get days remaining on an ACTIVE plan (after payment approved).
 * Returns 0 if plan is trial, read-only, or expired.
 * Used for the dashboard countdown + 2-day renewal reminder.
 */
export function getLicenseDaysRemaining(): number {
  // Dev account — unlimited
  if (isDevAccount(getCurrentAccountId())) return 999;
  // LIFETIME account — no expiry, return a large number so countdowns never trigger
  if (isLifetimeAccount()) return 9999;

  const plan = getAccountPlan();
  if (!plan || plan.status !== 'active') return 0;
  if (!plan.planEnd) return 0;
  const now = Date.now();
  const planEnd = new Date(plan.planEnd).getTime();
  const remaining = Math.ceil((planEnd - now) / (24 * 60 * 60 * 1000));
  return Math.max(0, remaining);
}

/**
 * Check if license is about to expire (≤2 days remaining).
 * Used to show the dashboard renewal reminder banner.
 * Lifetime accounts NEVER show this reminder.
 */
export function isLicenseExpiringSoon(): boolean {
  if (isLifetimeAccount()) return false;
  const days = getLicenseDaysRemaining();
  return days > 0 && days <= 2;
}

export function isTrialExpired(): boolean {
  // TEMPORARY: All accounts are FREE — no trial expiry
  return false;

  // eslint-disable-next-line no-unreachable
  // INTERNAL DEV ACCOUNT BYPASS — unlimited free access, no trial/license checks
  if (isDevAccount(getCurrentAccountId())) return false;
  // LIFETIME account — never expires, never read-only
  if (isLifetimeAccount()) return false;

  const plan = getAccountPlan();
  if (!plan) return false; // No plan = old account, don't block (backward compat)
  if (plan.status === 'active') {
    // Check if plan subscription itself expired
    if (plan.planEnd) {
      const planEnd = new Date(plan.planEnd).getTime();
      if (Date.now() > planEnd) {
        // Plan expired — mark read-only
        plan.status = 'read-only';
        setAccountPlan(plan);
        return true;
      }
    }
    return false;
  }
  if (plan.status === 'trial') {
    const trialEnd = new Date(plan.trialEnd).getTime();
    if (Date.now() > trialEnd) {
      // Trial expired — mark read-only
      plan.status = 'read-only';
      setAccountPlan(plan);
      return true;
    }
    return false;
  }
  if (plan.status === 'read-only' || plan.status === 'expired') return true;
  return false;
}

export function isReadOnly(): boolean {
  // TEMPORARY: All accounts are FREE — never read-only
  return false;

  // eslint-disable-next-line no-unreachable
  // INTERNAL DEV ACCOUNT BYPASS — never read-only
  if (isDevAccount(getCurrentAccountId())) return false;

  const plan = getAccountPlan();
  if (!plan) return false; // backward compat — old accounts unaffected
  return plan.status === 'read-only' || plan.status === 'expired';
}

// ============================================================
// AI USAGE TRACKING
// ============================================================

export interface AIUsageInfo {
  used: number;
  limit: number; // plan limit + extra credits
  remaining: number;
  extraCredits: number;
  resetDate: string; // ISO date when counter resets (next month)
}

/**
 * Get the current month key (YYYY-MM) for usage tracking.
 */
function getMonthKey(): string {
  return new Date().toISOString().slice(0, 7);
}

export function getAIUsageThisMonth(): AIUsageInfo {
  const plan = getAccountPlan();
  if (!plan) {
    // Backward compat: old accounts (no plan info) get unlimited AI
    return { used: 0, limit: -1, remaining: -1, extraCredits: 0, resetDate: '' };
  }
  const pricingPlan = getPlan(plan.tier);
  const monthKey = getMonthKey();
  const ls = getLS();
  let used = 0;
  if (ls) {
    try {
      const raw = ls.getItem(pricingKey(`ai_usage_${monthKey}`));
      if (raw) used = parseInt(raw, 10) || 0;
    } catch {
      // ignore
    }
  }
  // LIFETIME accounts use the per-account override (lifetimeAICallsPerMonth)
  // set by the Owner during grant. Falls back to the plan default (500) if
  // the override is missing.
  const baseLimit = plan.tier === 'lifetime'
    ? (plan.lifetimeAICallsPerMonth ?? pricingPlan.aiCallsPerMonth)
    : pricingPlan.aiCallsPerMonth;
  const totalLimit = baseLimit + plan.extraAICredits;
  const remaining = totalLimit === -1 ? -1 : Math.max(0, totalLimit - used);
  // Reset date = first day of next month
  const now = new Date();
  const resetDate = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString();
  return { used, limit: totalLimit, remaining, extraCredits: plan.extraAICredits, resetDate };
}

/**
 * Increment AI usage counter. Returns true if the call is allowed,
 * false if the limit has been reached.
 *
 * Call this BEFORE making any AI request (Oracle message, OCR scan,
 * bulk batch run, fraud detection, etc.).
 */
export function checkAndIncrementAIUsage(): boolean {
  // INTERNAL DEV ACCOUNT BYPASS — unlimited AI usage, no cap
  if (isDevAccount(getCurrentAccountId())) return true;

  const plan = getAccountPlan();
  if (!plan) return true; // backward compat — old accounts unlimited
  // Starter plan has no AI features at all
  if (plan.tier === 'starter') return false;
  const usage = getAIUsageThisMonth();
  if (usage.limit === -1) {
    // Unlimited (Enterprise)
    incrementAIUsageCounter();
    return true;
  }
  if (usage.remaining <= 0) return false;
  incrementAIUsageCounter();
  return true;
}

function incrementAIUsageCounter(): void {
  if (typeof window === 'undefined') return;
  const ls = getLS();
  if (!ls) return;
  const monthKey = getMonthKey();
  try {
    const raw = ls.getItem(pricingKey(`ai_usage_${monthKey}`));
    const current = raw ? parseInt(raw, 10) || 0 : 0;
    ls.setItem(pricingKey(`ai_usage_${monthKey}`), String(current + 1));
  } catch {
    // ignore
  }
}

/**
 * Add extra AI credits (Rs. 800 per 100 calls).
 */
export function addExtraAICredits(credits: number): void {
  const plan = getAccountPlan();
  if (!plan) return;
  plan.extraAICredits += credits;
  setAccountPlan(plan);
}

// ============================================================
// DEVICE LIMIT TRACKING
// ============================================================

/**
 * Generate a simple device fingerprint from browser properties.
 * This is NOT a security-grade fingerprint — it's for soft limit enforcement.
 */
function getDeviceFingerprint(): string {
  if (typeof window === 'undefined') return 'server';
  const nav = window.navigator;
  const screen = window.screen;
  // Generate or retrieve a persistent random ID per browser instance.
  // This ensures different browsers (even on same machine) get different fingerprints.
  // Stored in localStorage so it's stable across sessions in the same browser.
  let browserId = '';
  try {
    browserId = window.localStorage.getItem('po_browser_id') || '';
    if (!browserId) {
      browserId = Math.random().toString(36).substring(2, 12);
      window.localStorage.setItem('po_browser_id', browserId);
    }
  } catch { browserId = 'unknown'; }

  const parts = [
    nav.userAgent,
    nav.language,
    `${screen.width}x${screen.height}`,
    `${screen.colorDepth}`,
    new Date().getTimezoneOffset().toString(),
    nav.hardwareConcurrency?.toString() || '0',
    browserId, // unique per browser instance
  ];
  // Simple hash
  let hash = 0;
  const str = parts.join('|');
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return `dev-${Math.abs(hash).toString(36)}-${str.length}`;
}

export interface DeviceInfo {
  fingerprint: string;
  firstLogin: string; // ISO timestamp
  lastLogin: string; // ISO timestamp
  label?: string; // user-friendly name (e.g., "Front Counter PC")
}

// ============================================================
// DB-BACKED DEVICE REGISTRATION (cross-browser, cross-device)
// ============================================================
// Previous version used localStorage — didn't work across browsers.
// Now all device operations go through the /api/devices API which
// reads/writes to the DeviceRegistration table in the DB.
// Old localStorage data is migrated on first DB call (no duplicates
// because DB has @@unique([account_id, fingerprint])).

/**
 * Get all registered devices for the current account FROM THE DB.
 * Also migrates any old localStorage devices to DB on first call.
 */
export async function getRegisteredDevicesDB(): Promise<DeviceInfo[]> {
  if (typeof window === 'undefined') return [];
  const acctId = getCurrentAccountId();
  if (!acctId) return [];

  // Migrate old localStorage devices to DB (one-time, idempotent)
  try {
    const ls = getLS();
    if (ls) {
      const oldKey = `po_${acctId}_pricing_devices`;
      const oldDevices = JSON.parse(ls.getItem(oldKey) || '[]');
      if (oldDevices.length > 0) {
        for (const d of oldDevices) {
          await fetch('/api/devices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              account_id: acctId,
              fingerprint: d.fingerprint,
              label: d.label,
              device_limit: 99, // allow migration regardless of limit
            }),
          }).catch(() => {});
        }
        // Clear old localStorage devices after migration
        ls.removeItem(oldKey);
      }
    }
  } catch { /* non-fatal */ }

  // Fetch from DB
  try {
    const res = await fetch(`/api/devices?account_id=${acctId}`);
    const json = await safeJson<any>(res);
    if (json && json.success && json.devices) {
      return json.devices.map((d: any) => ({
        fingerprint: d.fingerprint,
        firstLogin: d.first_login,
        lastLogin: d.last_login,
        label: d.label,
      }));
    }
  } catch { /* non-fatal */ }
  return [];
}

/**
 * Register the current device in the DB (cross-browser).
 * Returns { success, blocked, message, current_count, limit }.
 */
export async function registerDeviceDB(label?: string): Promise<{
  success: boolean;
  blocked: boolean;
  message?: string;
  current_count: number;
  limit: number;
}> {
  if (typeof window === 'undefined') return { success: true, blocked: false, current_count: 0, limit: 99 };

  const acctId = getCurrentAccountId();
  if (!acctId) return { success: true, blocked: false, current_count: 0, limit: 99 };

  // Dev account — unlimited, always allow
  if (isDevAccount(acctId)) return { success: true, blocked: false, current_count: 0, limit: 99 };

  // Get plan — if no plan in localStorage, use trial defaults (Pro = 5 devices)
  const plan = getAccountPlan();
  const tier = plan?.tier || 'pro';
  const pricingPlan = getPlan(tier);
  const limit = pricingPlan.devicesPerBranch;
  const fingerprint = getDeviceFingerprint();

  try {
    const res = await fetch('/api/devices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        account_id: acctId,
        fingerprint,
        label: label || `Device ${new Date().toLocaleDateString()}`,
        device_limit: limit,
      }),
    });
    const json = await safeJson<any>(res);
    if (!json) {
      return { success: true, blocked: false, current_count: 0, limit };
    }
    if (json.blocked) {
      return {
        success: false,
        blocked: true,
        message: json.message,
        current_count: json.current_count,
        limit: json.limit,
      };
    }
    return {
      success: true,
      blocked: false,
      current_count: json.current_count,
      limit: json.limit || limit,
    };
  } catch {
    // Network error — graceful fallback (don't block on network failure)
    return { success: true, blocked: false, current_count: 0, limit };
  }
}

/**
 * Remove a device from the DB (frees up a slot).
 */
export async function removeDeviceDB(fingerprint: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const acctId = getCurrentAccountId();
  if (!acctId) return false;

  try {
    const res = await fetch('/api/devices', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ account_id: acctId, fingerprint }),
    });
    const json = await safeJson<any>(res);
    return json ? json.success === true : false;
  } catch {
    return false;
  }
}

// ============================================================
// BACKWARD COMPAT — old sync functions still exist for UI
// but now proxy to DB functions
// ============================================================

export function getRegisteredDevices(): DeviceInfo[] {
  // Returns empty — use getRegisteredDevicesDB() instead
  // Kept for backward compat with SecurityView UI
  return [];
}

export function removeDevice(fingerprint: string): void {
  // Proxy to DB — fire and forget
  removeDeviceDB(fingerprint).catch(() => {});
}

export function getDeviceCount(): number {
  return 0; // Use getRegisteredDevicesDB() for real count
}

export function checkDeviceLimit(): { allowed: boolean; count: number; limit: number } {
  const plan = getAccountPlan();
  if (!plan) return { allowed: true, count: 0, limit: 99 };
  if (isDevAccount(getCurrentAccountId())) return { allowed: true, count: 0, limit: 99 };
  const pricingPlan = getPlan(plan.tier);
  return { allowed: true, count: 0, limit: pricingPlan.devicesPerBranch };
}

// ============================================================
// SELLER LIMIT
// ============================================================

export function getSellerLimit(): { included: number; extra: number; total: number } {
  const plan = getAccountPlan();
  if (!plan) return { included: 99, extra: 0, total: 99 }; // backward compat
  const pricingPlan = getPlan(plan.tier);
  const included = pricingPlan.sellersIncluded; // -1 = unlimited
  const extra = plan.extraSellers;
  if (included === -1) return { included: -1, extra: 0, total: -1 };
  return { included, extra, total: included + extra };
}

export function canAddSeller(): boolean {
  const limit = getSellerLimit();
  if (limit.total === -1) return true; // unlimited
  // Check actual seller count from store
  const ls = getLS();
  if (!ls) return true;
  try {
    const acctId = getCurrentAccountId();
    const raw = ls.getItem(`po_${acctId}_sellers`);
    const sellers = raw ? JSON.parse(raw) : [];
    return sellers.length < limit.total;
  } catch {
    return true;
  }
}

export function addExtraSeller(): void {
  const plan = getAccountPlan();
  if (!plan) return;
  plan.extraSellers += 1;
  setAccountPlan(plan);
}
