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
// INTERNAL DEV ACCOUNT — do not expose in production marketing or public signup
import { isDevAccount } from './dev-account';

// ============================================================
// TYPES
// ============================================================

export type PlanTier = 'starter' | 'pro' | 'enterprise';
export type BillingCycle = 'monthly' | 'yearly';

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
    posBilling: boolean;
    batchTracking: boolean;
    perUnitSelling: boolean;
    expiryAlerts: boolean;
    sellersStats: boolean;
    supplierPayments: boolean;
    branches: boolean;
    auditLog: boolean;
    bulkProcessor: boolean;
    aiAgentsHub: boolean;
    aiFeaturesHub: boolean;
    aiStoreManager: boolean;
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
    yearlyPrice: 20000, // 2 months free (10x monthly instead of 12x)
    branchesIncluded: 1,
    sellersIncluded: 2,
    managersIncluded: 1,
    extraSellerPrice: 500,
    devicesPerBranch: 3,
    aiCallsPerMonth: 0, // No AI features
    bulkUploadLimit: 0,
    bulkUploadMonthlyLimit: 0,
    features: {
      posBilling: true,
      batchTracking: true,
      perUnitSelling: true,
      expiryAlerts: true,
      sellersStats: true,
      supplierPayments: true,
      branches: true,
      auditLog: true,
      bulkProcessor: false,
      aiAgentsHub: false,
      aiFeaturesHub: false,
      aiStoreManager: false,
    },
    support: 'Email / WhatsApp (business hours)',
    amcYearly: 6000,
  },
  {
    tier: 'pro',
    name: 'Pro',
    tagline: 'Growing pharmacy — AI features + bulk processing',
    popular: true,
    setupFee: 24000,
    monthlyPrice: 5500,
    yearlyPrice: 55000, // 2 months free
    branchesIncluded: 1,
    sellersIncluded: 5,
    managersIncluded: 2,
    extraSellerPrice: 500,
    devicesPerBranch: 5,
    aiCallsPerMonth: 300,
    bulkUploadLimit: 50, // items per upload
    bulkUploadMonthlyLimit: 20, // uploads per month
    features: {
      posBilling: true,
      batchTracking: true,
      perUnitSelling: true,
      expiryAlerts: true,
      sellersStats: true,
      supplierPayments: true,
      branches: true,
      auditLog: true,
      bulkProcessor: true,
      aiAgentsHub: true,
      aiFeaturesHub: true,
      aiStoreManager: true,
    },
    support: 'Priority WhatsApp',
    amcYearly: 15000,
  },
  {
    tier: 'enterprise',
    name: 'Enterprise',
    tagline: 'Multi-branch chain — unlimited staff + higher AI limits',
    setupFee: 60000, // base
    monthlyPrice: 5000, // per branch
    yearlyPrice: 50000, // per branch, 2 months free
    branchesIncluded: 2, // minimum 2 branches
    sellersIncluded: -1, // -1 = unlimited
    managersIncluded: -1, // -1 = unlimited
    extraSellerPrice: 0, // included
    devicesPerBranch: 5,
    aiCallsPerMonth: 1000, // per branch
    bulkUploadLimit: 100, // items per upload
    bulkUploadMonthlyLimit: -1, // -1 = unlimited
    features: {
      posBilling: true,
      batchTracking: true,
      perUnitSelling: true,
      expiryAlerts: true,
      sellersStats: true,
      supplierPayments: true,
      branches: true,
      auditLog: true,
      bulkProcessor: true,
      aiAgentsHub: true,
      aiFeaturesHub: true,
      aiStoreManager: true,
    },
    support: 'Dedicated support + phone',
    amcYearly: 15000, // per branch
  },
];

export function getPlan(tier: PlanTier): PricingPlan {
  return PRICING_PLANS.find(p => p.tier === tier) || PRICING_PLANS[0];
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
  status: 'trial' | 'active' | 'expired' | 'read-only';
}

const TRIAL_DAYS = 3;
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
 */
export function isLicenseExpiringSoon(): boolean {
  const days = getLicenseDaysRemaining();
  return days > 0 && days <= 2;
}

export function isTrialExpired(): boolean {
  // INTERNAL DEV ACCOUNT BYPASS — unlimited free access, no trial/license checks
  if (isDevAccount(getCurrentAccountId())) return false;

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
  const baseLimit = pricingPlan.aiCallsPerMonth;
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
  const parts = [
    nav.userAgent,
    nav.language,
    `${screen.width}x${screen.height}`,
    `${screen.colorDepth}`,
    new Date().getTimezoneOffset().toString(),
    nav.hardwareConcurrency?.toString() || '0',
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

export function getRegisteredDevices(): DeviceInfo[] {
  if (typeof window === 'undefined') return [];
  const ls = getLS();
  if (!ls) return [];
  try {
    const raw = ls.getItem(pricingKey('devices'));
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Register the current device (or update last-login timestamp).
 * Returns true if registration succeeded, false if device limit reached.
 */
export function registerDevice(label?: string): boolean {
  if (typeof window === 'undefined') return true;
  const plan = getAccountPlan();
  if (!plan) return true; // backward compat
  const pricingPlan = getPlan(plan.tier);
  const limit = pricingPlan.devicesPerBranch;
  const fingerprint = getDeviceFingerprint();
  const devices = getRegisteredDevices();
  const existing = devices.find(d => d.fingerprint === fingerprint);
  const now = new Date().toISOString();
  if (existing) {
    // Already registered — just update last login
    existing.lastLogin = now;
    if (label) existing.label = label;
    saveDevices(devices);
    return true;
  }
  // New device — check limit
  if (devices.length >= limit) {
    return false; // limit reached
  }
  devices.push({
    fingerprint,
    firstLogin: now,
    lastLogin: now,
    label: label || `Device ${devices.length + 1}`,
  });
  saveDevices(devices);
  return true;
}

export function removeDevice(fingerprint: string): void {
  if (typeof window === 'undefined') return;
  const devices = getRegisteredDevices();
  const filtered = devices.filter(d => d.fingerprint !== fingerprint);
  saveDevices(filtered);
}

function saveDevices(devices: DeviceInfo[]): void {
  if (typeof window === 'undefined') return;
  const ls = getLS();
  if (!ls) return;
  try {
    ls.setItem(pricingKey('devices'), JSON.stringify(devices));
  } catch {
    // ignore
  }
}

export function getDeviceCount(): number {
  return getRegisteredDevices().length;
}

export function checkDeviceLimit(): { allowed: boolean; count: number; limit: number } {
  const plan = getAccountPlan();
  if (!plan) return { allowed: true, count: 0, limit: 99 };
  const pricingPlan = getPlan(plan.tier);
  const count = getDeviceCount();
  return {
    allowed: count < pricingPlan.devicesPerBranch,
    count,
    limit: pricingPlan.devicesPerBranch,
  };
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
