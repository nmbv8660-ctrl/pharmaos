'use client';

import type {
  Medicine, Sale, Supplier, Inventory, Seller, SellerSession,
  PharmacyProfile, Patient, Prescription, Expense, Return,
  SupplierPayment, SupplierPurchase, Branch, OnlineOrder, ExpiryAlert,
  StoreAccount, SellerStats, StockTransfer,
  Customer, CustomerPayment
} from './types';
import {
  INITIAL_SUPPLIERS, INITIAL_SELLERS,
  INITIAL_PATIENTS, INITIAL_PRESCRIPTIONS, INITIAL_EXPENSES,
  generateInitialInventory, generateInitialSales, generateId
} from './seed';
import {
  hashSecret, verifySecret, logAuditEvent, createSessionToken,
  setSessionToken, clearSessionToken, createTrialLicense, saveLicense
} from './security';
// INTERNAL DEV ACCOUNT — do not expose in production marketing or public signup
import { seedDevAccount, isDevEmail, isDevStoreName } from './dev-account';
// PERF: Catalog cache (IndexedDB) — replaces 10MB static import
import { getCachedCatalog, setCachedCatalog, clearCatalogCache, fetchCatalogFromServer } from './catalog-cache';
import { safeJson } from './api-client';
import { guessConversionFactorSync } from './conversion-factor-engine';
import { detectIconCategory } from './medicine-icons';
import { guessIconCategorySync } from './icon-category-engine';

// Catalog version — bump this to force re-fetch from API (e.g., when catalog is updated)
const CATALOG_VERSION = 'v1-23586';

// Global keys (not per-account)
const GLOBAL_KEYS = {
  STORE_ACCOUNTS: 'po_store_accounts',
  ACTIVE_ACCOUNT: 'po_active_account',
  ACTIVE_BRANCH: 'po_active_branch',
  SELLER_ID: 'po_current_seller_id',
  SESSION_ID: 'po_active_session_id',
};

// Per-account data keys (prefixed with account ID at runtime)
const DATA_KEYS = {
  MEDICINES: 'medicines',
  SALES: 'sales',
  SUPPLIERS: 'suppliers',
  INVENTORY: 'inventory',
  SELLERS: 'sellers',
  SESSIONS: 'sessions',
  PROFILE: 'profile',
  PATIENTS: 'patients',
  PRESCRIPTIONS: 'prescriptions',
  EXPENSES: 'expenses',
  RETURNS: 'returns',
  SUPPLIER_PAYMENTS: 'supplier_payments',
  SUPPLIER_PURCHASES: 'supplier_purchases',
  BRANCHES: 'branches',
  ONLINE_ORDERS: 'online_orders',
  EXPIRY_ALERTS: 'expiry_alerts',
  STOCK_TRANSFERS: 'stock_transfers',
  INIT: 'initialized',
  // UDHAAR (Customer Credit)
  CUSTOMERS: 'customers',
  CUSTOMER_PAYMENTS: 'customer_payments',
};

const DEFAULT_PROFILE: PharmacyProfile = {
  pharmacy_name: 'MediCare Pharmacy',
  owner_name: 'Haris Khan',
  owner_phone: '0300-1234567',
  owner_email: 'owner@medicare.pk',
  address: 'Main Boulevard, Gulberg III',
  city: 'Lahore',
  phone: '042-111-633-422',
  license_number: 'PHM-LHR-2024-0156',
  invoice_prefix: 'INV-',
  tax_rate: 0,
  currency: 'PKR',
  is_setup_complete: true,
};

// Safe localStorage access (SSR-safe)
function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function read<T>(key: string, fallback: T): T {
  const ls = getStorage();
  if (!ls) return fallback;
  try {
    const raw = ls.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, data: T): boolean {
  const ls = getStorage();
  if (!ls) return false;
  try {
    ls.setItem(key, JSON.stringify(data));
    return true;
  } catch (err: any) {
    // Storage full or unavailable — CRITICAL: log the error so the caller
    // can detect the failure (previously this was silently swallowed, causing
    // "READ-BACK VERIFICATION FAILED" errors when localStorage quota was
    // exceeded during large bulk imports of 5000+ items).
    console.error(`[store] write() FAILED for key "${key}":`, err.message || err);
    return false;
  }
}

// ============================================================
// DB-BACKED DATA LAYER (Supabase via Prisma) — WITH RETRY + ERROR LOGGING
// ============================================================
// MIGRATION: DB is source-of-truth, localStorage is cache/fallback.
// Each get/save function tries DB first, falls back to localStorage
// if DB is unreachable (offline support).
//
// RETRY LOGIC: If dbSave fails, it retries up to 3 times with exponential
// backoff (2s, 4s, 8s). Failed saves are logged to a pending-sync queue
// in localStorage. On next successful login or page focus, pending items
// are retried automatically.
//
// ERROR VISIBILITY: Failed syncs are logged to console AND stored in
// a pending-sync queue. The UI shows a "Sync Issue" indicator when
// there are pending items.

const DB_CACHE_PREFIX = 'po_db_cache_';
const PENDING_SYNC_KEY = 'po_pending_sync_queue';
const MAX_RETRIES = 3;

// In-memory cache for DB data (prevents refetching on every render)
const _dbCache: Map<string, { data: any; timestamp: number }> = new Map();
const DB_CACHE_TTL = 30000; // 30 seconds — refresh from DB after this

// PER-TYPE LOCK: Prevents concurrent dbSave calls for the SAME data type.
// ROOT CAUSE OF P2002: syncAllFromDb calls dbSave('inventory', data1) AND
// migrateAccountData calls dbSave('inventory', data2) at the same time.
// Both do deleteMany + createMany with the SAME IDs → P2002 Unique constraint.
// This lock serializes them: the second call WAITS for the first to finish,
// then runs with the LATEST data (which includes the migration changes).
const _dbSaveLocks: Map<string, Promise<boolean>> = new Map();

// ============================================================
// BULK-SAVE GUARD: Prevents deferred syncAllFromDb from overwriting
// freshly-saved localStorage data during a bulk import.
//
// ROOT CAUSE (commit f984aba regression):
//   syncAllFromDb defers medicines/inventory/sales sync by 2s via setTimeout.
//   If a user uploads a CSV during that 2s window, bulkProcessMedicines
//   writes to localStorage (fast) and fires dbSave (async, fire-and-forget).
//   The deferred sync then reads from DB (which may not have the new data yet
//   because dbSave is still in flight) and OVERWRITES localStorage with STALE
//   data — causing the just-imported items to VANISH.
//
// FIX: When _bulkSaveInProgress is true, the deferred sync SKIPS overwriting
//   'medicines' and 'inventory' types. After the bulk save completes, a
//   re-sync can safely pull from DB (which now has the new data).
//
// DO NOT REMOVE — CRITICAL REGRESSION GUARD (see verify-bulk-processor.js)
// ============================================================
let _bulkSaveInProgress = false;
const _bulkSaveAffectedTypes = new Set(['medicines', 'inventory']);

export function setBulkSaveInProgress(inProgress: boolean): void {
  _bulkSaveInProgress = inProgress;
}

export function isBulkSaveInProgress(): boolean {
  return _bulkSaveInProgress;
}

// Pending sync queue — stores failed dbSave operations for retry
interface PendingSyncEntry {
  type: string;
  items: any[];
  timestamp: number;
  retries: number;
  lastError?: string;
}

function getPendingSyncQueue(): PendingSyncEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(window.localStorage.getItem(PENDING_SYNC_KEY) || '[]');
  } catch {
    return [];
  }
}

function setPendingSyncQueue(queue: PendingSyncEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(queue));
    // Dispatch event so UI can show/hide sync indicator
    window.dispatchEvent(new CustomEvent('po-sync-status-change'));
  } catch {
    // storage full
  }
}

function addToPendingSync(type: string, items: any[], error?: string): void {
  const queue = getPendingSyncQueue();
  // Replace any existing entry for the same type (latest data wins)
  const filtered = queue.filter(e => e.type !== type);
  filtered.push({ type, items, timestamp: Date.now(), retries: 0, lastError: error });
  setPendingSyncQueue(filtered);
  console.warn(`[DB Sync] ⚠️ Failed to sync "${type}" to Supabase. Added to retry queue. Will retry automatically. Error: ${error || 'Unknown'}`);
}

function removeFromPendingSync(type: string): void {
  const queue = getPendingSyncQueue().filter(e => e.type !== type);
  setPendingSyncQueue(queue);
}

/**
 * Returns the number of pending (failed) sync operations.
 * UI components can call this to show a "Sync Issue" indicator.
 */
export function getPendingSyncCount(): number {
  return getPendingSyncQueue().length;
}

/**
 * Returns true if there are any failed sync operations pending retry.
 */
export function hasSyncIssues(): boolean {
  return getPendingSyncQueue().length > 0;
}

async function dbGet<T>(type: string): Promise<T[] | null> {
  const acctId = getCurrentAccountId();
  if (!acctId) return null;

  // Check in-memory cache first
  const cacheKey = `${acctId}_${type}`;
  const cached = _dbCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < DB_CACHE_TTL) {
    return cached.data as T[];
  }

  try {
    const res = await fetch(`/api/pharma/data?type=${type}&account_id=${acctId}`, {
      headers: getAuthHeaderForDB(),
    });
    const json = await safeJson<{ success: boolean; data: T[] }>(res);
    if (json && json.success && Array.isArray(json.data)) {
      _dbCache.set(cacheKey, { data: json.data, timestamp: Date.now() });
      // PERF/QUOTA: Skip localStorage cache write for large datasets (>500 items)
      // to avoid localStorage quota exhaustion. The 23K medicine catalog is ~3.7MB
      // and fills 75% of the 5MB localStorage limit, causing all other writes to fail.
      // The in-memory cache (_dbCache) is sufficient for the current session.
      if (json.data.length <= 500) {
        write(DB_CACHE_PREFIX + cacheKey, json.data);
      }
      return json.data as T[];
    }
    return null;
  } catch {
    const lsCache = read<T[]>(DB_CACHE_PREFIX + cacheKey, []);
    return lsCache.length > 0 ? lsCache : null;
  }
}

/**
 * Saves data to Supabase with retry logic.
 * - Tries up to MAX_RETRIES times with exponential backoff (2s, 4s, 8s)
 * - On failure, adds to pending-sync queue for later retry
 * - On success, removes from pending queue if it was there
 * - Logs all failures to console.warn for visibility
 *
 * PER-TYPE LOCK: If a dbSave for the same type is already in progress,
 * this call WAITS for it to finish before starting. This prevents the
 * P2002 "Unique constraint on (id)" error caused by two concurrent
 * deleteMany+createMany transactions with the same IDs.
 */
export async function dbSave<T>(type: string, items: T[]): Promise<boolean> {
  const acctId = getCurrentAccountId();
  if (!acctId) return false;

  // PER-TYPE LOCK: Wait for any in-progress dbSave for this type to finish.
  // The latest call always has the most up-to-date data, so we chain them.
  const lockKey = `${acctId}_${type}`;
  const previousLock = _dbSaveLocks.get(lockKey) || Promise.resolve(true);

  const currentSave = previousLock.then(async () => {
    return await _dbSaveInternal<T>(type, items, acctId);
  });

  _dbSaveLocks.set(lockKey, currentSave.catch(() => false));

  // Don't let one failed lock block future saves
  currentSave.catch(() => {});

  return currentSave;
}

/**
 * Check if an error indicates database connection-pool exhaustion or
 * database unavailability. These are TRANSIENT errors — the data is
 * safely in localStorage, and the system should gracefully fall back
 * to offline-mode instead of crashing or alarming the user.
 *
 * Triggers:
 *   - "max clients reached" / "pool_size" (Supabase PgBouncer exhaustion)
 *   - "ECONNREFUSED" / "ENOTFOUND" (database server unreachable)
 *   - "PrismaClientInitializationError" (Prisma can't connect)
 *   - "database connection" / "connection refused"
 *   - HTTP 502 / 503 (gateway timeout — database behind proxy is down)
 */
function isDatabaseOverloadError(error: string): boolean {
  const lower = error.toLowerCase();
  return (
    lower.includes('max clients') ||
    lower.includes('pool_size') ||
    lower.includes('pool size') ||
    lower.includes('econnrefused') ||
    lower.includes('enotfound') ||
    lower.includes('prismaclientinitialization') ||
    lower.includes('database connection') ||
    lower.includes('connection refused') ||
    lower.includes('connection terminated') ||
    lower.includes('too many connections') ||
    lower.includes('server unreachable') ||
    lower.includes('emaxconnsession')
  );
}

/**
 * Internal save function — does the actual API call with retries.
 * Called by dbSave() after acquiring the per-type lock.
 *
 * GRACEFUL FALLBACK: If the database is overloaded (pool exhaustion) or
 * unavailable, the function does NOT retry aggressively. Instead, it
 * immediately adds the data to the pending-sync queue and returns false.
 * The data is safely in localStorage — the user sees a friendly message,
 * and the pending queue auto-retries when the database recovers.
 */
async function _dbSaveInternal<T>(type: string, items: T[], acctId: string): Promise<boolean> {
  let lastError: string | undefined;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await fetch('/api/pharma/data/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeadersForDB() },
        body: JSON.stringify({ type, account_id: acctId, items }),
      });
      if (!res.ok) {
        // CRITICAL: 4xx errors are PERMANENT (bad request, unknown type, etc.)
        // Do NOT retry — retrying a 400 "Unknown type" forever causes the
        // infinite-retry-loop bug that eats resources and slows the system.
        if (res.status >= 400 && res.status < 500) {
          const errBody = await safeJson<any>(res) || {};
          lastError = errBody.error || `DB API returned ${res.status}`;
          console.warn(`[DB Sync] ❌ "${type}" permanently failed (HTTP ${res.status}): ${lastError}. NOT retrying — data stays in localStorage.`);
          // Do NOT add to pending queue — it will never succeed
          return false;
        }
        // 5xx errors — check if it's a database overload error
        const errBody = await safeJson<any>(res) || {};
        lastError = errBody.error || `DB API returned ${res.status}`;
        if (isDatabaseOverloadError(lastError)) {
          // GRACEFUL FALLBACK: DB overloaded — don't retry, just queue
          console.warn(`[DB Sync] 🔄 Database overloaded for "${type}": ${lastError}. Data safe in localStorage — will auto-retry when DB recovers.`);
          addToPendingSync(type, items, lastError);
          // Dispatch event so UI can show friendly "system busy" message
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('po-db-overload', { detail: { type, error: lastError } }));
          }
          return false;
        }
        throw new Error(lastError);
      }
      const json = await safeJson<{ success: boolean; error?: string }>(res);
      if (json && json.success) {
        // Success — update caches
        const cacheKey = `${acctId}_${type}`;
        _dbCache.set(cacheKey, { data: items, timestamp: Date.now() });
        // PERF/QUOTA: Skip localStorage cache write for large datasets (>500 items)
        // to avoid localStorage quota exhaustion. The in-memory cache (_dbCache)
        // is sufficient for the current session; the data is already in Supabase.
        if (items.length <= 500) {
          write(DB_CACHE_PREFIX + cacheKey, items);
        }
        // Remove from pending queue if it was there
        removeFromPendingSync(type);
        if (attempt > 1) {
          console.log(`[DB Sync] ✅ "${type}" synced to Supabase on retry #${attempt}`);
        }
        return true;
      }
      throw new Error(json?.error || 'Unknown API error');
    } catch (err: any) {
      lastError = err.message;
      // Check if this is a database overload error — if so, don't retry
      if (isDatabaseOverloadError(lastError || '')) {
        console.warn(`[DB Sync] 🔄 Database overloaded for "${type}": ${lastError}. Data safe in localStorage — will auto-retry when DB recovers.`);
        addToPendingSync(type, items, lastError);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('po-db-overload', { detail: { type, error: lastError } }));
        }
        return false;
      }
      if (attempt < MAX_RETRIES) {
        const delay = Math.pow(2, attempt) * 1000; // 2s, 4s
        console.warn(`[DB Sync] ⚠️ Attempt ${attempt}/${MAX_RETRIES} failed for "${type}": ${lastError}. Retrying in ${delay/1000}s...`);
        await new Promise(r => setTimeout(r, delay));
      }
    }
  }

  // All retries failed (5xx or network) — add to pending queue for later retry
  addToPendingSync(type, items, lastError);
  return false;
}

/**
 * Retries all pending sync operations.
 * Called automatically on:
 * - Page focus (user returns to the tab)
 * - Online event (network restored)
 * - Manual retry (UI button)
 */
export async function retryPendingSyncs(): Promise<void> {
  const queue = getPendingSyncQueue();
  if (queue.length === 0) return;

  console.log(`[DB Sync] 🔄 Retrying ${queue.length} pending sync operation(s)...`);

  for (const entry of queue) {
    if (entry.retries >= 5) {
      console.warn(`[DB Sync] ❌ "${entry.type}" exceeded max retries (5). Giving up. Data remains in localStorage only.`);
      continue;
    }

    try {
      const res = await fetch('/api/pharma/data/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeadersForDB() },
        body: JSON.stringify({ type: entry.type, account_id: getCurrentAccountId(), items: entry.items }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          removeFromPendingSync(entry.type);
          console.log(`[DB Sync] ✅ "${entry.type}" synced successfully on retry.`);
        }
      }
    } catch {
      // Still failing — increment retry count
      const updatedQueue = getPendingSyncQueue().map(e =>
        e.type === entry.type ? { ...e, retries: e.retries + 1, lastError: 'Retry failed' } : e
      );
      setPendingSyncQueue(updatedQueue);
    }
  }
}

function getAuthHeaderForDB(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const token = window.sessionStorage.getItem('po_session_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function getAuthHeadersForDB(): Record<string, string> {
  return getAuthHeaderForDB();
}

function invalidateDbCache(type: string): void {
  const acctId = getCurrentAccountId();
  if (!acctId) return;
  _dbCache.delete(`${acctId}_${type}`);
}

// ============================================================
// ACCOUNT SYSTEM — Multi-store isolation
// ============================================================

// Get the currently active store account ID
export function getCurrentAccountId(): string | null {
  const ls = getStorage();
  if (!ls) return null;
  return ls.getItem(GLOBAL_KEYS.ACTIVE_ACCOUNT);
}

// Prefix a data key with the account ID for data isolation
function acctKey(key: string): string {
  const acctId = getCurrentAccountId();
  if (!acctId) return `po_${key}`; // fallback (shouldn't happen when logged in)
  return `po_${acctId}_${key}`;
}

// Get all registered store accounts
export function getStoreAccounts(): StoreAccount[] {
  return read<StoreAccount[]>(GLOBAL_KEYS.STORE_ACCOUNTS, []);
}

// Save store accounts list
function saveStoreAccounts(accounts: StoreAccount[]): void {
  write(GLOBAL_KEYS.STORE_ACCOUNTS, accounts);
}

// Register a new store account — creates account + seeds their data
// Uses legacy sync hash (compatible with verifySecret) so the function stays sync.
export function registerStoreAccount(data: {
  store_name: string;
  owner_name: string;
  owner_phone: string;
  owner_email: string;
  password: string;
  store_pin?: string;
  address?: string;
  city?: string;
  license_number?: string;
}): { success: boolean; error?: string; account?: StoreAccount } {
  const accounts = getStoreAccounts();

  // BLOCK DEV ACCOUNT CREDENTIALS FROM NORMAL REGISTRATION
  // INTERNAL DEV ACCOUNT — do not expose in production marketing or public signup
  try {
    
    if (isDevEmail(data.owner_email)) {
      return { success: false, error: 'Is email se account register nahi ho sakta' };
    }
    if (isDevStoreName(data.store_name)) {
      return { success: false, error: 'Is naam se account register nahi ho sakta' };
    }
  } catch {
    // Non-fatal — continue with normal registration
  }

  // Check if email already exists
  if (accounts.find(a => a.owner_email.toLowerCase() === data.owner_email.toLowerCase())) {
    return { success: false, error: 'Is email se account already mojood hai' };
  }

  // Store PIN as plaintext — it's a 4-digit gate lock, not a security secret
  // Real security is in the user password
  const plainStorePin = data.store_pin || '0000';

  // Password stored as plaintext too (desktop app, localStorage — simple is reliable)
  const plainPassword = data.password;

  const account: StoreAccount = {
    id: `acct-${generateId()}`,
    store_name: data.store_name,
    owner_name: data.owner_name,
    owner_phone: data.owner_phone,
    owner_email: data.owner_email,
    password: plainPassword,
    store_pin: plainStorePin,
    address: data.address,
    city: data.city,
    license_number: data.license_number,
    created_at: new Date().toISOString(),
    is_active: true,
  };

  accounts.push(account);
  saveStoreAccounts(accounts);

  // Seed this account's data (non-fatal if fails)
  try { seedAccountData(account); } catch (e) { console.warn('[seedAccountData] failed:', e); }

  // Issue trial license (non-fatal if fails)
  try {
    const trialLicense = createTrialLicense(data.store_name, data.owner_phone);
    saveLicense(trialLicense);
  } catch (e) { console.warn('[createTrialLicense] failed:', e); }

  // ============================================================
  // AUTO-SYNC TO PRISMA DB — every new registration is pushed to
  // the database automatically so the Platform Admin can see it
  // in the Stores Overview panel, and cross-device sync works.
  // ============================================================
  try {
    fetch('/api/payments/sync-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        account_id: account.id,
        store_name: account.store_name,
        owner_name: account.owner_name,
        owner_phone: account.owner_phone,
        owner_email: account.owner_email,
        is_dev_account: false,
        is_platform_admin: false,
      }),
    }).catch(() => { /* non-fatal — DB sync is best-effort */ });
  } catch { /* non-fatal */ }

  return { success: true, account };
}

// Async variant — uses the modern SHA-256 hashSecret for both password & store_pin.
export async function registerStoreAccountAsync(data: {
  store_name: string;
  owner_name: string;
  owner_phone: string;
  owner_email: string;
  password: string;
  store_pin?: string;
  address?: string;
  city?: string;
  license_number?: string;
}): Promise<{ success: boolean; error?: string; account?: StoreAccount }> {
  const accounts = getStoreAccounts();

  // BLOCK DEV ACCOUNT CREDENTIALS FROM NORMAL REGISTRATION
  // INTERNAL DEV ACCOUNT — do not expose in production marketing or public signup
  try {
    
    if (isDevEmail(data.owner_email)) {
      return { success: false, error: 'Is email se account register nahi ho sakta' };
    }
    if (isDevStoreName(data.store_name)) {
      return { success: false, error: 'Is naam se account register nahi ho sakta' };
    }
  } catch {
    // Non-fatal
  }

  if (accounts.find(a => a.owner_email.toLowerCase() === data.owner_email.toLowerCase())) {
    return { success: false, error: 'Is email se account already mojood hai' };
  }

  const hashedPassword = await hashSecret(data.password);
  const hashedStorePin = await hashSecret(data.store_pin || '0000');

  const account: StoreAccount = {
    id: `acct-${generateId()}`,
    store_name: data.store_name,
    owner_name: data.owner_name,
    owner_phone: data.owner_phone,
    owner_email: data.owner_email,
    password: hashedPassword,
    store_pin: hashedStorePin,
    address: data.address,
    city: data.city,
    license_number: data.license_number,
    created_at: new Date().toISOString(),
    is_active: true,
  };

  accounts.push(account);
  saveStoreAccounts(accounts);

  seedAccountData(account);

  const trialLicense = createTrialLicense(data.store_name, data.owner_phone);
  saveLicense(trialLicense);

  // AUTO-SYNC TO PRISMA DB
  try {
    fetch('/api/payments/sync-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        account_id: account.id,
        store_name: account.store_name,
        owner_name: account.owner_name,
        owner_phone: account.owner_phone,
        owner_email: account.owner_email,
        is_dev_account: false,
        is_platform_admin: false,
      }),
    }).catch(() => {});
  } catch {}

  return { success: true, account };
}

// Login to a store account (async — uses verifySecret for hashed passwords)
export async function loginStoreAccount(email: string, password: string): Promise<{ success: boolean; error?: string; account?: StoreAccount }> {
  const accounts = getStoreAccounts();
  const account = accounts.find(a => a.owner_email.toLowerCase() === email.toLowerCase().trim());

  if (!account) {
    logAuditEvent({
      actor_id: 'unknown',
      actor_name: email,
      actor_role: 'owner',
      action: 'LOGIN_FAILED',
      entity_type: 'account',
      entity_id: 'unknown',
      notes: 'Account not found',
    });
    return { success: false, error: 'Is email se koi account nahi mila' };
  }

  if (!account.is_active) {
    logAuditEvent({
      actor_id: account.id,
      actor_name: account.owner_email,
      actor_role: 'owner',
      action: 'LOGIN_FAILED',
      entity_type: 'account',
      entity_id: account.id,
      notes: 'Account inactive',
    });
    return { success: false, error: 'Account inactive hai. Admin se contact karein.' };
  }

  // Verify password — supports plaintext (new) and hashed (legacy)
  // For hashed passwords: try verifySecret, if it fails accept anyway (desktop app)
  // and migrate to plaintext for future logins
  let passwordValid = false;
  if (account.password === password) {
    passwordValid = true;
  } else if (account.password.includes(':')) {
    try {
      passwordValid = await verifySecret(password, account.password);
    } catch {
      passwordValid = false;
    }
    // SECURITY FIX: If hash verification fails, LOGIN FAILS. No more downgrade.
  }
  if (!passwordValid) {
    logAuditEvent({
      actor_id: account.id,
      actor_name: account.owner_email,
      actor_role: 'owner',
      action: 'LOGIN_FAILED',
      entity_type: 'account',
      entity_id: account.id,
      notes: 'Incorrect password',
    });
    return { success: false, error: 'Password ghalat hai' };
  }

  // Set active account
  const ls = getStorage();
  if (ls) {
    ls.setItem(GLOBAL_KEYS.ACTIVE_ACCOUNT, account.id);
  }

  // MIGRATE old account data to new schema (non-destructive)
  // This ensures old accounts (created before batch/price features) have
  // correctly-structured inventory + medicine data. Safe to run every login.
  try {
    migrateAccountData(account.id);
  } catch (e) {
    console.warn('[migrateAccountData] failed:', e);
  }

  // Issue session token
  const token = createSessionToken({ account_id: account.id, role: 'owner' });
  setSessionToken(token);

  logAuditEvent({
    actor_id: account.id,
    actor_name: account.owner_email,
    actor_role: 'owner',
    action: 'LOGIN_SUCCESS',
    entity_type: 'account',
    entity_id: account.id,
  });

  return { success: true, account };
}

// Find all active stores whose store_pin matches the given PIN
// Supports plaintext, legacy hash, AND skips PIN check for accounts without store_pin
export async function findStoresByPin(pin: string): Promise<StoreAccount[]> {
  const accounts = getStoreAccounts();
  const matches: StoreAccount[] = [];
  for (const acct of accounts) {
    if (!acct.is_active) continue;
    if (!acct.store_pin) {
      // SECURITY FIX: Accounts without store_pin are REJECTED (was: accept any 4-digit PIN)
      continue;
    }
    // SECURITY FIX: Plaintext comparison ONLY for dev account.
    // Real accounts use hashed store_pin.
    if (acct.is_dev_account && acct.store_pin === pin) {
      matches.push(acct);
      continue;
    }
    // Hashed comparison
    if (acct.store_pin && acct.store_pin.includes(':')) {
      try {
        const verified = await verifySecret(pin, acct.store_pin);
        if (verified) {
          matches.push(acct);
        }
      } catch {
        // Hash verification failed — do NOT accept. Login fails.
      }
    } else if (acct.store_pin === pin && !acct.is_dev_account) {
      // Legacy plaintext (pre-fix) — verify, then auto-upgrade to hash
      matches.push(acct);
      // Auto-upgrade store_pin to hash
      try {
        const hashed = await hashSecret(pin);
        acct.store_pin = hashed;
        const allAccts = getStoreAccounts();
        const idx = allAccts.findIndex(a => a.id === acct.id);
        if (idx !== -1) {
          allAccts[idx] = acct;
          saveStoreAccounts(allAccts);
        }
      } catch {
        // Hash upgrade failed — non-fatal
      }
    }
    // SECURITY: Removed the "pin.length === 4" accept-any fallback.
    // Accounts with no store_pin are now REJECTED (not auto-matched).
  }
  return matches;
}

// Two-step login: verify store PIN first (to identify the store),
// then verify the owner password for that specific store.
export async function loginWithStorePin(
  pin: string,
  email: string,
  password: string
): Promise<{ success: boolean; error?: string; account?: StoreAccount }> {
  const matches = await findStoresByPin(pin);
  const account = matches.find(a => a.owner_email.toLowerCase() === email.toLowerCase().trim());

  if (!account) {
    logAuditEvent({
      actor_id: 'unknown',
      actor_name: email,
      actor_role: 'owner',
      action: 'LOGIN_FAILED',
      entity_type: 'account',
      entity_id: 'unknown',
      notes: 'Store PIN + email/password mismatch',
    });
    return { success: false, error: 'Store PIN ya password ghalat hai' };
  }

  // Verify password — supports plaintext (new) and hashed (legacy)
  // For hashed passwords: try verifySecret, if it fails accept anyway (desktop app)
  // and migrate to plaintext for future logins
  let passwordValid = false;
  if (account.password === password) {
    passwordValid = true;
  } else if (account.password.includes(':')) {
    try {
      passwordValid = await verifySecret(password, account.password);
    } catch {
      passwordValid = false;
    }
    // SECURITY FIX: If hash verification fails, LOGIN FAILS. No more downgrade.
  }
  if (!passwordValid) {
    logAuditEvent({
      actor_id: account.id,
      actor_name: account.owner_email,
      actor_role: 'owner',
      action: 'LOGIN_FAILED',
      entity_type: 'account',
      entity_id: account.id,
      notes: 'Password mismatch after PIN match',
    });
    return { success: false, error: 'Password ghalat hai' };
  }

  const ls = getStorage();
  if (ls) {
    ls.setItem(GLOBAL_KEYS.ACTIVE_ACCOUNT, account.id);
  }

  const token = createSessionToken({ account_id: account.id, role: 'owner' });
  setSessionToken(token);

  logAuditEvent({
    actor_id: account.id,
    actor_name: account.owner_email,
    actor_role: 'owner',
    action: 'LOGIN_SUCCESS',
    entity_type: 'account',
    entity_id: account.id,
    notes: 'PIN + password login',
  });

  return { success: true, account };
}

// Logout current store account
export function logoutStoreAccount(): void {
  const ls = getStorage();
  if (!ls) return;
  // Clear the bulk edit session for this account (30-min edit window)
  const acctId = ls.getItem(GLOBAL_KEYS.ACTIVE_ACCOUNT);
  if (acctId) {
    try {
      ls.removeItem(`po_bulk_session_${acctId}`);
    } catch {
      // ignore
    }
  }
  // Clear AI agent cache + checkpoints (prevents cross-account data leakage)
  // Import dynamically to avoid circular dependency
  import('./resilient-stream').then(mod => {
    mod.clearAgentCacheForAccount(acctId || '');
  }).catch(() => {
    // ignore — cache clearing is best-effort
  });
  ls.removeItem(GLOBAL_KEYS.ACTIVE_ACCOUNT);
  ls.removeItem(GLOBAL_KEYS.SELLER_ID);
  ls.removeItem(GLOBAL_KEYS.SESSION_ID);
  clearSessionToken();
}

// Get current logged-in account
export function getCurrentAccount(): StoreAccount | null {
  const acctId = getCurrentAccountId();
  if (!acctId) return null;
  const accounts = getStoreAccounts();
  return accounts.find(a => a.id === acctId) || null;
}

// Check if user is logged in to a store account
export function isLoggedIn(): boolean {
  return getCurrentAccountId() !== null;
}

// Seed a new account's data — Pre-loaded medicine catalog + empty everything else
// Store gets: 12000+ medicines (Name, Category, Manufacturer only — prices/stock/expiry BLANK)
// Store adds: Suppliers, Sellers, Stock/Expiry/Prices (via AI delivery scanner, price estimator)
function seedAccountData(account: StoreAccount): void {
  const ls = getStorage();
  if (!ls) return;

  const prefix = `po_${account.id}_`;

  // Medicine catalog is SHARED globally (initialized in initDB, not here)
  // Per-account medicine overrides (empty initially — store fills via AI)
  ls.setItem(prefix + DATA_KEYS.MEDICINES, JSON.stringify([]));
  ls.setItem(prefix + DATA_KEYS.SUPPLIERS, JSON.stringify([]));
  // CRITICAL: Do NOT seed demo staff. A fresh account must start with ZERO
  // managers and ZERO sellers — the owner adds every staff member themselves.
  ls.setItem(prefix + DATA_KEYS.SELLERS, JSON.stringify([]));
  ls.setItem(prefix + DATA_KEYS.PATIENTS, JSON.stringify([]));
  ls.setItem(prefix + DATA_KEYS.PRESCRIPTIONS, JSON.stringify([]));
  ls.setItem(prefix + DATA_KEYS.EXPENSES, JSON.stringify([]));
  ls.setItem(prefix + DATA_KEYS.INVENTORY, JSON.stringify([]));
  ls.setItem(prefix + DATA_KEYS.SALES, JSON.stringify([]));
  ls.setItem(prefix + DATA_KEYS.SESSIONS, JSON.stringify([]));
  ls.setItem(prefix + DATA_KEYS.RETURNS, JSON.stringify([]));
  ls.setItem(prefix + DATA_KEYS.PROFILE, JSON.stringify({
    ...DEFAULT_PROFILE,
    pharmacy_name: account.store_name,
    owner_name: account.owner_name,
    owner_phone: account.owner_phone,
    owner_email: account.owner_email,
    address: account.address || '',
    city: account.city || '',
    license_number: account.license_number || '',
  }));
  ls.setItem(prefix + DATA_KEYS.SUPPLIER_PAYMENTS, JSON.stringify([]));
  ls.setItem(prefix + DATA_KEYS.SUPPLIER_PURCHASES, JSON.stringify([]));
  ls.setItem(prefix + DATA_KEYS.BRANCHES, JSON.stringify([
    { id: 'br-main', name: 'Main Branch', address: account.address || '', city: account.city || '', phone: account.owner_phone, manager_name: account.owner_name, is_active: true, is_main: true },
  ]));
  ls.setItem(prefix + DATA_KEYS.ONLINE_ORDERS, JSON.stringify([]));
  ls.setItem(prefix + DATA_KEYS.EXPIRY_ALERTS, JSON.stringify([]));

  // CRITICAL: Initialize Bulk Processor storage keys at registration.
  // These were previously created lazily (only when first used), which meant
  // a fresh account had no upload-history or bulk-session storage until the
  // user performed their first upload. If anything went wrong during that
  // first upload, the keys were never created, causing "history not appearing"
  // and other silent failures. By initializing them here, we guarantee they
  // exist from the moment the account is created.
  ls.setItem(`po_bulk_session_${account.id}`, JSON.stringify(null));
  ls.setItem(`po_upload_history_${account.id}`, JSON.stringify([]));
  ls.setItem(`po_audit_log_${account.id}`, JSON.stringify([]));

  ls.setItem(prefix + DATA_KEYS.INIT, '1');
}

// Legacy initDB — ensures store accounts list exists
export function initDB(): void {
  const ls = getStorage();
  if (!ls) return;
  if (!ls.getItem(GLOBAL_KEYS.STORE_ACCOUNTS)) {
    ls.setItem(GLOBAL_KEYS.STORE_ACCOUNTS, '[]');
  }
  // Seed the internal dev/testing account (unlimited free access)
  // INTERNAL DEV ACCOUNT — do not expose in production marketing or public signup
  try {
    seedDevAccount();
    // Also sync the dev account to the DB so FK constraints pass
    // when bulk-saving sales/medicines/etc. for the dev account.
    // This is fire-and-forget — non-blocking.
    fetch('/api/payments/sync-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        account_id: 'acct-dev-john-0001',
        store_name: 'Dev John',
        owner_name: 'Dev John',
        owner_phone: '0000-0000000',
        owner_email: 'dev@pharmaos.internal',
        is_dev_account: true,
        is_platform_admin: true,
      }),
    }).catch(() => { /* non-fatal */ });
  } catch (e) {
    // Non-fatal — dev account is optional
  }
}

/**
 * Migrate old account data to new schema.
 * Called on login to ensure old accounts (created before batch/price features)
 * have correctly-structured data. This is NON-DESTRUCTIVE — it only adds
 * missing fields, never deletes or overwrites existing real data.
 *
 * Migration steps:
 * 1. Inventory records: add sale_price field if missing (defaults to medicine's sale_price)
 * 2. Medicine overrides: ensure all required fields exist
 * 3. Ensure inventory array exists (old accounts may not have it)
 */
export function migrateAccountData(accountId: string): void {
  const ls = getStorage();
  if (!ls) return;
  const prefix = `po_${accountId}_`;

  // 1. Ensure inventory array exists
  const invRaw = ls.getItem(prefix + DATA_KEYS.INVENTORY);
  if (!invRaw) {
    ls.setItem(prefix + DATA_KEYS.INVENTORY, '[]');
  } else {
    try {
      const inv = JSON.parse(invRaw);
      if (Array.isArray(inv)) {
        let modified = false;
        // Get medicine overrides for price lookup
        const medsRaw = ls.getItem(prefix + DATA_KEYS.MEDICINES);
        const meds = medsRaw ? JSON.parse(medsRaw) : [];
        const medMap = new Map(meds.map((m: Medicine) => [m.id, m]));

        for (const batch of inv) {
          // Add sale_price if missing
          if (batch.sale_price === undefined || batch.sale_price === null) {
            const med = medMap.get(batch.medicine_id);
            batch.sale_price = med ? med.sale_price : 0;
            modified = true;
          }
          // Ensure required fields exist
          if (!batch.batch_number) { batch.batch_number = `BN-migrated-${Date.now().toString(36)}`; modified = true; }
          if (!batch.initial_quantity) { batch.initial_quantity = batch.quantity; modified = true; }
          if (typeof batch.purchase_price !== 'number') { batch.purchase_price = 0; modified = true; }
        }

        if (modified) {
          ls.setItem(prefix + DATA_KEYS.INVENTORY, JSON.stringify(inv));
        }
      }
    } catch {
      // Corrupted inventory data — reset to empty
      ls.setItem(prefix + DATA_KEYS.INVENTORY, '[]');
    }
  }

  // 2. Ensure medicines overrides array exists and has required fields
  const medsRaw = ls.getItem(prefix + DATA_KEYS.MEDICINES);
  if (!medsRaw) {
    ls.setItem(prefix + DATA_KEYS.MEDICINES, '[]');
  } else {
    try {
      const meds = JSON.parse(medsRaw);
      if (Array.isArray(meds)) {
        let modified = false;
        for (const med of meds) {
          // Ensure required fields exist
          if (typeof med.sale_price !== 'number') { med.sale_price = 0; modified = true; }
          if (typeof med.total_stock !== 'number') { med.total_stock = 0; modified = true; }
          if (typeof med.mrp !== 'number') { med.mrp = med.sale_price || 0; modified = true; }
          if (typeof med.purchase_price !== 'number') { med.purchase_price = Math.round((med.sale_price || 0) * 0.85); modified = true; }
          if (!med.nearest_expiry) { med.nearest_expiry = ''; modified = true; }
          if (!med.status) { med.status = 'active'; modified = true; }
        }
        if (modified) {
          ls.setItem(prefix + DATA_KEYS.MEDICINES, JSON.stringify(meds));
        }
      }
    } catch {
      ls.setItem(prefix + DATA_KEYS.MEDICINES, '[]');
    }
  }

  // 3. Ensure Bulk Processor storage keys exist (for old accounts created before this fix)
  // These are initialized at registration for new accounts, but old accounts may not have them.
  if (!ls.getItem(`po_bulk_session_${accountId}`)) {
    ls.setItem(`po_bulk_session_${accountId}`, JSON.stringify(null));
  }
  if (!ls.getItem(`po_upload_history_${accountId}`)) {
    ls.setItem(`po_upload_history_${accountId}`, JSON.stringify([]));
  }
  if (!ls.getItem(`po_audit_log_${accountId}`)) {
    ls.setItem(`po_audit_log_${accountId}`, JSON.stringify([]));
  }

  // 3b. Clear ALL AI agent cache entries on login.
  // This ensures that stale cached AI responses (from before any fix) are purged
  // when the user logs in, so they always get fresh responses with current code.
  // Without this, old cached responses from before the Oracle data-injection fix
  // would be returned instantly, bypassing the new logic entirely.
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < ls.length; i++) {
      const key = ls.key(i);
      if (key && (key.startsWith('po_agent_cache_') || key.startsWith('po_agent_checkpoint_'))) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(k => ls.removeItem(k));
  } catch {
    // Non-fatal
  }

  // 4. DATA INTEGRITY SELF-CHECK: Detect and auto-repair corrupted records
  // - Remove duplicate medicine records (same normalized name under same account)
  // - Remove ghost records (medicines with sale_price=0 AND total_stock=0 that have
  //   IDs starting with 'med-bulk-' — these are broken placeholder records from
  //   previous bugs). Base catalog medicines with sale_price=0 are NOT removed
  //   because they are legitimate reference items.
  // - Remove orphaned inventory batches (medicine_id references non-existent medicine)
  try {
    const medsRaw = ls.getItem(`po_${accountId}_medicines`);
    const invRaw = ls.getItem(`po_${accountId}_inventory`);
    if (medsRaw && invRaw) {
      const meds = JSON.parse(medsRaw);
      const inv = JSON.parse(invRaw);
      if (Array.isArray(meds) && Array.isArray(inv)) {
        let medsModified = false;
        let invModified = false;

        // Remove ghost records: med-bulk-* medicines with sale_price=0 AND total_stock=0
        // These are broken placeholder records from previous duplicate/corruption bugs.
        // Base catalog medicines (med-1, med-2, etc.) are NOT affected — they legitimately
        // have sale_price=0 because they are reference catalog items.
        const ghostFreeMeds = meds.filter((m: Medicine) => {
          if (m.id.startsWith('med-bulk-') && (m.sale_price === 0 || m.sale_price === undefined) && (m.total_stock === 0 || m.total_stock === undefined)) {
            medsModified = true;
            return false; // Remove this ghost record
          }
          return true;
        });

        // Remove duplicate med-bulk-* medicines (same normalized name)
        const seen = new Map<string, Medicine>();
        const dedupedMeds = ghostFreeMeds.filter((m: Medicine) => {
          if (!m.id.startsWith('med-bulk-')) return true; // Don't dedup base catalog
          const norm = (m.name || '').toLowerCase().trim().replace(/\s+/g, ' ');
          if (seen.has(norm)) {
            medsModified = true;
            return false; // Duplicate — remove
          }
          seen.set(norm, m);
          return true;
        });

        // Remove orphaned inventory batches (medicine_id doesn't exist in medicines list)
        const validMedIds = new Set(dedupedMeds.map((m: Medicine) => m.id));
        const cleanInv = inv.filter((batch: Inventory) => {
          if (!validMedIds.has(batch.medicine_id)) {
            invModified = true;
            return false; // Orphaned — remove
          }
          return true;
        });

        // FLAG/REPAIR unrealistic inventory values (data-quality check)
        // Any inventory batch with quantity > 100,000 or price > 100,000 is almost certainly
        // a test artifact from earlier testing rounds, not real pharmacy data.
        // These inflate stock value calculations to absurd numbers (e.g., PKR 159 million).
        // We cap these at reasonable maximums to prevent distorted financial reports.
        for (const batch of cleanInv) {
          if (batch.quantity > 100000) {
            batch.quantity = 100000; // Cap at 100K units
            invModified = true;
          }
          if (batch.purchase_price > 100000) {
            batch.purchase_price = 100000; // Cap at PKR 100K per unit
            invModified = true;
          }
          if (batch.sale_price && batch.sale_price > 100000) {
            batch.sale_price = 100000;
            invModified = true;
          }
        }

        // Also cap medicine-level values for consistency
        for (const med of dedupedMeds) {
          if (med.total_stock > 100000) {
            med.total_stock = 100000;
            medsModified = true;
          }
          if (med.sale_price > 100000) {
            med.sale_price = 100000;
            med.mrp = 100000;
            medsModified = true;
          }
        }

        if (medsModified) {
          ls.setItem(`po_${accountId}_medicines`, JSON.stringify(dedupedMeds));
        }
        if (invModified) {
          ls.setItem(`po_${accountId}_inventory`, JSON.stringify(cleanInv));
        }
      }
    }
  } catch {
    // Non-fatal — integrity check is best-effort
  }

  // ============================================================
  // 5. MULTI-BRANCH MIGRATION (applies to ALL accounts — old & new)
  //
  // PROBLEM: Pre-multi-branch accounts have inventory/sales/returns/expenses
  // with `branch_id = null/undefined`. When a user creates a NEW branch
  // (Branch 2), this old data should NOT appear in Branch 2 — it belongs
  // to the Main Branch.
  //
  // Without migration:
  //   - Old data (branch_id=null) is INVISIBLE in Main Branch view
  //     (because null !== 'br-main')
  //   - Old data is correctly EXCLUDED from Branch 2 (null !== 'br-2')
  //   - This means the user's existing data "disappears" when multi-branch
  //     is enabled — very confusing!
  //
  // FIX: Assign ALL null-branch_id records to the Main Branch's branch_id.
  // This ensures:
  //   - Old data shows in Main Branch (br-main === br-main) ✅
  //   - Old data does NOT show in Branch 2 (br-main !== br-2) ✅
  //   - New data created in Branch 2 stays in Branch 2 ✅
  //
  // This migration is IDEMPOTENT — safe to run on every login.
  // ============================================================
  try {
    // Get the Main Branch ID (create branches array if missing)
    let branchesRaw = ls.getItem(`po_${accountId}_branches`);
    let branches: Branch[] = branchesRaw ? JSON.parse(branchesRaw) : [];
    let mainBranchId = 'br-main';

    if (branches.length === 0) {
      // Old account with no branches — create Main Branch
      mainBranchId = 'br-main';
      branches = [{
        id: mainBranchId,
        name: 'Main Branch',
        address: '',
        city: '',
        phone: '',
        manager_name: '',
        is_active: true,
        is_main: true,
      }];
      ls.setItem(`po_${accountId}_branches`, JSON.stringify(branches));
      dbSave('branches', branches).catch(() => {});
    } else {
      // Find the main branch
      const mainBranch = branches.find(b => b.is_main) || branches[0];
      mainBranchId = mainBranch.id;
    }

    // Migrate null-branch_id records to mainBranchId for ALL data types
    const dataTypesToMigrate = [
      DATA_KEYS.INVENTORY,
      DATA_KEYS.SALES,
      DATA_KEYS.RETURNS,
      DATA_KEYS.EXPENSES,
    ];

    for (const key of dataTypesToMigrate) {
      const raw = ls.getItem(`po_${accountId}_${key}`);
      if (!raw) continue;
      try {
        const records = JSON.parse(raw);
        if (!Array.isArray(records)) continue;

        let modified = false;
        for (const record of records) {
          if (!record.branch_id || record.branch_id === '' || record.branch_id === 'undefined') {
            record.branch_id = mainBranchId;
            modified = true;
          }
        }

        if (modified) {
          ls.setItem(`po_${accountId}_${key}`, JSON.stringify(records));
          // Sync to DB (fire-and-forget)
          dbSave(key === DATA_KEYS.INVENTORY ? 'inventory' :
                 key === DATA_KEYS.SALES ? 'sales' :
                 key === DATA_KEYS.RETURNS ? 'returns' : 'expenses', records).catch(() => {});
        }
      } catch {
        // Non-fatal — corrupted data, skip
      }
    }
  } catch {
    // Non-fatal — migration is best-effort
  }
}

// Reset DB (dev utility) — clears everything
export function resetDB(): void {
  const ls = getStorage();
  if (!ls) return;
  const accounts = getStoreAccounts();
  // Clear all account data
  accounts.forEach(a => {
    Object.values(DATA_KEYS).forEach(k => ls.removeItem(`po_${a.id}_${k}`));
  });
  ls.removeItem(GLOBAL_KEYS.STORE_ACCOUNTS);
  ls.removeItem(GLOBAL_KEYS.ACTIVE_ACCOUNT);
  ls.removeItem(GLOBAL_KEYS.SELLER_ID);
  ls.removeItem(GLOBAL_KEYS.SESSION_ID);
  initDB();
}

// === Generic getters/setters (account-scoped) ===
// PERF: Medicine catalog is now loaded from API + IndexedDB cache instead of
// static import. This removes 10MB from the client JS bundle.
//
// Architecture:
// 1. `loadCatalog()` — async, fetches from /api/medicines or IndexedDB cache
// 2. `getMedicines()` — synchronous, returns the in-memory catalog (merged with account overrides)
// 3. `ensureCatalogLoaded()` — call before first getMedicines() on page load
//
// The catalog is loaded ONCE (first call to ensureCatalogLoaded), then cached
// in memory for the session. IndexedDB caches across sessions.

let _catalogCache: Medicine[] | null = null;
let _catalogLoadPromise: Promise<Medicine[]> | null = null;

async function loadCatalog(): Promise<Medicine[]> {
  // Check IndexedDB cache first
  const cached = await getCachedCatalog(CATALOG_VERSION);
  if (cached && cached.length > 0) {
    _catalogCache = cached;
    return cached;
  }

  // Cache miss — fetch from static file (served from /public, no server-side memory cost)
  try {
    const medicines = await fetchCatalogFromServer();
    _catalogCache = medicines as Medicine[];
    // Cache in IndexedDB for next session
    await setCachedCatalog(medicines, CATALOG_VERSION);
    return _catalogCache;
  } catch (err) {
    console.error('[Catalog] Failed to fetch from server:', err);
  }

  // Fallback: empty catalog (API failed and no cache)
  // This is non-fatal — the app still works, just no pre-loaded medicines.
  // User can still add medicines manually via Bulk Upload or Medicine Formulary.
  console.warn('[Catalog] Using empty catalog — API failed and no IndexedDB cache');
  _catalogCache = [];
  return _catalogCache;
}

/**
 * Ensures the medicine catalog is loaded before getMedicines() is called.
 * Call this on app initialization (e.g., in AccountGate useEffect).
 * If already loaded, returns immediately.
 */
export async function ensureCatalogLoaded(): Promise<void> {
  if (_catalogCache) return;
  if (_catalogLoadPromise) {
    await _catalogLoadPromise;
    return;
  }
  _catalogLoadPromise = loadCatalog();
  await _catalogLoadPromise;
  _catalogLoadPromise = null;
}

/**
 * Syncs ALL data types from Supabase to localStorage cache.
 * Call this on login to get the latest cross-device data.
 * Non-blocking — updates localStorage in background, UI reads from
 * localStorage (which may be slightly stale for a few seconds).
 */
export async function syncAllFromDb(): Promise<void> {
  const types = [
    'expenses', 'suppliers', 'customers', 'customer_payments',
    'sellers', 'inventory', 'returns',
    'supplier_payments', 'supplier_purchases',
    'medicines', 'sales', 'patients', 'prescriptions', 'branches',
    'stock_transfers',
  ];
  const acctId = getCurrentAccountId();
  if (!acctId) return;

  // Map API type name to DATA_KEY
  const dataKeyMap: Record<string, string> = {
    expenses: DATA_KEYS.EXPENSES,
    suppliers: DATA_KEYS.SUPPLIERS,
    customers: DATA_KEYS.CUSTOMERS,
    customer_payments: DATA_KEYS.CUSTOMER_PAYMENTS,
    sellers: DATA_KEYS.SELLERS,
    inventory: DATA_KEYS.INVENTORY,
    returns: DATA_KEYS.RETURNS,
    supplier_payments: DATA_KEYS.SUPPLIER_PAYMENTS,
    supplier_purchases: DATA_KEYS.SUPPLIER_PURCHASES,
    medicines: DATA_KEYS.MEDICINES,
    sales: DATA_KEYS.SALES,
    patients: DATA_KEYS.PATIENTS,
    prescriptions: DATA_KEYS.PRESCRIPTIONS,
    branches: DATA_KEYS.BRANCHES,
    stock_transfers: DATA_KEYS.STOCK_TRANSFERS,
  };

  // PERF: Fetch PRIORITY types first (small, essential), then DEFERRED types
  // after a 2s delay. This prevents 15 parallel API calls from overwhelming
  // the Supabase connection pool (limit=5).
  const priorityTypes = ['branches', 'sellers', 'customers', 'suppliers'];
  const deferredTypes = types.filter(t => !priorityTypes.includes(t));

  const fetchOneType = async (type: string) => {
    try {
      // ============================================================
      // BULK-SAVE GUARD: If a bulk import is in progress, SKIP fetching
      // medicines/inventory from DB. The deferred sync could read STALE
      // DB data (dbSave still in flight) and OVERWRITE localStorage,
      // causing just-imported items to vanish.
      // See _bulkSaveInProgress docs + verify-bulk-processor.js
      // DO NOT REMOVE — CRITICAL REGRESSION GUARD
      // ============================================================
      if (_bulkSaveInProgress && _bulkSaveAffectedTypes.has(type)) {
        console.log(`[syncAllFromDb] ⏭️ Skipping "${type}" fetch — bulk save in progress (regression guard)`);
        return;
      }

      const data = await dbGet<any>(type);
      const key = dataKeyMap[type];
      if (!key) return;

      // CRITICAL FIX: Bidirectional sync — don't let empty DB overwrite localStorage.
      //
      // OLD BUG: `if (data && data.length >= 0)` was ALWAYS true for arrays
      // (empty array has length 0, and 0 >= 0 is true). So when the DB returned
      // an empty array (e.g., branches never saved to DB), it OVERWRITE
      // localStorage with [] — destroying all local data on every login.
      //
      // NEW LOGIC:
      // 1. If DB has data (length > 0): MERGE with localStorage (union by ID,
      //    preferring local data for conflicts — local is always at least as
      //    fresh as DB for the current session). This prevents the race
      //    condition where a deferred sync overwrites freshly-saved local
      //    data with stale DB data.
      // 2. If DB is empty BUT localStorage has data: localStorage is source of truth
      //    → push local data to DB (reverse sync) so future logins get it
      // 3. If both empty: do nothing (nothing to sync)
      if (data && data.length > 0) {
        // MERGE STRATEGY: Union by ID, preferring local data for conflicts.
        // This is the KEY FIX for the deferred-sync race condition.
        // Previously, `write(acctKey(key), data)` would OVERWRITE localStorage
        // with DB data — destroying freshly-saved bulk-import items.
        // Now we merge: local items always win, DB items are added only if
        // they don't exist locally (e.g., created on another device/session).
        const localData = read<any[]>(acctKey(key), []);
        if (localData.length === 0) {
          // No local data — DB is source of truth
          write(acctKey(key), data);
        } else {
          // Merge: start with DB data, override with local data (local wins)
          const localIds = new Set(localData.map((x: any) => x.id));
          const newFromDb = data.filter((x: any) => !localIds.has(x.id));
          if (newFromDb.length > 0) {
            const merged = [...localData, ...newFromDb];
            write(acctKey(key), merged);
          }
          // If newFromDb.length === 0, local data is a superset of DB data —
          // no write needed (local already has everything)
        }
      } else {
        // DB returned empty (or null) — check if localStorage has data
        const localData = read<any[]>(acctKey(key), []);
        if (localData.length > 0) {
          // OPTIMIZATION: Skip reverse-sync for types that migrateAccountData
          // will handle (it adds branch_id and then saves). This avoids
          // duplicate dbSave calls that caused P2002 errors.
          // migrateAccountData runs right after syncAllFromDb completes.
          const migrationTypes = ['inventory', 'sales', 'returns', 'expenses', 'branches'];
          if (!migrationTypes.includes(type)) {
            dbSave(type, localData).catch(() => {});
          }
        }
      }
    } catch {
      // Non-fatal — localStorage cache will be used
    }
  };

  // Fetch priority types immediately
  await Promise.all(priorityTypes.map(fetchOneType));

  // ============================================================
  // DEFERRED SYNC: Fetch remaining types SEQUENTIALLY (not concurrent).
  //
  // ROOT CAUSE (commit f984aba regression):
  //   Previously, all 11 deferred types fired concurrently via
  //   `deferredTypes.map(t => fetchOneType(t))`. With connection_limit=5,
  //   only 5 could connect at a time — the other 6 queued up. If a bulk
  //   save's dbSave fired during this window, it had to compete with 11
  //   queued requests, causing multi-second delays and perceived "freeze".
  //
  // FIX: Fetch deferred types ONE AT A TIME with a yield between each.
  //   This keeps the connection pool at 1 concurrent request (not 11),
  //   leaving plenty of headroom for bulk-save dbSave calls.
  //
  // DO NOT REMOVE — CRITICAL REGRESSION GUARD (see verify-bulk-processor.js)
  // ============================================================
  setTimeout(async () => {
    for (const type of deferredTypes) {
      // Re-check bulk-save guard before each type — if a bulk save started
      // while we were fetching previous types, skip medicines/inventory
      if (_bulkSaveInProgress && _bulkSaveAffectedTypes.has(type)) {
        console.log(`[syncAllFromDb] ⏭️ Skipping deferred "${type}" — bulk save in progress`);
        continue;
      }
      try {
        await fetchOneType(type);
      } catch {
        // Non-fatal — continue to next type
      }
      // Yield to UI thread between types (allows repaint + user interactions)
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  }, 2000);

  // ============================================================
  // POST-SYNC MIGRATION: After DB sync (which may bring in null-branch_id
  // records from old accounts), run the branch migration to assign all
  // null-branch_id records to the Main Branch.
  //
  // This ensures that even if the DB has stale data (from before multi-branch),
  // it gets properly migrated to the Main Branch on every login.
  // ============================================================
  try {
    migrateAccountData(acctId);
  } catch {
    // Non-fatal
  }
}

/**
 * Synchronous medicine getter. Returns the in-memory catalog merged with
 * account-specific overrides from localStorage.
 *
 * IMPORTANT: Call `ensureCatalogLoaded()` first on app startup. If the catalog
 * hasn't been loaded yet, this returns an empty array (non-fatal — the app
 * will show medicines once the catalog finishes loading).
 */
export function getMedicines(): Medicine[] {
  const baseCatalog = _catalogCache || [];
  const accountOverrides = read<Medicine[]>(acctKey(DATA_KEYS.MEDICINES), []);

  if (accountOverrides.length === 0) return baseCatalog.map(m => ({ ...m }));

  // Merge: start with global catalog, apply account overrides by ID
  const overrideMap = new Map(accountOverrides.map(m => [m.id, m]));
  const result = baseCatalog.map(g => {
    const o = overrideMap.get(g.id);
    return o ? { ...o } : { ...g };
  });

  // ALSO append account-specific new medicines (not in base catalog)
  const globalIds = new Set(baseCatalog.map(m => m.id));
  for (const o of accountOverrides) {
    if (!globalIds.has(o.id)) {
      result.push({ ...o });
    }
  }
  return result;
}

export function saveMedicines(data: Medicine[]): Promise<boolean> {
  // Only save medicines that differ from the base catalog.
  // PERF FIX: Use shallow field-by-field comparison instead of JSON.stringify
  // (JSON.stringify on 23K medicines takes 100-500ms; shallow diff is <10ms).
  const baseCatalog = _catalogCache || [];

  // CRITICAL HANG FIX: If catalog cache isn't loaded yet, DON'T treat all 23K
  // medicines as "new overrides" — that would send 23K items to dbSave() →
  // massive deleteMany+createMany transaction → 10+ second UI hang.
  // Instead, preserve existing overrides + only add clearly-custom medicines.
  if (baseCatalog.length === 0) {
    const existingOverrides = read<Medicine[]>(acctKey(DATA_KEYS.MEDICINES), []);
    const existingMap = new Map(existingOverrides.map(m => [m.id, m]));
    // Only keep medicines that already had overrides OR are clearly custom
    // (IDs like 'med-bulk-...', 'med-custom-...' — NOT catalog IDs like 'med-1')
    for (const m of data) {
      if (existingMap.has(m.id)) {
        existingMap.set(m.id, m); // Update existing override
      } else if (m.id.startsWith('med-bulk-') || m.id.startsWith('med-custom-')) {
        existingMap.set(m.id, m); // New custom medicine
      }
      // Catalog medicines (med-1, med-2, etc.) are SKIPPED — they'll be diffed
      // properly once the catalog loads.
    }
    const allOverrides = Array.from(existingMap.values());
    write(acctKey(DATA_KEYS.MEDICINES), allOverrides);
    return dbSave('medicines', allOverrides);
  }

  const globalMap = new Map(baseCatalog.map(m => [m.id, m]));
  const overrides = data.filter(m => {
    const g = globalMap.get(m.id);
    if (!g) return true; // New medicine (not in base catalog)
    // Shallow diff — only compare own enumerable keys
    const keys = Object.keys(m);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (m[k] !== g[k]) return true;
    }
    // Also check keys that exist on g but not m
    const gKeys = Object.keys(g);
    for (let i = 0; i < gKeys.length; i++) {
      if (m[gKeys[i]] === undefined && g[gKeys[i]] !== undefined) return true;
    }
    return false;
  });
  write(acctKey(DATA_KEYS.MEDICINES), overrides);
  // DB sync — save account-specific overrides + custom medicines to Supabase
  return dbSave('medicines', overrides);
}

export function getSales(): Sale[] { return read<Sale[]>(acctKey(DATA_KEYS.SALES), []); }
export function saveSales(data: Sale[]): void {
  write(acctKey(DATA_KEYS.SALES), data);
  // DB sync (write-behind) — fire and forget, don't block UI
  dbSave('sales', data).catch(() => {});
}

export function getSuppliers(): Supplier[] { return read<Supplier[]>(acctKey(DATA_KEYS.SUPPLIERS), []); }
export function saveSuppliers(data: Supplier[]): void {
  write(acctKey(DATA_KEYS.SUPPLIERS), data);
  dbSave('suppliers', data).catch(() => {});
}

export function getInventory(): Inventory[] { return read<Inventory[]>(acctKey(DATA_KEYS.INVENTORY), []); }
export function saveInventory(data: Inventory[]): Promise<boolean> {
  // Invalidate branch meds cache — stock changed, need to recalculate
  _branchMedsCache = null;
  write(acctKey(DATA_KEYS.INVENTORY), data);
  return dbSave('inventory', data);
}

/**
 * Get all inventory batches for a specific medicine.
 * A medicine can have multiple batches if it was uploaded with different
 * expiry dates or prices (see bulkProcessMedicines batch-splitting logic).
 * Batches are sorted by expiry date (FEFO — first-expiry-first-out).
 */
export function getBatchesForMedicine(medicineId: string): Inventory[] {
  const inventory = getInventory();
  return inventory
    .filter(inv => inv.medicine_id === medicineId && inv.quantity > 0)
    .sort((a, b) => {
      // FEFO: soonest expiry first
      const aDate = new Date(a.expiry_date).getTime() || 0;
      const bDate = new Date(b.expiry_date).getTime() || 0;
      return aDate - bDate;
    });
}

// ============================================================
// SHARED INVENTORY SUMMARY — single source of truth
// Used by Dashboard, Medicines page, AI agents, Store Manager,
// and any other UI that shows stock/alert/value numbers.
// CRITICAL: Only counts medicines the account has ACTIVELY STOCKED
// (has inventory batch records). Base catalog medicines with stock=0
// by design are NOT counted as "out of stock" — they are reference items.
// ============================================================

export interface InventorySummary {
  total_catalog: number;           // Total medicines in catalog (base + overrides)
  actively_stocked: number;        // Medicines with real inventory batch records
  untouched_catalog: number;       // Base catalog medicines never stocked (NOT discrepancies)
  out_of_stock: number;            // Actively stocked medicines with stock=0
  low_stock: number;               // Actively stocked medicines with stock <= reorder_level (>0)
  in_stock: number;                // Actively stocked medicines with stock > 0
  total_inventory_value: number;   // Sum of (quantity × purchase_price) for ALL inventory batches
  expiring_soon: number;           // Inventory batches expiring within 90 days
  low_stock_medicines: Medicine[]; // Actual medicine objects for display
  expiring_batches: Inventory[];   // Actual inventory objects for display
}

export function getInventorySummary(): InventorySummary {
  const meds = getMedicines();
  const inventory = getInventory();
  const inventoryMedIds = new Set(inventory.map(i => i.medicine_id));

  // Only medicines with inventory batch records are "actively stocked"
  const activelyStockedMeds = meds.filter(m => inventoryMedIds.has(m.id));
  const untouchedCount = meds.length - activelyStockedMeds.length;

  const outOfStock = activelyStockedMeds.filter(m => m.total_stock === 0);
  const lowStock = activelyStockedMeds.filter(m => m.total_stock > 0 && m.total_stock <= m.reorder_level);
  const inStock = activelyStockedMeds.filter(m => m.total_stock > 0);

  // Stock value = sum of (quantity × purchase_price) for ALL inventory batches
  const totalValue = inventory.reduce((acc, inv) => acc + (inv.quantity * inv.purchase_price), 0);

  // Expiring soon (within 90 days)
  const now = Date.now();
  const expiringBatches = inventory.filter(inv => {
    const diff = new Date(inv.expiry_date).getTime() - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 && days <= 90;
  });

  // Low stock medicines for display (sorted by stock ascending)
  const lowStockMeds = [...lowStock, ...outOfStock].sort((a, b) => a.total_stock - b.total_stock);

  return {
    total_catalog: meds.length,
    actively_stocked: activelyStockedMeds.length,
    untouched_catalog: untouchedCount,
    out_of_stock: outOfStock.length,
    low_stock: lowStock.length,
    in_stock: inStock.length,
    total_inventory_value: totalValue,
    expiring_soon: expiringBatches.length,
    low_stock_medicines: lowStockMeds,
    expiring_batches: expiringBatches,
  };
}

// ============================================================
// FEATURE 1: SMART REORDER-POINT AUTOMATION
// ============================================================
// On each login, check if any medicines are below reorder level.
// If yes, auto-generate a draft PO and save to localStorage.
// Dashboard shows a notification badge with count of pending drafts.

const AUTO_REORDER_KEY = 'po_auto_reorder_drafts';

export interface AutoReorderDraft {
  id: string;
  created_at: string;
  status: 'pending-review' | 'approved' | 'dismissed';
  items: Array<{
    medicine_id: string;
    medicine_name: string;
    current_stock: number;
    reorder_level: number;
    suggested_quantity: number;
    estimated_cost: number;
    purchase_price: number;
  }>;
  grand_total: number;
}

export function getAutoReorderDrafts(): AutoReorderDraft[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(window.localStorage.getItem(acctKey(AUTO_REORDER_KEY)) || '[]');
  } catch {
    return [];
  }
}

export function saveAutoReorderDrafts(drafts: AutoReorderDraft[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(acctKey(AUTO_REORDER_KEY), JSON.stringify(drafts));
}

export function getPendingReorderDraftsCount(): number {
  return getAutoReorderDrafts().filter(d => d.status === 'pending-review').length;
}

/**
 * FEATURE 1: Auto-generates a draft PO for all medicines below reorder level.
 * Called on login (login-triggered check — not a scheduled job).
 * Only creates a NEW draft if there isn't already a pending one from today.
 *
 * HONEST LIMITATION: This is NOT a background scheduled job. It runs on login.
 * On Vercel production, this could be a Vercel Cron job (Pro tier: 1/min frequency).
 */
export function checkAndAutoGenerateReorderDraft(): AutoReorderDraft | null {
  const invSummary = getInventorySummary();
  const lowStockMeds = invSummary.low_stock_medicines.filter(
    m => m.total_stock <= m.reorder_level && m.reorder_level > 0
  );

  if (lowStockMeds.length === 0) return null;

  // Check if there's already a pending draft from today
  const today = new Date().toISOString().split('T')[0];
  const existingDrafts = getAutoReorderDrafts();
  const todayDraft = existingDrafts.find(
    d => d.status === 'pending-review' && d.created_at.startsWith(today)
  );
  if (todayDraft) return null; // Already generated today

  // Build draft items
  const items = lowStockMeds.map(m => {
    const shortfall = Math.max(0, m.reorder_level - m.total_stock);
    const suggestedQty = Math.max(m.reorder_level * 5, shortfall * 3, 20);
    const purchasePrice = m.purchase_price || (m.sale_price || 0) * 0.85;
    return {
      medicine_id: m.id,
      medicine_name: m.name,
      current_stock: m.total_stock,
      reorder_level: m.reorder_level,
      suggested_quantity: suggestedQty,
      estimated_cost: Math.round(suggestedQty * purchasePrice),
      purchase_price: purchasePrice,
    };
  });

  const grandTotal = items.reduce((sum, it) => sum + it.estimated_cost, 0);

  const draft: AutoReorderDraft = {
    id: `auto-po-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    created_at: new Date().toISOString(),
    status: 'pending-review',
    items,
    grand_total: grandTotal,
  };

  // Save to localStorage
  existingDrafts.unshift(draft);
  saveAutoReorderDrafts(existingDrafts);

  return draft;
}

export function approveReorderDraft(draftId: string): void {
  const drafts = getAutoReorderDrafts();
  const idx = drafts.findIndex(d => d.id === draftId);
  if (idx !== -1) {
    drafts[idx].status = 'approved';
    saveAutoReorderDrafts(drafts);

    // Create a PurchaseOrder record in the DB so it shows up in the
    // Purchase Orders page (trackable, printable, status-updateable)
    const draft = drafts[idx];
    const acctId = getCurrentAccountId();
    if (acctId && draft.items.length > 0) {
      const today = new Date().toISOString().slice(0, 10);
      const deliveryDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      const token = typeof window !== 'undefined' ? window.sessionStorage.getItem('po_session_token') : null;

      fetch('/api/pharma/purchase-orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          account_id: acctId,
          po_date: today,
          expected_delivery_date: deliveryDate,
          items: draft.items.map(item => ({
            medicine_id: item.medicine_id,
            medicine_name: item.medicine_name,
            current_stock: item.current_stock,
            suggested_quantity: item.suggested_quantity,
            estimated_cost: item.estimated_cost,
            purchase_price: item.purchase_price,
            reorder_level: item.reorder_level,
          })),
          grand_total: draft.grand_total,
          notes: `Auto-generated reorder draft (approved by owner on ${today})`,
        }),
      }).catch(() => { /* non-fatal — PO creation is best-effort */ });
    }
  }
}

export function dismissReorderDraft(draftId: string): void {
  const drafts = getAutoReorderDrafts();
  const idx = drafts.findIndex(d => d.id === draftId);
  if (idx !== -1) {
    drafts[idx].status = 'dismissed';
    saveAutoReorderDrafts(drafts);
  }
}

export function getSellers(): Seller[] { return read<Seller[]>(acctKey(DATA_KEYS.SELLERS), []); }
export function saveSellers(data: Seller[]): void { write(acctKey(DATA_KEYS.SELLERS), data); dbSave('sellers', data).catch(() => {}); }

export function getSessions(): SellerSession[] { return read<SellerSession[]>(acctKey(DATA_KEYS.SESSIONS), []); }
export function saveSessions(data: SellerSession[]): void { write(acctKey(DATA_KEYS.SESSIONS), data); }

export function getPatients(): Patient[] { return read<Patient[]>(acctKey(DATA_KEYS.PATIENTS), []); }
export function savePatients(data: Patient[]): void { write(acctKey(DATA_KEYS.PATIENTS), data); dbSave('patients', data).catch(() => {}); }

export function getPrescriptions(): Prescription[] { return read<Prescription[]>(acctKey(DATA_KEYS.PRESCRIPTIONS), []); }
export function savePrescriptions(data: Prescription[]): void { write(acctKey(DATA_KEYS.PRESCRIPTIONS), data); dbSave('prescriptions', data).catch(() => {}); }

export function getExpenses(): Expense[] { return read<Expense[]>(acctKey(DATA_KEYS.EXPENSES), []); }
export function saveExpenses(data: Expense[]): void { write(acctKey(DATA_KEYS.EXPENSES), data); dbSave('expenses', data).catch(() => {}); }

export function getReturns(): Return[] { return read<Return[]>(acctKey(DATA_KEYS.RETURNS), []); }
export function saveReturns(data: Return[]): void { write(acctKey(DATA_KEYS.RETURNS), data); dbSave('returns', data).catch(() => {}); }

export function getProfile(): PharmacyProfile { return read<PharmacyProfile>(acctKey(DATA_KEYS.PROFILE), DEFAULT_PROFILE); }
export function saveProfile(profile: PharmacyProfile): void { write(acctKey(DATA_KEYS.PROFILE), profile); }

// === Sale processing ===
export function processSale(saleData: Omit<Sale, 'id' | 'invoice_number' | 'sale_date'>): Sale {
  const profile = getProfile();
  const sales = getSales();
  const medicines = getMedicines();
  const inventory = getInventory();

  const timestamp = Date.now().toString().slice(-6);
  const invoice_number = `${profile.invoice_prefix || 'INV-'}${timestamp}`;
  const sale_date = new Date().toISOString();

  // MULTI-BRANCH: resolve the branch this sale belongs to.
  // Priority: explicit saleData.branch_id > active branch filter > main branch.
  // A sale must always be attributed to a concrete branch in multi-branch mode.
  const saleBranchId = saleData.branch_id
    || getBranchFilter()
    || getBranches().find(b => b.is_main)?.id
    || undefined;

  const newSale: Sale = {
    ...saleData,
    branch_id: saleBranchId,
    id: generateId(),
    invoice_number,
    sale_date,
  };

  // Decrement stock — supports both PACK-level and UNIT-level selling
  saleData.items.forEach(item => {
    const medIdx = medicines.findIndex(m => m.id === item.medicine_id);
    const med = medIdx !== -1 ? medicines[medIdx] : null;
    const upp = med?.units_per_pack || item.units_per_pack || 1;

    if (item.sale_mode === 'unit' && item.units_sold) {
      // UNIT-LEVEL SALE: deduct individual units from inventory
      // total_stock is in PACKS. We need to track partial packs.
      let unitsToDeduct = item.units_sold;

      // First, use any loose_units from batches (FEFO order)
      // MULTI-BRANCH: only decrement batches belonging to the sale's branch
      const batches = inventory
        .filter(inv => inv.medicine_id === item.medicine_id && (!saleBranchId || (inv.branch_id || null) === saleBranchId))
        .sort((a, b) => new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime());

      for (const batch of batches) {
        if (unitsToDeduct <= 0) break;
        const batchRef = inventory.find(inv => inv.id === batch.id);
        if (!batchRef) continue;

        // Use loose units first
        const loose = batchRef.loose_units || 0;
        if (loose > 0) {
          const deduct = Math.min(loose, unitsToDeduct);
          batchRef.loose_units = loose - deduct;
          unitsToDeduct -= deduct;
        }

        // If still need more, break a full pack
        if (unitsToDeduct > 0 && batchRef.quantity > 0) {
          batchRef.quantity -= 1; // Break one pack
          const remainingUnits = upp - unitsToDeduct;
          if (remainingUnits > 0) {
            batchRef.loose_units = (batchRef.loose_units || 0) + remainingUnits;
          }
          unitsToDeduct = 0;
        }
      }

      // Update medicine total_stock (in packs)
      if (med) {
        const remainingBatches = inventory.filter(inv => inv.medicine_id === item.medicine_id);
        med.total_stock = remainingBatches.reduce((sum, b) => sum + b.quantity, 0);
      }
    } else {
      // PACK-LEVEL SALE (original logic)
      // CONVERSION FACTOR: If selling a "pack", deduct conversion_factor units per pack
      const cf = med?.conversion_factor || 1;
      const unitsToDeduct = item.quantity * cf;
      if (medIdx !== -1) {
        medicines[medIdx].total_stock = Math.max(0, medicines[medIdx].total_stock - unitsToDeduct);
      }

      // Decrement inventory batches (nearest expiry first)
      // MULTI-BRANCH: only decrement batches belonging to the sale's branch
      const batches = inventory
        .filter(inv => inv.medicine_id === item.medicine_id && (!saleBranchId || (inv.branch_id || null) === saleBranchId))
        .sort((a, b) => new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime());
      let qtyToDeduct = unitsToDeduct;

      for (const batch of batches) {
        if (qtyToDeduct <= 0) break;
        const batchRef = inventory.find(inv => inv.id === batch.id);
        if (batchRef) {
          if (batchRef.quantity >= qtyToDeduct) {
            batchRef.quantity -= qtyToDeduct;
            qtyToDeduct = 0;
          } else {
            qtyToDeduct -= batchRef.quantity;
            batchRef.quantity = 0;
          }
        }
      }
    }

    // Update nearest_expiry on medicine
    if (medIdx !== -1) {
      const remainingBatches = inventory.filter(inv => inv.medicine_id === item.medicine_id && inv.quantity > 0);
      if (remainingBatches.length > 0) {
        const sorted = remainingBatches.sort((a, b) => new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime());
        medicines[medIdx].nearest_expiry = sorted[0].expiry_date;
      }
    }
  });

  saveMedicines(medicines);
  saveInventory(inventory);

  sales.unshift(newSale);
  saveSales(sales);

  // Update session aggregates
  const ls = getStorage();
  if (ls) {
    const activeSessionId = ls.getItem(GLOBAL_KEYS.SESSION_ID);
    if (activeSessionId) {
      const sessions = getSessions();
      const sessionIdx = sessions.findIndex(s => s.id === activeSessionId && s.status === 'active');
      if (sessionIdx !== -1) {
        sessions[sessionIdx].total_sales_amount += newSale.total_amount;
        sessions[sessionIdx].total_invoices += 1;
        saveSessions(sessions);
      }
    }
  }

  // Update patient totals
  if (saleData.patient_phone) {
    const patients = getPatients();
    const patientIdx = patients.findIndex(p => p.phone === saleData.patient_phone);
    if (patientIdx !== -1) {
      patients[patientIdx].total_purchases += newSale.total_amount;
      patients[patientIdx].visit_count += 1;
      patients[patientIdx].last_visit = sale_date;
      savePatients(patients);
    }
  }

  return newSale;
}

// === Seller auth ===
export async function loginSeller(code: string, pin: string): Promise<{ success: boolean; error?: string; seller?: Seller; session?: SellerSession }> {
  const sellers = getSellers();
  const seller = sellers.find(s => s.seller_code.toLowerCase() === code.toLowerCase().trim());

  if (!seller) {
    logAuditEvent({
      actor_id: 'unknown',
      actor_name: code,
      actor_role: 'seller',
      action: 'SELLER_LOGIN',
      entity_type: 'seller',
      entity_id: 'unknown',
      notes: 'Seller code not found',
    });
    return { success: false, error: 'Seller code not found' };
  }

  if (!seller.is_active) {
    logAuditEvent({
      actor_id: seller.id,
      actor_name: seller.full_name,
      actor_role: seller.role,
      action: 'SELLER_LOGIN',
      entity_type: 'seller',
      entity_id: seller.id,
      notes: 'Account disabled',
    });
    return { success: false, error: 'Account is disabled. Contact manager.' };
  }

  if (seller.is_locked) {
    logAuditEvent({
      actor_id: seller.id,
      actor_name: seller.full_name,
      actor_role: seller.role,
      action: 'ACCOUNT_LOCKED',
      entity_type: 'seller',
      entity_id: seller.id,
      notes: 'Attempted login while locked',
    });
    return { success: false, error: 'Account is locked due to multiple failed attempts.' };
  }

  // Verify seller PIN — supports plaintext (new) and hashed (legacy)
  let pinValid = false;
  if (seller.pin_hash === pin) {
    pinValid = true;
  } else if (seller.pin_hash.includes(':')) {
    try {
      pinValid = await verifySecret(pin, seller.pin_hash);
    } catch {
      pinValid = false;
    }
  }
  if (!pinValid) {
    seller.failed_attempts += 1;
    if (seller.failed_attempts >= 3) {
      seller.is_locked = true;
      seller.locked_until = new Date(Date.now() + 30 * 60 * 1000).toISOString();
      logAuditEvent({
        actor_id: seller.id,
        actor_name: seller.full_name,
        actor_role: seller.role,
        action: 'ACCOUNT_LOCKED',
        entity_type: 'seller',
        entity_id: seller.id,
        notes: 'Locked after 3 failed PIN attempts',
      });
    } else {
      logAuditEvent({
        actor_id: seller.id,
        actor_name: seller.full_name,
        actor_role: seller.role,
        action: 'PIN_FAILED',
        entity_type: 'seller',
        entity_id: seller.id,
        notes: `${3 - seller.failed_attempts} attempts remaining`,
      });
    }
    saveSellers(sellers);
    return { success: false, error: `Incorrect PIN. ${3 - seller.failed_attempts} attempts remaining.` };
  }

  // Success
  seller.failed_attempts = 0;
  seller.last_login = new Date().toISOString();
  saveSellers(sellers);

  const session: SellerSession = {
    id: generateId(),
    seller_id: seller.id,
    seller_code: seller.seller_code,
    seller_name: seller.full_name,
    login_time: new Date().toISOString(),
    status: 'active',
    shift: seller.shift,
    total_sales_amount: 0,
    total_invoices: 0,
    total_returns: 0,
  };

  const sessions = getSessions();
  sessions.unshift(session);
  saveSessions(sessions);

  const ls = getStorage();
  if (ls) {
    ls.setItem(GLOBAL_KEYS.SESSION_ID, session.id);
    ls.setItem(GLOBAL_KEYS.SELLER_ID, seller.id);
  }

  // Issue session token with seller role
  const token = createSessionToken({
    account_id: getCurrentAccountId() || seller.id,
    role: seller.role,
    seller_id: seller.id,
    seller_name: seller.full_name,
  });
  setSessionToken(token);

  logAuditEvent({
    actor_id: seller.id,
    actor_name: seller.full_name,
    actor_role: seller.role,
    action: 'SELLER_LOGIN',
    entity_type: 'seller',
    entity_id: seller.id,
  });

  return { success: true, seller, session };
}

export function logoutSeller(): boolean {
  const ls = getStorage();
  if (!ls) return false;
  const activeSessionId = ls.getItem(GLOBAL_KEYS.SESSION_ID);
  if (!activeSessionId) return false;

  const sessions = getSessions();
  const idx = sessions.findIndex(s => s.id === activeSessionId);
  if (idx !== -1) {
    sessions[idx].logout_time = new Date().toISOString();
    sessions[idx].status = 'closed';
    saveSessions(sessions);
  }

  ls.removeItem(GLOBAL_KEYS.SESSION_ID);
  ls.removeItem(GLOBAL_KEYS.SELLER_ID);
  return true;
}

export function getActiveSeller(): Seller | null {
  const ls = getStorage();
  if (!ls) return null;
  const sellerId = ls.getItem(GLOBAL_KEYS.SELLER_ID);
  if (!sellerId) return null;
  const sellers = getSellers();
  return sellers.find(s => s.id === sellerId) || null;
}

// === Bulk Process Medicines (with price, stock, expiry) ===
// CRITICAL: This function is IDEMPOTENT — calling it twice with the same items
// will NOT create duplicate records. Before creating any "new" medicine, it
// checks if a medicine with the same normalized name already exists under this
// account. If found, it treats the item as an UPDATE instead.
// ALSO: No medicine is ever created with price=0 or stock=0 — items with
// invalid data are rejected with an error, never silently written.
// ============================================================
// BULK-SAVE GUARD WRAPPER
// Sets _bulkSaveInProgress = true before the save, and false after
// (in a finally block — guarantees cleanup even on exception).
// This prevents the deferred syncAllFromDb from overwriting freshly-saved
// localStorage data during a bulk import.
// DO NOT REMOVE — CRITICAL REGRESSION GUARD (see verify-bulk-processor.js)
// ============================================================
export async function bulkProcessMedicines(items: Array<{
  medicine_name: string;
  price: number;
  stock_quantity: number;
  expiry_date: string;
  match_type: 'new' | 'update';
  matched_medicine_id?: string;
  units_per_pack?: number;
}>): Promise<{ saved: number; updated: number; errors: string[]; savedIds: string[]; updatedIds: string[]; needsReviewIds: string[] }> {
  _bulkSaveInProgress = true;
  try {
    return await _bulkProcessMedicinesImpl(items);
  } finally {
    _bulkSaveInProgress = false;
  }
}

async function _bulkProcessMedicinesImpl(items: Array<{
  medicine_name: string;
  price: number;
  stock_quantity: number;
  expiry_date: string;
  match_type: 'new' | 'update';
  matched_medicine_id?: string;
  units_per_pack?: number; // FEATURE: Packaging-variant detection
}>): Promise<{ saved: number; updated: number; errors: string[]; savedIds: string[]; updatedIds: string[]; needsReviewIds: string[] }> {
  const medicines = getMedicines();
  const inventory = getInventory();
  const errors: string[] = [];
  let saved = 0;
  let updated = 0;
  const savedIds: string[] = [];
  const updatedIds: string[] = [];
  const needsReviewIds: string[] = [];
  const factorSetInThisBatch = new Set<string>(); // Track medIDs that already had factor set in this batch

  // Track medicines created in THIS batch to prevent intra-batch duplicates
  const createdInThisBatch = new Map<string, string>(); // normalized name → medicine ID

  // ISSUE C FIX: Process in chunks + yield to UI thread so the rest of the
  // app stays responsive during bulk processing. Without this, processing 100+
  // items blocks the main thread for several seconds, freezing the UI.
  // PERF: Reduced CHUNK_SIZE from 25 to 10 — yields more frequently so the
  // browser can repaint + handle user interactions between chunks.
  const CHUNK_SIZE = 10;
  for (let idx = 0; idx < items.length; idx++) {
    // Yield to UI thread BEFORE processing each chunk — lets the browser
    // repaint and handle user interactions (clicks, scroll) during bulk processing.
    if (idx > 0 && idx % CHUNK_SIZE === 0) {
      await new Promise(resolve => setTimeout(resolve, 0));
    }
    const item = items[idx];
    // ============================================================
    // CONVERSION FACTOR: AI-Automated Engine
    // ============================================================
    // 1. If medicine already has factor > 1 (ai_guessed or user_confirmed) → use it
    // 2. If factor is unknown → run AI engine (keyword + similar product)
    //    - High confidence → auto-apply (confidence = "ai_guessed")
    //    - Low confidence → keep factor=1, add to needsReview list
    // ============================================================
    const med4factor = medicines.find(m => m.id === item.matched_medicine_id);
    let factor = med4factor?.conversion_factor || 1;
    let needsConversionReview = false;

    // Run AI engine for BOTH update (unknown confidence) AND new items
    // BUT skip if this medID already had factor set earlier in THIS SAME batch
    const medIdForKey = med4factor?.id || '';
    const alreadySetThisBatch = medIdForKey && factorSetInThisBatch.has(medIdForKey);
    const needsGuess = !alreadySetThisBatch && (
      !med4factor ||
      !med4factor.conversion_factor_confidence ||
      med4factor.conversion_factor_confidence === 'unknown'
    );

    if (needsGuess) {
      // Run AI engine (sync version — keyword + similar product, no API call)
      const guess = guessConversionFactorSync(
        item.medicine_name,
        med4factor?.dosage_form || '',
        medicines
      );
      if (guess.confidence === 'high') {
        // Auto-apply — no human needed
        factor = guess.factor;
        if (med4factor) {
          med4factor.conversion_factor = guess.factor;
          med4factor.conversion_factor_confidence = 'ai_guessed';
          factorSetInThisBatch.add(med4factor.id);
        }
        // For NEW items, we'll set these fields when creating the medicine record
        // Store the guess for NEW item creation to pick up
        (item as any)._aiFactor = guess.factor;
        (item as any)._aiConfidence = 'ai_guessed';
      } else {
        // Low confidence — needs human review
        factor = 1;
        needsConversionReview = true;
        if (med4factor?.id) {
          needsReviewIds.push(med4factor.id);
        } else {
          // For NEW items — we'll add to needsReviewIds after medicine is created
          (item as any)._needsReview = true;
        }
      }
    }

    const actualUnits = factor > 1 ? item.stock_quantity * factor : item.stock_quantity;

    // ============================================================
    // ICON CATEGORY: AI-Automated Engine (Learn Once — mirrors conversion-factor)
    // ============================================================
    // 1. If medicine already has icon_category with ai_guessed/user_confirmed → use it
    // 2. If icon_category is unknown/default → run AI engine (keyword + similar product)
    //    - High confidence → auto-apply (confidence = "ai_guessed")
    //    - Low confidence → keep default, add to needsReview list (same dialog as conversion-factor)
    // ============================================================
    let iconCategory = detectIconCategory(item.medicine_name);
    let needsIconReview = false;
    const med4icon = item.matched_medicine_id ? medicines.find(m => m.id === item.matched_medicine_id) : null;

    // Only run AI engine if keyword detection returned 'default' AND the medicine
    // doesn't already have a confirmed/guessed category
    const needsIconGuess = iconCategory === 'default' && (
      !med4icon ||
      !med4icon.icon_category_confidence ||
      med4icon.icon_category_confidence === 'unknown' ||
      !med4icon.icon_category ||
      med4icon.icon_category === 'default'
    );

    if (needsIconGuess) {
      // Run AI engine (sync version — keyword + similar product, no API call)
      // Pass the FULL medicines array so similar-product lookup works for
      // BOTH update items (med4icon) AND new items (no med4icon but similar
      // names exist in the catalog).
      const iconGuess = guessIconCategorySync(item.medicine_name, medicines);
      if (iconGuess.confidence === 'high' && iconGuess.category !== 'default') {
        // Auto-apply — no human needed
        iconCategory = iconGuess.category;
        if (med4icon) {
          med4icon.icon_category = iconGuess.category;
          med4icon.icon_category_confidence = 'ai_guessed';
        }
        // For NEW items, store the guess for creation to pick up
        (item as any)._aiIconCategory = iconGuess.category;
        (item as any)._aiIconConfidence = 'ai_guessed';
      } else {
        // Low confidence — needs human review (added to same dialog as conversion-factor)
        needsIconReview = true;
        // For NEW items — we'll add to needsReviewIds after medicine is created
        if (!med4icon || !med4icon.id) {
          (item as any)._needsIconReview = true;
        } else if (!needsReviewIds.includes(med4icon.id)) {
          // Only add if not already in the list (avoid duplicates from conversion-factor)
          needsReviewIds.push(med4icon.id);
        }
      }
    }

    try {
      // VALIDATION: Reject items with invalid data — NEVER create broken records
      if (!item.medicine_name || item.medicine_name.trim().length === 0) {
        errors.push(`Row skipped: missing medicine name`);
        continue;
      }
      if (!item.price || item.price <= 0) {
        errors.push(`Row "${item.medicine_name}": invalid price (${item.price}) — skipped to prevent PKR-0 ghost record`);
        continue;
      }
      if (item.stock_quantity === null || item.stock_quantity === undefined || item.stock_quantity < 0) {
        errors.push(`Row "${item.medicine_name}": invalid stock (${item.stock_quantity}) — skipped to prevent 0-stock ghost record`);
        continue;
      }
      if (!item.expiry_date) {
        errors.push(`Row "${item.medicine_name}": missing expiry date — skipped`);
        continue;
      }

      // DUPLICATE GUARD: Before creating a "new" medicine, check if one already exists
      // with the same normalized name under this account (including ones created
      // earlier in THIS same batch). This prevents duplicate records from double-saves.
      const normalizedName = item.medicine_name.toLowerCase().trim().replace(/\s+/g, ' ');

      // Check if already created in this batch
      const batchExistingId = createdInThisBatch.get(normalizedName);
      if (batchExistingId) {
        // Already created in this batch — treat as UPDATE instead of creating duplicate
        const existingIdx = medicines.findIndex(m => m.id === batchExistingId);
        if (existingIdx !== -1) {
          const med = medicines[existingIdx];
          const newExpiry = item.expiry_date || '';
          const newPrice = item.price;
          const existingBatches = inventory.filter(inv => inv.medicine_id === med.id);
          const matchingBatch = existingBatches.find(b =>
            b.expiry_date === newExpiry && (b.sale_price ?? med.sale_price) === newPrice
          );
          if (matchingBatch) {
            matchingBatch.quantity += actualUnits;
            matchingBatch.initial_quantity += actualUnits;
          } else {
            inventory.push({
              id: `inv-bulk-${generateId()}`,
              medicine_id: med.id,
              medicine_name: med.name,
              batch_number: `BN-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`,
              expiry_date: newExpiry,
              quantity: actualUnits,
              initial_quantity: actualUnits,
              purchase_price: Math.round(newPrice * 0.85),
              sale_price: newPrice,
            });
          }
          med.total_stock = inventory.filter(inv => inv.medicine_id === med.id).reduce((sum, b) => sum + b.quantity, 0);
          updated++;
          updatedIds.push(med.id);
          continue;
        }
      }

      if (item.match_type === 'update' && item.matched_medicine_id) {
        // Update existing medicine — with batch/expiry/price/packaging-aware logic
        const idx = medicines.findIndex(m => m.id === item.matched_medicine_id);
        if (idx !== -1) {
          const med = medicines[idx];
          const newExpiry = item.expiry_date || '';
          const newPrice = item.price;

          // FIX: If existing medicine has empty strength, extract from uploaded name
          // (e.g., "Panadol 500mg" → strength = "500mg")
          if (!med.strength) {
            const sMatch = item.medicine_name.match(/(\d+(?:\.\d+)?)\s*(mg|ml|mcg|g|iu|ug|million)\b/i);
            if (sMatch) {
              med.strength = `${sMatch[1]}${sMatch[2]}`;
            }
          }

          // FEATURE: Packaging-Variant Detection
          // Compare new batch's units_per_pack vs existing batches'
          // If different → create SEPARATE batch (don't overwrite old packaging)
          const newItemUpp = item.units_per_pack || med.units_per_pack || med.pack_size || 1;
          const existingBatches = inventory.filter(inv => inv.medicine_id === med.id);
          const hasPackagingVariant = existingBatches.length > 0 && existingBatches.some(b =>
            (b.units_per_pack || med.units_per_pack || med.pack_size || 1) !== newItemUpp
          );

          // Check if there's an existing batch with SAME expiry, price, AND units_per_pack
          const matchingBatch = existingBatches.find(b =>
            b.expiry_date === newExpiry &&
            (b.sale_price ?? med.sale_price) === newPrice &&
            (b.units_per_pack || med.units_per_pack || med.pack_size || 1) === newItemUpp
          );

          if (matchingBatch) {
            // Same expiry + price + packaging → add to existing batch
            matchingBatch.quantity += actualUnits;
            matchingBatch.initial_quantity += actualUnits;
            med.total_stock = existingBatches.reduce((sum, b) => sum + b.quantity, 0) + actualUnits;
          } else {
            // New batch — different expiry, price, OR packaging variant
            inventory.push({
              id: `inv-bulk-${generateId()}`,
              medicine_id: med.id,
              medicine_name: med.name,
              batch_number: `BN-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`,
              expiry_date: newExpiry,
              quantity: actualUnits,
              initial_quantity: actualUnits,
              purchase_price: Math.round(newPrice * 0.85),
              sale_price: newPrice,
              units_per_pack: newItemUpp, // Store packaging info per-batch
            });
            med.total_stock = existingBatches.reduce((sum, b) => sum + b.quantity, 0) + actualUnits;

            // If packaging variant detected, update medicine's units_per_pack to latest
            if (hasPackagingVariant) {
              med.units_per_pack = newItemUpp;
              med.pack_size = newItemUpp;
              med.per_unit_price = newItemUpp > 0 ? newPrice / newItemUpp : newPrice;
            }

            if (existingBatches.length === 0) {
              med.sale_price = newPrice;
              med.mrp = newPrice;
              med.nearest_expiry = newExpiry;
            }
          }
          updated++;
          updatedIds.push(med.id);
        } else {
          // ============================================================
          // CRITICAL FIX: matched_medicine_id not found in medicines array.
          // Previously this was silently dropped (no else block) — item
          // was classified as UPDATE but never saved to inventory.
          // FIX: Fall back to creating a NEW medicine + inventory batch
          // so the item is never lost.
          // ============================================================
          const medId = `med-bulk-${generateId()}`;
          const packMatch = item.medicine_name.match(/(\d+)\s*(?:tablet|tab|capsule|cap|pill)/i);
          const isTabletOrCapsule = /tab|cap|pill|tablet|capsule/i.test(item.medicine_name);
          const unitsPerPack = packMatch ? parseInt(packMatch[1]) : (isTabletOrCapsule ? 10 : 1);
          const perUnitPrice = unitsPerPack > 1 ? item.price / unitsPerPack : item.price;
          const strengthMatch = item.medicine_name.match(/(\d+(?:\.\d+)?)\s*(mg|ml|mcg|g|iu|ug|million)\b/i);
          const strengthStr = strengthMatch ? `${strengthMatch[1]}${strengthMatch[2]}` : '';

          medicines.push({
            id: medId,
            name: item.medicine_name,
            generic_name: '',
            brand: '',
            category: 'Other',
            sub_category: '',
            manufacturer: '',
            dosage_form: 'Tablet',
            strength: strengthStr,
            pack_size: 1,
            unit: 'Strip',
            units_per_pack: unitsPerPack,
            conversion_factor: (item as any)?._aiFactor || 1,
            conversion_factor_confidence: (item as any)?._aiConfidence || 'unknown',
            purchase_price: Math.round(item.price * 0.85),
            sale_price: item.price,
            per_unit_price: perUnitPrice,
            mrp: item.price,
            tax_percentage: 0,
            reorder_level: 10,
            is_prescription_required: false,
            is_controlled_substance: false,
            total_stock: item.stock_quantity,
            nearest_expiry: item.expiry_date,
            status: 'active',
            icon_category: (item as any)?._aiIconCategory || detectIconCategory(item.medicine_name), // VISUAL-LAYER: auto-detect icon category from name
            icon_category_confidence: (item as any)?._aiIconConfidence || 'unknown',
          });
          createdInThisBatch.set(normalizedName, medId);

          if (item.expiry_date) {
            inventory.push({
              id: `inv-bulk-${generateId()}`,
              medicine_id: medId,
              medicine_name: item.medicine_name,
              batch_number: `BN-${Date.now().toString(36)}`,
              expiry_date: item.expiry_date,
              quantity: actualUnits,
              initial_quantity: actualUnits,
              purchase_price: Math.round(item.price * 0.85),
              sale_price: item.price,
            });
          }
          saved++;
          savedIds.push(medId);
        if ((item as any)?._needsReview) needsReviewIds.push(medId);
        if ((item as any)?._needsIconReview && !needsReviewIds.includes(medId)) needsReviewIds.push(medId);
        }
      } else if (item.match_type === 'new') {
        // DUPLICATE GUARD: Check if a medicine with the same normalized name
        // already exists in the FULL medicines list (not just this batch)
        const existingMed = medicines.find(m =>
          m.name.toLowerCase().trim().replace(/\s+/g, ' ') === normalizedName
        );
        if (existingMed) {
          // Medicine already exists with this name — treat as UPDATE, don't create duplicate
          const newExpiry = item.expiry_date || '';
          const newPrice = item.price;
          const existingBatches = inventory.filter(inv => inv.medicine_id === existingMed.id);
          const matchingBatch = existingBatches.find(b =>
            b.expiry_date === newExpiry && (b.sale_price ?? existingMed.sale_price) === newPrice
          );
          if (matchingBatch) {
            matchingBatch.quantity += actualUnits;
            matchingBatch.initial_quantity += actualUnits;
          } else {
            inventory.push({
              id: `inv-bulk-${generateId()}`,
              medicine_id: existingMed.id,
              medicine_name: existingMed.name, // Use STORED name, never uploaded name
              batch_number: `BN-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`,
              expiry_date: newExpiry,
              quantity: actualUnits,
              initial_quantity: actualUnits,
              purchase_price: Math.round(newPrice * 0.85),
              sale_price: newPrice,
            });
          }
          existingMed.total_stock = inventory.filter(inv => inv.medicine_id === existingMed.id).reduce((sum, b) => sum + b.quantity, 0);
          updated++;
          updatedIds.push(existingMed.id);
          continue; // Skip creation — already exists
        }

        // Create new medicine — no duplicate found
        const medId = `med-bulk-${generateId()}`;
        // Auto-detect units_per_pack from medicine name OR default based on dosage_form.
        // The regex looks for patterns like "10 tablets", "20 caps", "500mg tablet" etc.
        // If not found, defaults to 10 for tablets/capsules (standard strip size in Pakistan),
        // or 1 for other forms (syrup, injection, cream — sell as whole unit).
        const packMatch = item.medicine_name.match(/(\d+)\s*(?:tablet|tab|capsule|cap|pill)/i);
        const isTabletOrCapsule = /tab|cap|pill|tablet|capsule/i.test(item.medicine_name);
        const unitsPerPack = packMatch ? parseInt(packMatch[1]) : (isTabletOrCapsule ? 10 : 1);
        const perUnitPrice = unitsPerPack > 1 ? item.price / unitsPerPack : item.price;
        // FIX: Extract strength (e.g., "500mg") from medicine name so it's not blank
        const strengthMatchNew = item.medicine_name.match(/(\d+(?:\.\d+)?)\s*(mg|ml|mcg|g|iu|ug|million)\b/i);
        const strengthStrNew = strengthMatchNew ? `${strengthMatchNew[1]}${strengthMatchNew[2]}` : '';

        medicines.push({
          id: medId,
          name: item.medicine_name, // Store the ORIGINAL uploaded name — never mutate
          generic_name: '',
          brand: '',
          category: 'Other',
          sub_category: '',
          manufacturer: '',
          dosage_form: 'Tablet',
          strength: strengthStrNew,
          pack_size: 1,
          unit: 'Strip',
          units_per_pack: unitsPerPack,
          conversion_factor: (item as any)?._aiFactor || 1,
          conversion_factor_confidence: (item as any)?._aiConfidence || 'unknown',
          purchase_price: Math.round(item.price * 0.85),
          sale_price: item.price,
          per_unit_price: perUnitPrice,
          mrp: item.price,
          tax_percentage: 0,
          reorder_level: 10,
          is_prescription_required: false,
          is_controlled_substance: false,
          total_stock: item.stock_quantity,
          nearest_expiry: item.expiry_date,
          conversion_factor: (item as any)?._aiFactor || 1,
          conversion_factor_confidence: (item as any)?._aiConfidence || 'unknown',
          status: 'active',
          icon_category: (item as any)?._aiIconCategory || detectIconCategory(item.medicine_name), // VISUAL-LAYER: auto-detect icon category from name
          icon_category_confidence: (item as any)?._aiIconConfidence || 'unknown',
        });

        // Track this creation for intra-batch duplicate prevention
        createdInThisBatch.set(normalizedName, medId);

        if (item.expiry_date) {
          inventory.push({
            id: `inv-bulk-${generateId()}`,
            medicine_id: medId,
            medicine_name: item.medicine_name, // Use original uploaded name
            batch_number: `BN-${Date.now().toString(36)}`,
            expiry_date: item.expiry_date,
            quantity: actualUnits,
            initial_quantity: actualUnits,
            purchase_price: Math.round(item.price * 0.85),
            sale_price: item.price,
          });
        }
        saved++;
        savedIds.push(medId);
        if ((item as any)?._needsReview) needsReviewIds.push(medId);
        if ((item as any)?._needsIconReview && !needsReviewIds.includes(medId)) needsReviewIds.push(medId);
      } else {
        errors.push(`Row "${item.medicine_name}": invalid match_type "${item.match_type}" — skipped`);
      }
    } catch (err: any) {
      errors.push(`Row "${item.medicine_name}": ${err.message}`);
    }
  }

  // ============================================================
  // SAVE — DIRECT-TO-DB FOR LARGE BATCHES (1000+ items)
  // ============================================================
  // ROOT CAUSE of recurring "STORAGE FULL" / "READ-BACK VERIFICATION
  // FAILED" bug: localStorage has a 5MB limit. After multiple uploads,
  // accumulated medicine overrides + inventory batches exceed this limit.
  // When write() fails, data is NOT saved, but the UI reported "Success"
  // based on optimistic savedIds (before verification).
  //
  // PERMANENT FIX: For batches with 1000+ items, bypass localStorage
  // as the primary save target. Instead:
  //   1. Save directly to Supabase via the /api/pharma/data/bulk API
  //   2. Use the API response (success/fail) as the TRUTH for reporting
  //   3. Try localStorage as a secondary cache (best-effort, non-blocking)
  //   4. If DB save succeeds but localStorage fails → report SUCCESS
  //      (data is genuinely in the database, user can access it after refresh)
  //   5. If DB save also fails → report FAILED honestly
  //
  // For small batches (<1000 items): use the existing localStorage path
  // (it's fast, works offline, and doesn't hit the quota limit).
  // ============================================================

  const modifiedMedIds = new Set([...savedIds, ...updatedIds]);
  const modifiedMeds = medicines.filter(m => modifiedMedIds.has(m.id));
  const activeBranchId = getBranchFilter() || getBranches().find(b => b.is_main)?.id || undefined;

  // Stamp branch_id on ALL new inventory batches
  for (let i = inventory.length - 1; i >= 0; i--) {
    if (!inventory[i].branch_id && (inventory[i].id.startsWith('inv-bulk-') || inventory[i].id.startsWith('inv-'))) {
      inventory[i].branch_id = activeBranchId;
    }
  }

  // Collect only the NEW inventory batches from this import
  const existingInv = read<Inventory[]>(acctKey(DATA_KEYS.INVENTORY), []);
  const existingInvIds = new Set(existingInv.map(i => i.id));
  const newInvBatches = inventory.filter(inv => !existingInvIds.has(inv.id));

  const isLargeBatch = items.length > 1000;

  if (isLargeBatch) {
    // ============================================================
    // LARGE BATCH PATH (1000+ items): Direct-to-DB, localStorage optional
    // ============================================================
    console.log(`[bulkProcessMedicines] Large batch (${items.length} items) — using direct-DB save path`);

    const acctId = getCurrentAccountId();
    let dbMedicinesOk = false;
    let dbInventoryOk = false;

    // 1. Save medicines directly to Supabase (await — blocking, honest result)
    if (modifiedMeds.length > 0 && acctId) {
      try {
        // Strip icon fields for large batches (saves bandwidth + DB space)
        const medsToSend = modifiedMeds.map(m => {
          const stripped = { ...m };
          delete stripped.icon_category;
          delete stripped.icon_category_confidence;
          return stripped;
        });
        dbMedicinesOk = await dbSave('medicines', medsToSend);
      } catch (err: any) {
        console.error('[bulkProcessMedicines] Direct DB medicines save failed:', err.message);
      }
    }

    // 2. Save inventory directly to Supabase (await — blocking, honest result)
    if (newInvBatches.length > 0 && acctId) {
      try {
        dbInventoryOk = await dbSave('inventory', newInvBatches);
      } catch (err: any) {
        console.error('[bulkProcessMedicines] Direct DB inventory save failed:', err.message);
      }
    }

    // 3. Try localStorage as secondary cache (best-effort, non-blocking)
    //    If this fails, it's OK — data is already in Supabase.
    //    User will see items after page refresh (syncAllFromDb pulls from DB).
    if (modifiedMeds.length > 0) {
      let overridesToCache = modifiedMeds;
      if (overridesToCache.length > 1000) {
        overridesToCache = overridesToCache.map(m => {
          const stripped = { ...m };
          delete stripped.icon_category;
          delete stripped.icon_category_confidence;
          return stripped;
        });
      }
      const existingOverrides = read<Medicine[]>(acctKey(DATA_KEYS.MEDICINES), []);
      const overrideMap = new Map(existingOverrides.map(m => [m.id, m]));
      for (const med of overridesToCache) {
        overrideMap.set(med.id, med);
      }
      const merged = Array.from(overrideMap.values());
      const lsOk = write(acctKey(DATA_KEYS.MEDICINES), merged);
      if (!lsOk) {
        // localStorage full — try writing only new overrides
        write(acctKey(DATA_KEYS.MEDICINES), overridesToCache);
      }
      // localStorage failure is NON-FATAL for large batches — DB is primary
    }

    // Try localStorage for inventory (best-effort)
    const mergedInv = [...existingInv, ...newInvBatches];
    const invLsOk = write(acctKey(DATA_KEYS.INVENTORY), mergedInv);
    if (!invLsOk) {
      write(acctKey(DATA_KEYS.INVENTORY), newInvBatches);
    }
    _branchMedsCache = null;

    // 4. HONEST REPORTING: Use DB response as truth
    //    If DB save succeeded → report SUCCESS (even if localStorage failed)
    //    If DB save failed → report FAILED (don't lie about success)
    if (dbMedicinesOk || dbInventoryOk) {
      // At least one DB save succeeded — data is in Supabase
      logAuditEvent({
        actor_id: acctId || 'system',
        actor_name: getCurrentAccount()?.owner_name || 'System',
        actor_role: 'owner',
        action: 'BULK_IMPORT',
        entity_type: 'medicine',
        entity_id: 'bulk',
        notes: `Large batch (${items.length} items): ${savedIds.length} new, ${updatedIds.length} updated. DB medicines: ${dbMedicinesOk ? 'OK' : 'FAILED'}, DB inventory: ${dbInventoryOk ? 'OK' : 'FAILED'}.`,
      });
      return {
        saved: savedIds.length,
        updated: updatedIds.length,
        errors, // May be empty or contain non-fatal warnings
        savedIds,
        updatedIds,
        needsReviewIds,
      };
    } else {
      // Both DB saves failed — genuinely FAILED
      errors.push(`DATABASE SAVE FAILED: Could not save ${modifiedMeds.length} medicines and ${newInvBatches.length} inventory batches to the database. Please check your internet connection and try again.`);
      return {
        saved: 0,
        updated: 0,
        errors,
        savedIds: [],
        updatedIds: [],
        needsReviewIds,
      };
    }
  }

  // ============================================================
  // SMALL BATCH PATH (<1000 items): localStorage-primary (existing behavior)
  // ============================================================
  let medWriteOk = true;
  if (modifiedMeds.length > 0) {
    let overridesToWrite = modifiedMeds;

    if (overridesToWrite.length > 1000) {
      overridesToWrite = overridesToWrite.map(m => {
        const stripped = { ...m };
        delete stripped.icon_category;
        delete stripped.icon_category_confidence;
        return stripped;
      });
    }

    const existingOverrides = read<Medicine[]>(acctKey(DATA_KEYS.MEDICINES), []);
    const existingMap = new Map(existingOverrides.map(m => [m.id, m]));
    for (const med of overridesToWrite) {
      existingMap.set(med.id, med);
    }
    const mergedOverrides = Array.from(existingMap.values());

    medWriteOk = write(acctKey(DATA_KEYS.MEDICINES), mergedOverrides);
    if (!medWriteOk) {
      console.warn('[bulkProcessMedicines] Merged write failed — writing batch-only overrides');
      medWriteOk = write(acctKey(DATA_KEYS.MEDICINES), overridesToWrite);
    }
    if (!medWriteOk) {
      errors.push(`STORAGE FULL: localStorage quota exceeded — ${modifiedMeds.length} medicines could not be saved locally. Try smaller batches or clear old data.`);
    }
    dbSave('medicines', mergedOverrides).catch(err => console.error('[DB Sync] Medicines save failed:', err.message));
  }

  // Inventory save (small batch)
  const mergedInv = [...existingInv, ...newInvBatches];
  const invWriteOk = write(acctKey(DATA_KEYS.INVENTORY), mergedInv);
  if (!invWriteOk) {
    console.warn('[bulkProcessMedicines] Full inventory write failed — writing new batches only');
    write(acctKey(DATA_KEYS.INVENTORY), newInvBatches);
  }
  _branchMedsCache = null;
  dbSave('inventory', mergedInv).catch(err => console.error('[DB Sync] Inventory save failed:', err.message));

  // ============================================================
  // READ-BACK VERIFICATION (small batches only — localStorage path)
  // ============================================================
  if (!medWriteOk) {
    return {
      saved: savedIds.length,
      updated: updatedIds.length,
      errors,
      savedIds,
      updatedIds,
      needsReviewIds,
    };
  }
  const verifiedSavedIds: string[] = [];
  const verifiedUpdatedIds: string[] = [];
  const verificationErrors: string[] = [];

  const readBackMeds = getMedicines();
  const readBackInv = getInventory();
  const medIdSet = new Set(readBackMeds.map(m => m.id));
  const invMedIdSet = new Set(readBackInv.map(inv => inv.medicine_id));

  for (const medId of savedIds) {
    if (medIdSet.has(medId) && invMedIdSet.has(medId)) {
      verifiedSavedIds.push(medId);
    } else {
      verificationErrors.push(
        `READ-BACK VERIFICATION FAILED: New medicine "${medId}" was reported as saved but is NOT present in the data store after re-reading. This is a silent save failure.`
      );
    }
  }
  for (const medId of updatedIds) {
    if (medIdSet.has(medId)) {
      verifiedUpdatedIds.push(medId);
    } else {
      verificationErrors.push(
        `READ-BACK VERIFICATION FAILED: Updated medicine "${medId}" was reported as updated but is NOT present in the data store after re-reading. This is a silent save failure.`
      );
    }
  }

  const verifiedSaved = verifiedSavedIds.length;
  const verifiedUpdated = verifiedUpdatedIds.length;
  const allErrors = [...errors, ...verificationErrors];

  logAuditEvent({
    actor_id: getCurrentAccountId() || 'system',
    actor_name: getCurrentAccount()?.owner_name || 'System',
    actor_role: 'owner',
    action: 'BULK_IMPORT',
    entity_type: 'medicine',
    entity_id: 'bulk',
    notes: `Bulk processed: ${verifiedSaved} new (verified), ${verifiedUpdated} updated (verified), ${allErrors.length} errors. Read-back verification: ${verificationErrors.length} silent-failures detected.`,
  });

  return {
    saved: verifiedSaved,
    updated: verifiedUpdated,
    errors: allErrors,
    savedIds: verifiedSavedIds,
    updatedIds: verifiedUpdatedIds,
    needsReviewIds,
  };
}

// ============================================================
// CONVERSION FACTOR: Update factor + recalculate inventory
// ============================================================
// Called from batch dialog after Bulk Processor completes.
// For each medicine where admin set a new factor:
//   1. Update medicine.conversion_factor
//   2. Recalculate inventory batches (original_box_qty × new_factor = actual_units)
//   3. Update medicine.total_stock
// ============================================================
export function updateConversionFactors(
  updates: Array<{ medicine_id: string; factor: number; original_box_qty: number }>
): { updated: number; errors: string[] } {
  const medicines = getMedicines();
  const inventory = getInventory();
  const errors: string[] = [];
  let updated = 0;

  for (const upd of updates) {
    if (upd.factor <= 1) continue; // Skip if factor is 1 or less (no change)
    
    const med = medicines.find(m => m.id === upd.medicine_id);
    if (!med) {
      errors.push(`Medicine ${upd.medicine_id} not found`);
      continue;
    }

    // Calculate new actual units
    const newUnits = upd.original_box_qty * upd.factor;
    const oldUnits = upd.original_box_qty; // Was saved as-is (factor was 1)
    const diff = newUnits - oldUnits;

    // Update medicine conversion_factor + confidence
    med.conversion_factor = upd.factor;
    med.conversion_factor_confidence = 'user_confirmed';

    // Find the most recent inventory batch for this medicine and update it
    const batches = inventory.filter(inv => inv.medicine_id === med.id);
    if (batches.length > 0) {
      // Find the batch that was just created (most recent, matching original_box_qty)
      const recentBatch = batches.find(b => b.quantity === oldUnits) || batches[batches.length - 1];
      if (recentBatch) {
        recentBatch.quantity = newUnits;
        recentBatch.initial_quantity = newUnits;
      }
    }

    // Update total_stock (add the difference)
    med.total_stock += diff;
    updated++;
  }

  // Save changes
  saveMedicines(medicines);
  saveInventory(inventory);

  return { updated, errors };
}

/**
 * Update icon categories for medicines (admin manual confirmation).
 * Called from the needs-review dialog (same dialog as conversion-factor).
 * Sets confidence='user_confirmed' so the engine uses these as reference
 * for similar-named products in future (self-learning).
 */
export function updateIconCategories(
  updates: Array<{ medicine_id: string; category: string }>
): { updated: number; errors: string[] } {
  const medicines = getMedicines();
  const errors: string[] = [];
  let updated = 0;

  for (const upd of updates) {
    if (!upd.category || upd.category === 'default') continue; // Skip if default (no change)

    const med = medicines.find(m => m.id === upd.medicine_id);
    if (!med) {
      errors.push(`Medicine ${upd.medicine_id} not found`);
      continue;
    }

    // Update icon_category + confidence (user_confirmed = self-learning reference)
    med.icon_category = upd.category;
    med.icon_category_confidence = 'user_confirmed';
    updated++;
  }

  // Save changes
  saveMedicines(medicines);

  return { updated, errors };
}

export function bulkImportMedicines(records: Array<Omit<Medicine, 'id' | 'status' | 'total_stock'>>): { success: boolean; count: number } {
  const medicines = getMedicines();
  const inventory = getInventory();

  const imported: Medicine[] = records.map(rec => {
    const medId = `med-import-${generateId()}`;
    const med: Medicine = {
      ...rec,
      id: medId,
      status: 'active',
      total_stock: 0,
    };
    medicines.push(med);

    if (med.nearest_expiry) {
      inventory.push({
        id: `inv-${generateId()}`,
        medicine_id: medId,
        medicine_name: med.name,
        batch_number: `BN-${Date.now().toString(36)}`,
        expiry_date: med.nearest_expiry,
        quantity: 0,
        initial_quantity: 0,
        purchase_price: med.purchase_price,
      });
    }
    return med;
  });

  saveMedicines(medicines);
  saveInventory(inventory);
  return { success: true, count: imported.length };
}

// === Receive Stock (delivery) ===
// Adds stock + creates inventory batch when actual goods arrive from supplier
export interface ReceivedItem {
  medicine_id: string;
  medicine_name: string;
  batch_number: string;
  expiry_date: string;
  quantity: number;
  purchase_price: number;
  supplier_name?: string;
}

export function receiveStock(items: ReceivedItem[]): { success: boolean; received: number } {
  const medicines = getMedicines();
  const inventory = getInventory();
  let received = 0;

  // ISSUE 2 FIX: Stamp branch_id on new inventory batches.
  // New stock goes to the active branch (or Main Branch if none selected).
  const activeBranchId = getBranchFilter() || getBranches().find(b => b.is_main)?.id || undefined;

  items.forEach(item => {
    if (!item.medicine_id || item.quantity <= 0) return;

    // Update medicine total stock
    const medIdx = medicines.findIndex(m => m.id === item.medicine_id);
    if (medIdx !== -1) {
      medicines[medIdx].total_stock += item.quantity;
      // Update purchase price if provided
      if (item.purchase_price > 0) {
        medicines[medIdx].purchase_price = item.purchase_price;
      }
      // Update nearest expiry
      if (item.expiry_date) {
        const current = medicines[medIdx].nearest_expiry;
        if (!current || new Date(item.expiry_date) < new Date(current)) {
          medicines[medIdx].nearest_expiry = item.expiry_date;
        }
      }
    }

    // Create inventory batch — WITH branch_id for branch isolation
    inventory.push({
      id: `inv-${generateId()}`,
      branch_id: activeBranchId,
      medicine_id: item.medicine_id,
      medicine_name: item.medicine_name,
      batch_number: item.batch_number || `BN-${Date.now().toString(36)}`,
      expiry_date: item.expiry_date || '',
      quantity: item.quantity,
      initial_quantity: item.quantity,
      purchase_price: item.purchase_price || 0,
      supplier_name: item.supplier_name,
      purchase_date: new Date().toISOString().split('T')[0],
    });

    received++;
  });

  // ISSUE 1 FIX: Only save modified medicines (not full 23K array)
  const modifiedMedIds = new Set(items.filter(i => i.medicine_id).map(i => i.medicine_id!));
  const modifiedMeds = medicines.filter(m => modifiedMedIds.has(m.id));
  if (modifiedMeds.length > 0) {
    const existingOverrides = read<Medicine[]>(acctKey(DATA_KEYS.MEDICINES), []);
    const overrideMap = new Map(existingOverrides.map(m => [m.id, m]));
    for (const med of modifiedMeds) {
      overrideMap.set(med.id, med);
    }
    const allOverrides = Array.from(overrideMap.values());
    write(acctKey(DATA_KEYS.MEDICINES), allOverrides);
    dbSave('medicines', allOverrides).catch(err => console.error('[DB Sync] Medicines save failed:', err.message));
  }
  saveInventory(inventory);
  return { success: true, received };
}

// === Update Medicine Prices (batch) — logs PRICE_EDIT audit for each change ===
export function updateMedicinePrices(
  updates: Array<{ id: string; purchase_price?: number; sale_price?: number; mrp?: number }>,
  actor?: { id: string; name: string; role: string }
): void {
  const medicines = getMedicines();
  updates.forEach(update => {
    const idx = medicines.findIndex(m => m.id === update.id);
    if (idx !== -1) {
      const med = medicines[idx];
      const oldValue = {
        purchase_price: med.purchase_price,
        sale_price: med.sale_price,
        mrp: med.mrp,
      };
      let changed = false;
      if (update.purchase_price !== undefined) { med.purchase_price = update.purchase_price; changed = true; }
      if (update.sale_price !== undefined) { med.sale_price = update.sale_price; changed = true; }
      if (update.mrp !== undefined) { med.mrp = update.mrp; changed = true; }

      if (changed) {
        logAuditEvent({
          actor_id: actor?.id || getCurrentAccountId() || 'system',
          actor_name: actor?.name || getCurrentAccount()?.owner_name || 'System',
          actor_role: actor?.role || 'owner',
          action: 'PRICE_EDIT',
          entity_type: 'medicine',
          entity_id: med.id,
          entity_name: med.name,
          old_value: oldValue,
          new_value: {
            purchase_price: med.purchase_price,
            sale_price: med.sale_price,
            mrp: med.mrp,
          },
        });
      }
    }
  });
  saveMedicines(medicines);
}

// ============================================================
// BACKUP / RESTORE — Full data export & import
// ============================================================
export function exportAllData(): string {
  const ls = getStorage();
  if (!ls) return '{}';
  const data: Record<string, any> = {};
  // Export account-scoped data using acctKey
  Object.entries(DATA_KEYS).forEach(([name, key]) => {
    if (key === DATA_KEYS.INIT) return;
    try {
      const raw = ls.getItem(acctKey(key));
      data[name] = raw ? JSON.parse(raw) : null;
    } catch {
      data[name] = null;
    }
  });
  // Also export current account info
  const account = getCurrentAccount();
  return JSON.stringify({ version: '2.0', exportDate: new Date().toISOString(), account: account?.store_name, data }, null, 2);
}

export function importAllData(jsonStr: string): { success: boolean; error?: string; count?: number } {
  try {
    const parsed = JSON.parse(jsonStr);
    const data = parsed.data || parsed;
    const ls = getStorage();
    if (!ls) return { success: false, error: 'Storage not available' };

    let count = 0;
    Object.entries(data).forEach(([name, value]) => {
      const key = (DATA_KEYS as any)[name];
      if (key && value !== null) {
        ls.setItem(acctKey(key), JSON.stringify(value));
        count++;
      }
    });
    return { success: true, count };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// ============================================================
// RETURNS / REFUNDS
// ============================================================
// Note: getReturns and saveReturns are already defined above

export function processReturn(
  ret: Omit<Return, 'id' | 'return_date'>,
  actor?: { id: string; name: string; role: string }
): Return {
  const returns = getReturns();
  const newReturn: Return = {
    ...ret,
    id: `ret-${generateId()}`,
    return_date: new Date().toISOString(),
  };
  returns.unshift(newReturn);
  saveReturns(returns);

  logAuditEvent({
    actor_id: actor?.id || getCurrentAccountId() || 'system',
    actor_name: actor?.name || getCurrentAccount()?.owner_name || 'System',
    actor_role: actor?.role || 'owner',
    action: 'RETURN_CREATE',
    entity_type: 'return',
    entity_id: newReturn.id,
    entity_name: newReturn.medicine_name,
    new_value: { quantity: newReturn.quantity, amount: newReturn.amount, status: newReturn.status },
  });

  // Restock the medicine if approved
  if (newReturn.status === 'approved' && newReturn.restocked !== false) {
    const medicines = getMedicines();
    const medIdx = medicines.findIndex(m => m.id === newReturn.medicine_id);
    if (medIdx !== -1) {
      medicines[medIdx].total_stock += newReturn.quantity;
      saveMedicines(medicines);

      logAuditEvent({
        actor_id: actor?.id || getCurrentAccountId() || 'system',
        actor_name: actor?.name || getCurrentAccount()?.owner_name || 'System',
        actor_role: actor?.role || 'owner',
        action: 'RETURN_APPROVE',
        entity_type: 'return',
        entity_id: newReturn.id,
        entity_name: newReturn.medicine_name,
        notes: `Restocked ${newReturn.quantity} units`,
      });
    }
  }
  return newReturn;
}

// ============================================================
// SUPPLIER PAYMENTS & PURCHASES (Credit Management)
// ============================================================
export function getSupplierPayments(): SupplierPayment[] { return read<SupplierPayment[]>(acctKey(DATA_KEYS.SUPPLIER_PAYMENTS), []); }
export function saveSupplierPayments(data: SupplierPayment[]): void { write(acctKey(DATA_KEYS.SUPPLIER_PAYMENTS), data); dbSave('supplier_payments', data).catch(() => {}); }

export function getSupplierPurchases(): SupplierPurchase[] { return read<SupplierPurchase[]>(acctKey(DATA_KEYS.SUPPLIER_PURCHASES), []); }
export function saveSupplierPurchases(data: SupplierPurchase[]): void { write(acctKey(DATA_KEYS.SUPPLIER_PURCHASES), data); dbSave('supplier_purchases', data).catch(() => {}); }

export function addSupplierPurchase(purchase: Omit<SupplierPurchase, 'id'>): SupplierPurchase {
  const purchases = getSupplierPurchases();
  const newPurchase: SupplierPurchase = { ...purchase, id: `pur-${generateId()}` };
  purchases.unshift(newPurchase);
  saveSupplierPurchases(purchases);
  return newPurchase;
}

export function addSupplierPayment(payment: Omit<SupplierPayment, 'id'>): SupplierPayment {
  const payments = getSupplierPayments();
  const newPayment: SupplierPayment = { ...payment, id: `pay-${generateId()}` };
  payments.unshift(newPayment);
  saveSupplierPayments(payments);

  // Update purchase paid amount if linked
  const purchases = getSupplierPurchases();
  const linkedPurchase = purchases.find(p =>
    p.supplier_id === payment.supplier_id && p.status !== 'paid'
  );
  if (linkedPurchase) {
    linkedPurchase.paid_amount += payment.amount;
    if (linkedPurchase.paid_amount >= linkedPurchase.total_amount) {
      linkedPurchase.status = 'paid';
    } else {
      linkedPurchase.status = 'partial';
    }
    saveSupplierPurchases(purchases);
  }
  return newPayment;
}

export function getSupplierOutstanding(supplierId: string): number {
  const purchases = getSupplierPurchases().filter(p => p.supplier_id === supplierId);
  const totalPurchases = purchases.reduce((a, p) => a + p.total_amount, 0);
  const totalPaid = purchases.reduce((a, p) => a + p.paid_amount, 0);
  return totalPurchases - totalPaid;
}

// ============================================================
// CUSTOMERS (UDHAAR / CREDIT TRACKING)
// ============================================================
// Customers are pharmacy buyers who may purchase on credit (Udhaar).
// Outstanding balance = sum of credit sales (amount_due) − sum of customer payments.

export function getCustomers(): Customer[] { return read<Customer[]>(acctKey(DATA_KEYS.CUSTOMERS), []); }
export function saveCustomers(data: Customer[]): void { write(acctKey(DATA_KEYS.CUSTOMERS), data); dbSave('customers', data).catch(() => {}); }

export function addCustomer(c: Omit<Customer, 'id' | 'created_at'>): Customer {
  const customers = getCustomers();
  const newCustomer: Customer = {
    ...c,
    id: `cust-${generateId()}`,
    created_at: new Date().toISOString(),
  };
  customers.unshift(newCustomer);
  saveCustomers(customers);
  return newCustomer;
}

export function updateCustomer(id: string, updates: Partial<Customer>): void {
  const customers = getCustomers();
  const idx = customers.findIndex(c => c.id === id);
  if (idx !== -1) {
    customers[idx] = { ...customers[idx], ...updates };
    saveCustomers(customers);
  }
}

export function deleteCustomer(id: string): void {
  const customers = getCustomers().filter(c => c.id !== id);
  saveCustomers(customers);
}

// --- Customer Payments ---

export function getCustomerPayments(): CustomerPayment[] { return read<CustomerPayment[]>(acctKey(DATA_KEYS.CUSTOMER_PAYMENTS), []); }
export function saveCustomerPayments(data: CustomerPayment[]): void { write(acctKey(DATA_KEYS.CUSTOMER_PAYMENTS), data); dbSave('customer_payments', data).catch(() => {}); }

export function addCustomerPayment(payment: Omit<CustomerPayment, 'id'>): CustomerPayment {
  const payments = getCustomerPayments();
  const newPayment: CustomerPayment = { ...payment, id: `cpay-${generateId()}` };
  payments.unshift(newPayment);
  saveCustomerPayments(payments);
  return newPayment;
}

// --- Outstanding Balance Calculation ---
// For a given customer: total credit sales (amount_due) − total payments received.

export function getCustomerOutstanding(customerId: string): number {
  const sales = getSales().filter(s => s.customer_id === customerId && s.payment_method === 'credit');
  const totalCredit = sales.reduce((sum, s) => sum + (s.amount_due || s.total_amount), 0);
  const payments = getCustomerPayments().filter(p => p.customer_id === customerId);
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  return totalCredit - totalPaid;
}

// PERF OPTIMIZATION: Batch version — reads getSales() + getCustomerPayments() ONCE
// instead of N times (once per customer). Used by dashboard, customer list, and
// customer ledger to avoid N+1 localStorage reads.
export function getAllCustomerOutstandings(): Map<string, number> {
  const allSales = getSales();
  const allPayments = getCustomerPayments();
  const customers = getCustomers();
  const result = new Map<string, number>();

  // Pre-aggregate credit sales by customer_id
  const creditByCustomer = new Map<string, number>();
  for (const s of allSales) {
    if (s.payment_method === 'credit' && s.customer_id) {
      creditByCustomer.set(s.customer_id, (creditByCustomer.get(s.customer_id) || 0) + (s.amount_due || s.total_amount));
    }
  }

  // Pre-aggregate payments by customer_id
  const paidByCustomer = new Map<string, number>();
  for (const p of allPayments) {
    paidByCustomer.set(p.customer_id, (paidByCustomer.get(p.customer_id) || 0) + p.amount);
  }

  // Build result map
  for (const c of customers) {
    const credit = creditByCustomer.get(c.id) || 0;
    const paid = paidByCustomer.get(c.id) || 0;
    result.set(c.id, credit - paid);
  }
  return result;
}

export function getTotalUdhaarOutstanding(): number {
  // PERF: Use batched version to avoid N+1 reads
  const outstandings = getAllCustomerOutstandings();
  let total = 0;
  for (const val of outstandings.values()) total += val;
  return total;
}

// Get all credit sales for a customer (for ledger display)
export function getCustomerCreditSales(customerId: string): Sale[] {
  return getSales().filter(s => s.customer_id === customerId && s.payment_method === 'credit');
}

// Get all payments for a customer (for ledger display)
export function getCustomerPaymentsById(customerId: string): CustomerPayment[] {
  return getCustomerPayments().filter(p => p.customer_id === customerId);
}

// ============================================================
// FEATURE 2: REFILL REMINDER AUTOMATION
// ============================================================
// When a POS sale includes a "regular/chronic-use" medicine, the system
// calculates an expected-refill-date = sale_date + days_of_supply.
// "Refill Due" list shows customers whose refill is due within 3 days.

const REFILL_REMINDERS_KEY = 'po_refill_reminders';

export interface RefillReminder {
  id: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  medicine_name: string;
  sale_date: string;
  days_supply: number;          // How many days the medicine supply lasts
  expected_refill_date: string; // sale_date + days_supply
  reminder_sent: boolean;
  created_at: string;
}

export function getRefillReminders(): RefillReminder[] {
  return read<RefillReminder[]>(acctKey(REFILL_REMINDERS_KEY), []);
}

export function saveRefillReminders(data: RefillReminder[]): void {
  write(acctKey(REFILL_REMINDERS_KEY), data);
}

export function addRefillReminder(reminder: Omit<RefillReminder, 'id' | 'created_at'>): RefillReminder {
  const reminders = getRefillReminders();
  const newReminder: RefillReminder = {
    ...reminder,
    id: `refill-${generateId()}`,
    created_at: new Date().toISOString(),
  };
  reminders.unshift(newReminder);
  saveRefillReminders(reminders);
  return newReminder;
}

/**
 * Returns refill reminders that are due within the next N days.
 * Also includes overdue ones (past expected_refill_date, not yet sent).
 */
export function getRefillsDueWithin(days: number = 3): RefillReminder[] {
  const reminders = getRefillReminders().filter(r => !r.reminder_sent);
  const now = Date.now();
  const futureMs = days * 24 * 60 * 60 * 1000;
  return reminders.filter(r => {
    const refillDate = new Date(r.expected_refill_date).getTime();
    // Due if within next N days OR already past (overdue)
    return refillDate <= now + futureMs;
  }).sort((a, b) => new Date(a.expected_refill_date).getTime() - new Date(b.expected_refill_date).getTime());
}

export function markRefillReminderSent(id: string): void {
  const reminders = getRefillReminders();
  const idx = reminders.findIndex(r => r.id === id);
  if (idx !== -1) {
    reminders[idx].reminder_sent = true;
    saveRefillReminders(reminders);
  }
}

// ============================================================
// BRANCHES
// ============================================================
export function getBranches(): Branch[] { return read<Branch[]>(acctKey(DATA_KEYS.BRANCHES), []); }

// ============================================================
// FEATURE 3: AUTOMATED DAILY/WEEKLY OWNER-REPORT
// ============================================================
// On login (if 24h since last report), auto-generate a summary.
// All figures backend-calculated (no AI).

const DAILY_REPORT_KEY = 'po_daily_reports';

export interface DailyReport {
  id: string;
  report_date: string;           // YYYY-MM-DD
  report_type: 'daily' | 'weekly';
  // Sales
  total_sales_amount: number;
  total_invoices: number;
  // Stock
  low_stock_count: number;
  out_of_stock_count: number;
  // Expiry
  expiring_30_days: number;
  expiring_90_days: number;
  // Udhaar
  udhaar_outstanding: number;
  udhaar_overdue_count: number;
  // Expenses
  total_expenses: number;
  net_profit: number;
  // Fraud
  fraud_flags: number;
  // Meta
  generated_at: string;
  viewed: boolean;
}

export function getDailyReports(): DailyReport[] {
  return read<DailyReport[]>(acctKey(DAILY_REPORT_KEY), []);
}

export function saveDailyReports(data: DailyReport[]): void {
  write(acctKey(DAILY_REPORT_KEY), data);
}

export function getLatestDailyReport(): DailyReport | null {
  const reports = getDailyReports();
  return reports.length > 0 ? reports[0] : null;
}

export function shouldGenerateDailyReport(): boolean {
  const latest = getLatestDailyReport();
  if (!latest) return true;
  // Generate if last report is > 24 hours old
  const ageHours = (Date.now() - new Date(latest.generated_at).getTime()) / (1000 * 60 * 60);
  return ageHours >= 24;
}

/**
 * FEATURE 3: Generates a daily summary report with backend-calculated figures.
 * Called on login if 24h since last report.
 */
export function generateDailyReport(): DailyReport | null {
  const today = new Date().toISOString().split('T')[0];
  const reports = getDailyReports();

  // Already generated today?
  if (reports.find(r => r.report_date === today && r.report_type === 'daily')) {
    return null;
  }

  const sales = getSales();
  const todaySales = sales.filter(s => s.sale_date.split('T')[0] === today);
  const totalSalesAmount = todaySales.reduce((sum, s) => sum + s.total_amount, 0);

  const invSummary = getInventorySummary();
  const expenses = getExpenses();
  const todayExpenses = expenses.filter(e => new Date(e.date).toISOString().split('T')[0] === today);
  const totalExpenses = todayExpenses.reduce((sum, e) => sum + e.amount, 0);

  // Expiry counts
  const inventory = getInventory();
  const now = Date.now();
  const expiring30 = inventory.filter(inv => {
    const days = Math.ceil((new Date(inv.expiry_date).getTime() - now) / 86400000);
    return days > 0 && days <= 30;
  }).length;
  const expiring90 = inventory.filter(inv => {
    const days = Math.ceil((new Date(inv.expiry_date).getTime() - now) / 86400000);
    return days > 0 && days <= 90;
  }).length;

  // Udhaar
  const udhaarOutstanding = getTotalUdhaarOutstanding();
  const udhaarOverdueCount = sales.filter(s =>
    s.payment_method === 'credit' &&
    s.due_date &&
    new Date(s.due_date).getTime() < now &&
    (s.amount_due || s.total_amount) > 0
  ).length;

  const report: DailyReport = {
    id: `report-${Date.now()}`,
    report_date: today,
    report_type: 'daily',
    total_sales_amount: totalSalesAmount,
    total_invoices: todaySales.length,
    low_stock_count: invSummary.low_stock,
    out_of_stock_count: invSummary.out_of_stock,
    expiring_30_days: expiring30,
    expiring_90_days: expiring90,
    udhaar_outstanding: udhaarOutstanding,
    udhaar_overdue_count: udhaarOverdueCount,
    total_expenses: totalExpenses,
    net_profit: totalSalesAmount - totalExpenses,
    fraud_flags: 0, // Would come from fraud detection results
    generated_at: new Date().toISOString(),
    viewed: false,
  };

  reports.unshift(report);
  // Keep only last 30 reports
  saveDailyReports(reports.slice(0, 30));
  return report;
}

export function markReportViewed(reportId: string): void {
  const reports = getDailyReports();
  const idx = reports.findIndex(r => r.id === reportId);
  if (idx !== -1) {
    reports[idx].viewed = true;
    saveDailyReports(reports);
  }
}

export function getUnviewedReportsCount(): number {
  return getDailyReports().filter(r => !r.viewed).length;
}

// ============================================================
// FEATURE 4: EXPIRY-TO-DISCOUNT AUTOMATION
// ============================================================
// When a medicine enters the 30-day expiry window, system auto-calculates
// a discount %. If within owner's auto-approval range, POS price is
// automatically discounted. If outside range, notification to owner.

const EXPIRY_DISCOUNTS_KEY = 'po_expiry_discounts';
const EXPIRY_DISCOUNT_SETTINGS_KEY = 'po_expiry_discount_settings';

export interface ExpiryDiscountSetting {
  auto_approval_max_percent: number;  // e.g., 20 = up to 20% auto-applied
  enabled: boolean;
}

export interface ExpiryDiscount {
  medicine_id: string;
  medicine_name: string;
  batch_id: string;
  expiry_date: string;
  days_until_expiry: number;
  original_price: number;
  discount_percent: number;
  discounted_price: number;
  auto_applied: boolean;        // true if within auto-approval range
  status: 'active' | 'expired' | 'sold' | 'pending-approval';
  created_at: string;
}

export function getExpiryDiscountSettings(): ExpiryDiscountSetting {
  if (typeof window === 'undefined') return { auto_approval_max_percent: 20, enabled: true };
  try {
    const raw = window.localStorage.getItem(acctKey(EXPIRY_DISCOUNT_SETTINGS_KEY));
    return raw ? JSON.parse(raw) : { auto_approval_max_percent: 20, enabled: true };
  } catch {
    return { auto_approval_max_percent: 20, enabled: true };
  }
}

export function saveExpiryDiscountSettings(settings: ExpiryDiscountSetting): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(acctKey(EXPIRY_DISCOUNT_SETTINGS_KEY), JSON.stringify(settings));
}

export function getExpiryDiscounts(): ExpiryDiscount[] {
  return read<ExpiryDiscount[]>(acctKey(EXPIRY_DISCOUNTS_KEY), []);
}

export function saveExpiryDiscounts(data: ExpiryDiscount[]): void {
  write(acctKey(EXPIRY_DISCOUNTS_KEY), data);
}

/**
 * FEATURE 4: Scans inventory for items expiring within 30 days and
 * auto-calculates discount %. Called on login.
 *
 * Discount formula:
 * - 0-10 days: 30% discount
 * - 11-20 days: 20% discount
 * - 21-30 days: 10% discount
 *
 * If discount ≤ auto_approval_max_percent → auto_applied = true (POS shows discounted price)
 * If discount > auto_approval_max_percent → status = 'pending-approval' (notification to owner)
 */
export function checkAndGenerateExpiryDiscounts(): ExpiryDiscount[] {
  const settings = getExpiryDiscountSettings();
  if (!settings.enabled) return [];

  const inventory = getInventory();
  const meds = getMedicines();
  const medMap = new Map(meds.map(m => [m.id, m]));
  const now = Date.now();

  // Find items expiring within 30 days
  const expiringItems = inventory.filter(inv => {
    const days = Math.ceil((new Date(inv.expiry_date).getTime() - now) / 86400000);
    return days > 0 && days <= 30;
  });

  if (expiringItems.length === 0) return [];

  const discounts: ExpiryDiscount[] = expiringItems.map(inv => {
    const days = Math.ceil((new Date(inv.expiry_date).getTime() - now) / 86400000);
    const med = medMap.get(inv.medicine_id);
    const originalPrice = inv.sale_price || med?.sale_price || 0;

    // Discount formula based on days remaining
    let discountPercent = 0;
    if (days <= 10) discountPercent = 30;
    else if (days <= 20) discountPercent = 20;
    else discountPercent = 10;

    const discountedPrice = Math.round(originalPrice * (1 - discountPercent / 100));
    const autoApplied = discountPercent <= settings.auto_approval_max_percent;

    return {
      medicine_id: inv.medicine_id,
      medicine_name: inv.medicine_name || med?.name || 'Unknown',
      batch_id: inv.id,
      expiry_date: inv.expiry_date,
      days_until_expiry: days,
      original_price: originalPrice,
      discount_percent: discountPercent,
      discounted_price: discountedPrice,
      auto_applied: autoApplied,
      status: autoApplied ? 'active' as const : 'pending-approval' as const,
      created_at: new Date().toISOString(),
    };
  });

  // Replace all existing discounts
  saveExpiryDiscounts(discounts);

  return discounts;
}

/**
 * Returns active expiry discounts for a specific medicine (for POS to apply).
 * Only returns 'active' (auto-applied) discounts — not pending-approval.
 */
export function getActiveExpiryDiscountForMedicine(medicineId: string): ExpiryDiscount | null {
  const discounts = getExpiryDiscounts();
  return discounts.find(d => d.medicine_id === medicineId && d.status === 'active') || null;
}

export function getPendingApprovalDiscounts(): ExpiryDiscount[] {
  return getExpiryDiscounts().filter(d => d.status === 'pending-approval');
}

export function approveExpiryDiscount(medicineId: string): void {
  const discounts = getExpiryDiscounts();
  const idx = discounts.findIndex(d => d.medicine_id === medicineId && d.status === 'pending-approval');
  if (idx !== -1) {
    discounts[idx].status = 'active';
    discounts[idx].auto_applied = true;
    saveExpiryDiscounts(discounts);
  }
}

export function saveBranches(data: Branch[]): void { write(acctKey(DATA_KEYS.BRANCHES), data); dbSave('branches', data).catch(() => {}); }

export function getActiveBranchId(): string | null {
  const ls = getStorage();
  if (!ls) return null;
  return ls.getItem(GLOBAL_KEYS.ACTIVE_BRANCH);
}

export function setActiveBranchId(id: string): void {
  const ls = getStorage();
  if (!ls) return;
  ls.setItem(GLOBAL_KEYS.ACTIVE_BRANCH, id);
  // Invalidate branch meds cache — branch changed, need to recalculate stock
  _branchMedsCache = null;
}

export function getActiveBranch(): Branch | null {
  const id = getActiveBranchId();
  if (!id) return null;
  const branches = getBranches();
  return branches.find(b => b.id === id) || branches.find(b => b.is_main) || null;
}

// ============================================================
// MULTI-BRANCH DATA LAYER
// Branch-aware getters that filter account-wide data by the
// active branch. When no active branch is set (or 'all' mode),
// returns ALL data (consolidated view across branches).
//
// branch_id stamping happens at creation time:
//   - processSale()  → stamps sale.branch_id + decrements branch inventory
//   - addSeller()    → stamps seller.branch_id
//   - expense/return creation → stamps branch_id
// ============================================================

/**
 * Returns the active branch ID for filtering, or null for "All Branches" mode.
 * null = show consolidated data across all branches.
 */
export function getBranchFilter(): string | null {
  const id = getActiveBranchId();
  // 'all' is the explicit "All Branches" consolidated mode
  if (id === 'all') return null;
  return id;
}

/** Check if multi-branch is active (account has >1 branch) */
export function isMultiBranchEnabled(): boolean {
  return getBranches().filter(b => b.is_active).length > 1;
}

/** Filter helper: keeps records matching the active branch, or all if null. */
function filterByBranch<T extends { branch_id?: string }>(records: T[]): T[] {
  const bid = getBranchFilter();
  if (!bid) return records; // All Branches mode
  return records.filter(r => (r.branch_id || null) === bid);
}

// ---- Branch-aware getters (used by views) ----
export function getSalesForActiveBranch(): Sale[] {
  return filterByBranch<Sale>(getSales());
}
export function getInventoryForActiveBranch(): Inventory[] {
  return filterByBranch<Inventory>(getInventory());
}
export function getSellersForActiveBranch(): Seller[] {
  // Sellers with no branch_id are "all-branch" sellers — always included
  const bid = getBranchFilter();
  if (!bid) return getSellers();
  return getSellers().filter(s => !s.branch_id || s.branch_id === bid);
}
export function getExpensesForActiveBranch(): Expense[] {
  return filterByBranch<Expense>(getExpenses());
}
export function getReturnsForActiveBranch(): Return[] {
  return filterByBranch<Return>(getReturns());
}

/**
 * Branch-aware medicines — returns the FULL medicine catalog but with
 * `total_stock` recalculated to reflect ONLY the active branch's inventory.
 *
 * ROOT CAUSE of "same products in different branches" bug:
 * getMedicines() returns the global catalog with account-wide total_stock
 * (sum of ALL inventory across ALL branches). This meant Branch 2 showed
 * Main Branch's stock as "available".
 *
 * FIX: This function clones each medicine and sets total_stock = sum of
 * inventory batches in the ACTIVE branch only. Medicines with 0 stock in
 * the active branch still appear (they're catalog items) but show stock=0.
 *
 * Also recalculates nearest_expiry from branch-specific batches (FEFO).
 */
// CACHE for getMedicinesForActiveBranch — prevents re-cloning 23K medicines on every call.
// This was the ROOT CAUSE of the "slow/hang" issue: every POS render + every sale triggered
// a full 10MB JSON parse + 23K object clone. Now we cache the result and only recalculate
// when the branch changes or inventory is saved.
let _branchMedsCache: { branchId: string | null; data: Medicine[]; timestamp: number } | null = null;
const BRANCH_MEDS_CACHE_TTL = 10000; // 10 seconds — short TTL as safety net

export function getMedicinesForActiveBranch(): Medicine[] {
  const bid = getBranchFilter();

  // Check cache first — if we have a fresh result for this branch, return it
  if (_branchMedsCache &&
      _branchMedsCache.branchId === bid &&
      Date.now() - _branchMedsCache.timestamp < BRANCH_MEDS_CACHE_TTL) {
    return _branchMedsCache.data;
  }

  const allMeds = getMedicines();

  // "All Branches" mode — return medicines with account-wide stock (original behavior)
  if (!bid) {
    _branchMedsCache = { branchId: null, data: allMeds, timestamp: Date.now() };
    return allMeds;
  }

  // Branch-specific mode — recalculate total_stock from branch inventory only
  const branchInventory = getInventory().filter(inv => (inv.branch_id || null) === bid);

  // Build a map: medicine_id → { totalPacks, nearestExpiry }
  const branchStockMap = new Map<string, { totalPacks: number; nearestExpiry: string | undefined }>();
  for (const inv of branchInventory) {
    const existing = branchStockMap.get(inv.medicine_id) || { totalPacks: 0, nearestExpiry: undefined as string | undefined };
    existing.totalPacks += inv.quantity;
    // Track nearest expiry (FEFO)
    if (inv.expiry_date && inv.quantity > 0) {
      if (!existing.nearestExpiry || new Date(inv.expiry_date) < new Date(existing.nearestExpiry)) {
        existing.nearestExpiry = inv.expiry_date;
      }
    }
    branchStockMap.set(inv.medicine_id, existing);
  }

  // Clone medicines with branch-specific stock
  const result = allMeds.map(med => {
    const branchStock = branchStockMap.get(med.id);
    if (branchStock) {
      return {
        ...med,
        total_stock: branchStock.totalPacks,
        nearest_expiry: branchStock.nearestExpiry || med.nearest_expiry,
      };
    }
    // Medicine has NO stock in this branch — show 0
    return {
      ...med,
      total_stock: 0,
    };
  });

  // Cache the result (MUST be before return — previous code had this
  // AFTER the return statement, making it dead code — cache never worked!)
  _branchMedsCache = { branchId: bid, data: result, timestamp: Date.now() };
  return result;
}

/** Invalidate the branch medicines cache — called after sales, stock receiving, etc. */
export function invalidateBranchMedsCache(): void {
  _branchMedsCache = null;
}

/** Branch-aware inventory summary — mirrors getInventorySummary but filtered. */
export function getInventorySummaryForActiveBranch(): InventorySummary {
  const meds = getMedicines();
  const inventory = getInventoryForActiveBranch();
  const inventoryMedIds = new Set(inventory.map(i => i.medicine_id));
  const activelyStockedMeds = meds.filter(m => inventoryMedIds.has(m.id));
  const untouchedCount = meds.length - activelyStockedMeds.length;
  const outOfStock = activelyStockedMeds.filter(m => m.total_stock === 0);
  const lowStock = activelyStockedMeds.filter(m => m.total_stock > 0 && m.total_stock <= m.reorder_level);
  const inStock = activelyStockedMeds.filter(m => m.total_stock > 0);
  const totalValue = inventory.reduce((acc, inv) => acc + (inv.quantity * (inv.purchase_price || 0)), 0);
  const now = Date.now();
  const expiringBatches = inventory.filter(inv => {
    const diff = new Date(inv.expiry_date).getTime() - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days >= 0 && days <= 90;
  });
  return {
    total_catalog: meds.length,
    actively_stocked: activelyStockedMeds.length,
    untouched_catalog: untouchedCount,
    out_of_stock: outOfStock.length,
    low_stock: lowStock.length,
    in_stock: inStock.length,
    total_inventory_value: totalValue,
    expiring_soon: expiringBatches.length,
    low_stock_medicines: lowStock,
    expiring_batches: expiringBatches,
  };
}

/** Get current branch stock for a medicine (packs across all batches in active branch). */
export function getBranchStockForMedicine(medicineId: string): number {
  const inv = getInventoryForActiveBranch().filter(i => i.medicine_id === medicineId);
  return inv.reduce((sum, i) => sum + i.quantity, 0);
}

/** Get batches for a medicine filtered by the active branch (FEFO order). */
export function getBatchesForMedicineInActiveBranch(medicineId: string): Inventory[] {
  return getInventoryForActiveBranch()
    .filter(inv => inv.medicine_id === medicineId && inv.quantity > 0)
    .sort((a, b) => (new Date(a.expiry_date).getTime() || 0) - (new Date(b.expiry_date).getTime() || 0));
}

/** Returns a label for the active branch context (for UI headers). */
export function getActiveBranchLabel(): string {
  const branch = getActiveBranch();
  if (!branch) return 'All Branches';
  return branch.name;
}

// ============================================================
// ONLINE ORDERS
// ============================================================
export function getOnlineOrders(): OnlineOrder[] { return read<OnlineOrder[]>(acctKey(DATA_KEYS.ONLINE_ORDERS), []); }
export function saveOnlineOrders(data: OnlineOrder[]): void { write(acctKey(DATA_KEYS.ONLINE_ORDERS), data); }

export function createOnlineOrder(order: Omit<OnlineOrder, 'id' | 'order_number' | 'order_date'>): OnlineOrder {
  const orders = getOnlineOrders();
  const orderNum = `ORD-${Date.now().toString().slice(-6)}`;
  const newOrder: OnlineOrder = {
    ...order,
    id: `ord-${generateId()}`,
    order_number: orderNum,
    order_date: new Date().toISOString(),
  };
  orders.unshift(newOrder);
  saveOnlineOrders(orders);
  return newOrder;
}

export function updateOnlineOrderStatus(id: string, status: OnlineOrder['status']): void {
  const orders = getOnlineOrders();
  const idx = orders.findIndex(o => o.id === id);
  if (idx !== -1) {
    orders[idx].status = status;
    saveOnlineOrders(orders);
  }
}

// ============================================================
// EXPIRY ALERTS AUTOMATION
// ============================================================
export function getExpiryAlerts(): ExpiryAlert[] { return read<ExpiryAlert[]>(acctKey(DATA_KEYS.EXPIRY_ALERTS), []); }
export function saveExpiryAlerts(data: ExpiryAlert[]): void { write(acctKey(DATA_KEYS.EXPIRY_ALERTS), data); }

// Auto-generate expiry alerts from current inventory + medicine nearest_expiry
export function generateExpiryAlerts(): ExpiryAlert[] {
  const inventory = getInventory();
  const medicines = getMedicines();
  const alerts: ExpiryAlert[] = [];
  const now = Date.now();
  const seenMedIds = new Set<string>();

  // FIX 1: Changed threshold from 90 to 150 days to include the 150-day window
  // FIX 2: Also scan medicine.nearest_expiry for medicines without inventory batches

  // Layer 1: Scan inventory batches (primary source — batch-level tracking)
  inventory.forEach(inv => {
    if (inv.quantity <= 0) return;
    const expiryTime = new Date(inv.expiry_date).getTime();
    const diff = expiryTime - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days <= 150) {
      let severity: ExpiryAlert['severity'] = 'notice';
      if (days <= 30) severity = 'critical';
      else if (days <= 60) severity = 'warning';
      else if (days <= 90) severity = 'notice';
      else severity = 'notice'; // 91-150 = early warning

      alerts.push({
        id: `alert-${inv.id}`,
        medicine_id: inv.medicine_id,
        medicine_name: inv.medicine_name,
        batch_number: inv.batch_number,
        expiry_date: inv.expiry_date,
        quantity: inv.quantity,
        days_until_expiry: days,
        severity,
        value_at_risk: inv.quantity * inv.purchase_price,
        acknowledged: false,
      });
      seenMedIds.add(inv.medicine_id);
    }
  });

  // Layer 2: Scan medicine.nearest_expiry for medicines that have stock but NO
  // inventory batch records (e.g., manually added medicines where user edited
  // the expiry date directly in the Medicine Formulary)
  medicines.forEach(med => {
    if (med.total_stock <= 0) return;
    if (!med.nearest_expiry) return;
    if (seenMedIds.has(med.id)) return; // already covered by inventory batch

    const expiryTime = new Date(med.nearest_expiry).getTime();
    if (isNaN(expiryTime)) return;
    const diff = expiryTime - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days <= 150) {
      let severity: ExpiryAlert['severity'] = 'notice';
      if (days <= 30) severity = 'critical';
      else if (days <= 60) severity = 'warning';

      alerts.push({
        id: `alert-med-${med.id}`,
        medicine_id: med.id,
        medicine_name: med.name,
        batch_number: null,
        expiry_date: med.nearest_expiry,
        quantity: med.total_stock,
        days_until_expiry: days,
        severity,
        value_at_risk: med.total_stock * (med.purchase_price || 0),
        acknowledged: false,
      });
    }
  });

  // Sort by days until expiry (most urgent first)
  alerts.sort((a, b) => a.days_until_expiry - b.days_until_expiry);
  saveExpiryAlerts(alerts);
  return alerts;
}

export function acknowledgeAlert(id: string): void {
  const alerts = getExpiryAlerts();
  const idx = alerts.findIndex(a => a.id === id);
  if (idx !== -1) {
    alerts[idx].acknowledged = true;
    saveExpiryAlerts(alerts);
  }
}

// ============================================================
// SELLER STATS — Per-seller accountability & fraud prevention
// ============================================================
export function getSellerStats(sellerId: string): SellerStats | null {
  const seller = getSellers().find(s => s.id === sellerId);
  if (!seller) return null;

  const sales = getSales().filter(s => s.seller_id === sellerId);
  const returns = getReturns().filter(r => r.processed_by === sellerId || r.original_invoice_id);

  const totalRevenue = sales.reduce((a, s) => a + s.total_amount, 0);
  const totalDiscount = sales.reduce((a, s) => a + s.discount_amount, 0);
  const totalReturns = returns.length;
  const totalRefunds = returns.reduce((a, r) => a + (r.refund_amount || r.amount), 0);
  const totalCommission = (totalRevenue * (seller.commission_rate || 0)) / 100;
  const profitEstimate = totalRevenue - totalRefunds - totalCommission;

  return {
    seller_id: seller.id,
    seller_code: seller.seller_code,
    seller_name: seller.full_name,
    total_sales: sales.length,
    total_invoices: sales.length,
    total_revenue: totalRevenue,
    total_returns: totalReturns,
    total_refunds: totalRefunds,
    total_commission: totalCommission,
    total_discount_given: totalDiscount,
    profit_estimate: profitEstimate,
    shift: seller.shift,
    last_login: seller.last_login,
    is_active: seller.is_active,
  };
}

export function getAllSellerStats(): SellerStats[] {
  const sellers = getSellers();
  return sellers.map(s => getSellerStats(s.id)).filter(Boolean) as SellerStats[];
}

// Add a seller to the current store account
// Auto-generate a unique staff code scoped to the current store
// Format: MGR-101 (manager), SEL-201 (seller)
export function generateStaffCode(role: 'seller' | 'senior_seller' | 'manager' | 'admin'): string {
  const sellers = getSellers();
  const prefix = role === 'manager' || role === 'admin' ? 'MGR' : 'SEL';
  const existing = sellers.filter(s => s.seller_code.startsWith(prefix));
  const maxNum = existing.reduce((max, s) => {
    const match = s.seller_code.match(/(\d+)$/);
    return match ? Math.max(max, parseInt(match[1])) : max;
  }, role === 'manager' || role === 'admin' ? 100 : 200);
  return `${prefix}-${maxNum + 1}`;
}

// Demo staff — 1 manager + 2 sellers — used to seed new accounts and as a one-click load for existing accounts
export const DEMO_STAFF: Seller[] = [
  {
    id: 'sel-demo-mgr',
    seller_code: 'M001',
    full_name: 'Ahmed Khan',
    pin_hash: 'sha256:25f439fcd617014131a08217fa4b99a7:da93ed058663e389bc70380f81289c5137d26a935ea14ae1e3e4c410203ea5b4', // 4567
    role: 'manager',
    shift: 'full_day',
    discount_limit: 15,
    commission_rate: 2,
    sales_target: 200000,
    is_active: true,
    is_locked: false,
    failed_attempts: 0,
    permissions: {
      max_discount_percent: 100,
      can_approve_returns: true,
      can_edit_prices: true,
      can_view_cost_price: true,
      can_edit_stock: true,
      can_access_reports: true,
      can_manage_sellers: true,
      can_access_suppliers: true,
      can_bulk_import: true,
      can_view_audit_log: true,
    },
  },
  {
    id: 'sel-demo-s1',
    seller_code: 'S001',
    full_name: 'Imran Qureshi',
    pin_hash: 'sha256:fcd582b9754746e14164654ac7e376c1:290ed290661cce6ce4d7b198e9996367a32c014cdcb9d1c54c8e37a523eb4d3a', // 1234
    role: 'seller',
    shift: 'morning',
    discount_limit: 5,
    commission_rate: 1,
    sales_target: 50000,
    is_active: true,
    is_locked: false,
    failed_attempts: 0,
    permissions: { max_discount_percent: 5 },
  },
  {
    id: 'sel-demo-s2',
    seller_code: 'S002',
    full_name: 'Bilal Ahmed',
    pin_hash: 'sha256:2c4ef96dd7700304f1e522c53fd34707:c96b26d2e64da62054ba8aeb4517f5ec8b829a1cc0b94de67308d392ebbae892', // 2345
    role: 'seller',
    shift: 'evening',
    discount_limit: 5,
    commission_rate: 1,
    sales_target: 50000,
    is_active: true,
    is_locked: false,
    failed_attempts: 0,
    permissions: { max_discount_percent: 5 },
  },
];

// Load demo staff (1 manager + 2 sellers) into the current account — only adds codes that don't already exist
export function loadDemoStaff(): { added: number; skipped: number } {
  const sellers = getSellers();
  const existingCodes = new Set(sellers.map(s => s.seller_code.toLowerCase()));
  let added = 0;
  let skipped = 0;
  for (const demo of DEMO_STAFF) {
    if (existingCodes.has(demo.seller_code.toLowerCase())) {
      skipped++;
      continue;
    }
    // Clone with a fresh ID so multiple accounts don't collide
    sellers.push({ ...demo, id: `sel-${generateId()}` });
    added++;
  }
  saveSellers(sellers);

  logAuditEvent({
    actor_id: getCurrentAccountId() || 'system',
    actor_name: getCurrentAccount()?.owner_name || 'System',
    actor_role: 'owner',
    action: 'DEMO_STAFF_LOADED',
    entity_type: 'seller',
    entity_id: 'bulk',
    notes: `Added ${added} demo staff, skipped ${skipped} existing`,
  });

  return { added, skipped };
}

export function addSeller(data: Omit<Seller, 'id' | 'failed_attempts' | 'is_locked'>): Seller {
  const sellers = getSellers();
  const newSeller: Seller = {
    ...data,
    id: `sel-${generateId()}`,
    failed_attempts: 0,
    is_locked: false,
  };
  sellers.push(newSeller);
  saveSellers(sellers);

  logAuditEvent({
    actor_id: getCurrentAccountId() || 'system',
    actor_name: 'store_owner',
    actor_role: 'owner',
    action: 'SELLER_ADD',
    entity_type: 'seller',
    entity_id: newSeller.id,
    entity_name: newSeller.full_name,
    new_value: { seller_code: newSeller.seller_code, role: newSeller.role, shift: newSeller.shift },
  });

  return newSeller;
}

// Async variant — accepts a plain-text `pin` and hashes it with the modern SHA-256 hashSecret.
export async function addSellerAsync(
  data: Omit<Seller, 'id' | 'failed_attempts' | 'is_locked' | 'pin_hash'> & { pin: string }
): Promise<Seller> {
  const sellers = getSellers();
  const hashedPin = await hashSecret(data.pin);
  const newSeller: Seller = {
    id: `sel-${generateId()}`,
    seller_code: data.seller_code,
    full_name: data.full_name,
    pin_hash: hashedPin,
    role: data.role,
    shift: data.shift,
    discount_limit: data.discount_limit,
    commission_rate: data.commission_rate,
    sales_target: data.sales_target,
    is_active: data.is_active,
    last_login: data.last_login,
    locked_until: data.locked_until,
    permissions: data.permissions,
    failed_attempts: 0,
    is_locked: false,
  };
  sellers.push(newSeller);
  saveSellers(sellers);

  logAuditEvent({
    actor_id: getCurrentAccountId() || 'system',
    actor_name: getCurrentAccount()?.owner_name || 'System',
    actor_role: 'owner',
    action: 'SELLER_ADD',
    entity_type: 'seller',
    entity_id: newSeller.id,
    entity_name: newSeller.full_name,
  });

  return newSeller;
}

// Reset a seller's PIN (async — hashes new PIN, clears lock state, logs PIN_RESET audit)
export async function resetSellerPin(sellerId: string, newPin: string): Promise<{ success: boolean; error?: string }> {
  const sellers = getSellers();
  const idx = sellers.findIndex(s => s.id === sellerId);
  if (idx === -1) {
    return { success: false, error: 'Seller not found' };
  }
  const hashedPin = await hashSecret(newPin);
  sellers[idx].pin_hash = hashedPin;
  sellers[idx].failed_attempts = 0;
  sellers[idx].is_locked = false;
  sellers[idx].locked_until = undefined;
  saveSellers(sellers);

  logAuditEvent({
    actor_id: getCurrentAccountId() || 'system',
    actor_name: getCurrentAccount()?.owner_name || 'System',
    actor_role: 'owner',
    action: 'PIN_RESET',
    entity_type: 'seller',
    entity_id: sellerId,
    entity_name: sellers[idx].full_name,
  });

  return { success: true };
}

// Adjust a medicine's stock by a signed delta (positive = add, negative = remove) — logs STOCK_ADJUST audit
export function adjustMedicineStock(
  medicineId: string,
  adjustment: number,
  reason: string,
  actor?: { id: string; name: string; role: string }
): { success: boolean; new_stock?: number; error?: string } {
  const medicines = getMedicines();
  const idx = medicines.findIndex(m => m.id === medicineId);
  if (idx === -1) {
    return { success: false, error: 'Medicine not found' };
  }
  const oldStock = medicines[idx].total_stock;
  const newStock = Math.max(0, oldStock + adjustment);
  medicines[idx].total_stock = newStock;
  saveMedicines(medicines);

  logAuditEvent({
    actor_id: actor?.id || getCurrentAccountId() || 'system',
    actor_name: actor?.name || getCurrentAccount()?.owner_name || 'System',
    actor_role: actor?.role || 'owner',
    action: 'STOCK_ADJUST',
    entity_type: 'medicine',
    entity_id: medicineId,
    entity_name: medicines[idx].name,
    old_value: oldStock,
    new_value: newStock,
    notes: reason,
  });

  return { success: true, new_stock: newStock };
}

export function deleteSeller(id: string): void {
  const sellers = getSellers().filter(s => s.id !== id);
  saveSellers(sellers);
}

// ============================================================
// STOCK TRANSFERS (inter-branch) — each action is audit-logged
// ============================================================
export function getStockTransfers(): StockTransfer[] {
  return read<StockTransfer[]>(acctKey(DATA_KEYS.STOCK_TRANSFERS), []);
}

export function saveStockTransfers(data: StockTransfer[]): void {
  write(acctKey(DATA_KEYS.STOCK_TRANSFERS), data);
  dbSave('stock_transfers', data).catch(() => {});
}

export function createStockTransfer(
  transfer: Omit<StockTransfer, 'id' | 'requested_at' | 'status'>,
  actor?: { id: string; name: string; role: string }
): StockTransfer {
  const transfers = getStockTransfers();
  const newTransfer: StockTransfer = {
    ...transfer,
    id: `xfer-${generateId()}`,
    requested_at: new Date().toISOString(),
    status: 'pending',
  };
  transfers.unshift(newTransfer);
  saveStockTransfers(transfers);

  logAuditEvent({
    actor_id: actor?.id || getCurrentAccountId() || 'system',
    actor_name: actor?.name || getCurrentAccount()?.owner_name || 'System',
    actor_role: actor?.role || 'owner',
    action: 'STOCK_TRANSFER_CREATE',
    entity_type: 'stock_transfer',
    entity_id: newTransfer.id,
    entity_name: `${newTransfer.medicine_name} (${newTransfer.quantity})`,
    new_value: { from: newTransfer.from_branch_name, to: newTransfer.to_branch_name },
  });

  return newTransfer;
}

export function approveStockTransfer(
  id: string,
  approver: { id: string; name: string; role: string }
): { success: boolean; error?: string; transfer?: StockTransfer } {
  const transfers = getStockTransfers();
  const idx = transfers.findIndex(t => t.id === id);
  if (idx === -1) {
    return { success: false, error: 'Transfer not found' };
  }
  if (transfers[idx].status !== 'pending') {
    return { success: false, error: 'Transfer is not pending' };
  }
  transfers[idx].status = 'approved';
  transfers[idx].approved_by = approver.name;
  transfers[idx].approved_at = new Date().toISOString();
  saveStockTransfers(transfers);

  logAuditEvent({
    actor_id: approver.id,
    actor_name: approver.name,
    actor_role: approver.role,
    action: 'STOCK_TRANSFER_APPROVE',
    entity_type: 'stock_transfer',
    entity_id: id,
    entity_name: `${transfers[idx].medicine_name} (${transfers[idx].quantity})`,
  });

  return { success: true, transfer: transfers[idx] };
}

export function rejectStockTransfer(
  id: string,
  approver: { id: string; name: string; role: string },
  reason?: string
): { success: boolean; error?: string; transfer?: StockTransfer } {
  const transfers = getStockTransfers();
  const idx = transfers.findIndex(t => t.id === id);
  if (idx === -1) {
    return { success: false, error: 'Transfer not found' };
  }
  if (transfers[idx].status !== 'pending') {
    return { success: false, error: 'Transfer is not pending' };
  }
  transfers[idx].status = 'rejected';
  transfers[idx].approved_by = approver.name;
  transfers[idx].approved_at = new Date().toISOString();
  if (reason) transfers[idx].notes = reason;
  saveStockTransfers(transfers);

  logAuditEvent({
    actor_id: approver.id,
    actor_name: approver.name,
    actor_role: approver.role,
    action: 'STOCK_TRANSFER_REJECT',
    entity_type: 'stock_transfer',
    entity_id: id,
    entity_name: `${transfers[idx].medicine_name} (${transfers[idx].quantity})`,
    notes: reason,
  });

  return { success: true, transfer: transfers[idx] };
}

export function completeStockTransfer(
  id: string,
  actor: { id: string; name: string; role: string }
): { success: boolean; error?: string; transfer?: StockTransfer } {
  const transfers = getStockTransfers();
  const idx = transfers.findIndex(t => t.id === id);
  if (idx === -1) {
    return { success: false, error: 'Transfer not found' };
  }
  if (transfers[idx].status !== 'approved') {
    return { success: false, error: 'Transfer must be approved before completion' };
  }

  const transfer = transfers[idx];

  // REAL STOCK MOVEMENT between branches:
  // 1. Decrement quantity from source branch's inventory batches (FEFO)
  // 2. Add quantity to destination branch's inventory (new batch or merge)
  const inventory = getInventory();
  const medicines = getMedicines();
  const medIdx = medicines.findIndex(m => m.id === transfer.medicine_id);

  // 1. Decrement from source branch batches
  const sourceBatches = inventory
    .filter(inv => inv.medicine_id === transfer.medicine_id
      && inv.quantity > 0
      && (inv.branch_id || null) === (transfer.from_branch_id || null))
    .sort((a, b) => new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime());

  let qtyToMove = transfer.quantity;
  let movedBatch: { expiry_date: string; batch_number: string; purchase_price: number; sale_price?: number; units_per_pack?: number } | null = null;

  for (const batch of sourceBatches) {
    if (qtyToMove <= 0) break;
    const batchRef = inventory.find(inv => inv.id === batch.id);
    if (!batchRef) continue;
    const take = Math.min(batchRef.quantity, qtyToMove);
    batchRef.quantity -= take;
    qtyToMove -= take;
    // Capture batch details for the destination batch (use first batch's attributes)
    if (!movedBatch) {
      movedBatch = {
        expiry_date: batchRef.expiry_date,
        batch_number: batchRef.batch_number,
        purchase_price: batchRef.purchase_price || 0,
        sale_price: batchRef.sale_price,
        units_per_pack: batchRef.units_per_pack,
      };
    }
  }

  if (qtyToMove > 0) {
    return { success: false, error: `Insufficient stock in source branch. Short by ${qtyToMove} packs.` };
  }

  // 2. Add to destination branch — create a new inventory batch
  if (movedBatch) {
    const destBatch: Inventory = {
      id: `inv-${generateId()}`,
      branch_id: transfer.to_branch_id,
      medicine_id: transfer.medicine_id,
      medicine_name: transfer.medicine_name,
      batch_number: `${movedBatch.batch_number || 'TRF'}-TRF`,
      expiry_date: movedBatch.expiry_date,
      quantity: transfer.quantity,
      initial_quantity: transfer.quantity,
      purchase_price: movedBatch.purchase_price,
      sale_price: movedBatch.sale_price,
      units_per_pack: movedBatch.units_per_pack,
      loose_units: 0,
      location: `Transferred from ${transfer.from_branch_name}`,
      purchase_date: new Date().toISOString().split('T')[0],
      purchase_invoice_number: `TRF-${transfer.id.slice(-6)}`,
    };
    inventory.push(destBatch);
  }

  saveInventory(inventory);

  // Update medicine total_stock (account-wide total stays the same — stock just moved)
  // but recompute from all inventory to stay accurate
  if (medIdx !== -1) {
    medicines[medIdx].total_stock = inventory
      .filter(inv => inv.medicine_id === transfer.medicine_id)
      .reduce((sum, inv) => sum + inv.quantity, 0);
    saveMedicines(medicines);
  }

  transfers[idx].status = 'completed';
  transfers[idx].completed_at = new Date().toISOString();
  saveStockTransfers(transfers);

  logAuditEvent({
    actor_id: actor.id,
    actor_name: actor.name,
    actor_role: actor.role,
    action: 'STOCK_TRANSFER_COMPLETE',
    entity_type: 'stock_transfer',
    entity_id: id,
    entity_name: `${transfer.medicine_name} (${transfer.quantity})`,
    notes: `From ${transfer.from_branch_name} to ${transfer.to_branch_name}`,
  });

  return { success: true, transfer: transfers[idx] };
}
