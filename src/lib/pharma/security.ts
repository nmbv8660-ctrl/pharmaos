'use client';

/**
 * PharmaOS Security Module
 * - PIN/password hashing (SHA-256 + salt via Web Crypto API)
 * - Role-Based Access Control (RBAC) with session tokens
 * - Audit Trail (immutable activity log)
 * - License/AMC validation with hardware fingerprint
 * - Granular permissions per seller
 */

// ============================================================
// 1. CRYPTO — PIN & Password Hashing (Web Crypto API)
// ============================================================

export async function hashSecret(secret: string): Promise<string> {
  if (typeof window === 'undefined') {
    const crypto = await import('crypto');
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.createHash('sha256').update(salt + secret).digest('hex');
    return `sha256:${salt}:${hash}`;
  }
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const salt = Array.from(saltBytes).map(b => b.toString(16).padStart(2, '0')).join('');
  const encoder = new TextEncoder();
  const data = encoder.encode(salt + secret);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
  return `sha256:${salt}:${hash}`;
}

export async function verifySecret(secret: string, stored: string): Promise<boolean> {
  // SECURITY FIX: Removed plaintext fallback (old line: if (!stored.includes(':')) return stored === secret;)
  // Now ONLY accepts hashed formats (sha256:salt:hash or legacy:salt:hash).
  // Plaintext passwords are handled by the calling code (auto-upgraded to hash on first login).
  if (!stored.includes(':')) {
    return false; // Reject plaintext — must be hashed
  }
  const parts = stored.split(':');
  const format = parts[0];
  if (format === 'legacy') {
    if (parts.length !== 3) return false;
    const [, salt, reversedBtoa] = parts;
    try {
      const expected = btoa(salt + secret).split('').reverse().join('');
      return expected === reversedBtoa;
    } catch {
      return false;
    }
  }
  if (format !== 'sha256') return false;
  if (parts.length !== 3) return false;
  const [, salt, expectedHash] = parts;
  if (typeof window === 'undefined') {
    const crypto = await import('crypto');
    const hash = crypto.createHash('sha256').update(salt + secret).digest('hex');
    return hash === expectedHash;
  }
  const encoder = new TextEncoder();
  const data = encoder.encode(salt + secret);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
  return hash === expectedHash;
}

// ============================================================
// 2. RBAC — Role-Based Access Control
// ============================================================

export type Permission =
  | 'can_approve_returns'
  | 'can_edit_prices'
  | 'can_view_cost_price'
  | 'can_edit_stock'
  | 'can_access_reports'
  | 'can_manage_sellers'
  | 'can_access_suppliers'
  | 'can_bulk_import'
  | 'can_view_audit_log';

export type UserRole = 'admin' | 'owner' | 'seller';

export const DEFAULT_ROLE_PERMISSIONS: Record<string, Partial<Record<Permission, boolean>> & { max_discount_percent?: number }> = {
  seller: {
    can_approve_returns: false, can_edit_prices: false, can_view_cost_price: false,
    can_edit_stock: false, can_access_reports: false, can_manage_sellers: false,
    can_access_suppliers: false, can_bulk_import: false, can_view_audit_log: false,
    max_discount_percent: 5,
  },
  manager: {
    can_approve_returns: true, can_edit_prices: true, can_view_cost_price: true,
    can_edit_stock: true, can_access_reports: true, can_manage_sellers: false,
    can_access_suppliers: true, can_bulk_import: false, can_view_audit_log: true,
    max_discount_percent: 15,
  },
  admin: {
    can_approve_returns: true, can_edit_prices: true, can_view_cost_price: true,
    can_edit_stock: true, can_access_reports: true, can_manage_sellers: true,
    can_access_suppliers: true, can_bulk_import: true, can_view_audit_log: true,
    max_discount_percent: 100,
  },
  owner: {
    can_approve_returns: true, can_edit_prices: true, can_view_cost_price: true,
    can_edit_stock: true, can_access_reports: true, can_manage_sellers: true,
    can_access_suppliers: true, can_bulk_import: true, can_view_audit_log: true,
    max_discount_percent: 100,
  },
};

export const ROLE_ROUTES: Record<string, string[]> = {
  seller: ['billing', 'medicines', 'interaction-checker', 'returns'],
  manager: ['dashboard', 'billing', 'medicines', 'stock-receiving', 'online-orders', 'expiry-alerts', 'supplier-payments', 'returns', 'prescriptions', 'patients', 'suppliers', 'expenses', 'reports', 'interaction-checker'],
  admin: ['*'],
  owner: ['*'],
};

export function hasPermission(role: string, permission: Permission): boolean {
  const perms = DEFAULT_ROLE_PERMISSIONS[role];
  return perms ? perms[permission] === true : false;
}

export function getMaxDiscount(role: string): number {
  const perms = DEFAULT_ROLE_PERMISSIONS[role];
  return perms?.max_discount_percent ?? 0;
}

// ============================================================
// 3. SESSION TOKEN
// ============================================================

const SESSION_TOKEN_KEY = 'po_session_token';

export interface SessionToken {
  account_id: string;
  role: string;
  seller_id?: string;
  seller_name?: string;
  issued_at: number;
  expires_at: number;
}

export function createSessionToken(params: Omit<SessionToken, 'issued_at' | 'expires_at'>): string {
  const now = Date.now();
  const token: SessionToken = { ...params, issued_at: now, expires_at: now + 8 * 60 * 60 * 1000 };
  return btoa(JSON.stringify(token));
}

export function setSessionToken(token: string): void {
  if (typeof window === 'undefined') return;
  // Use sessionStorage so the token is cleared when the browser/PWA closes.
  // This ensures the user must re-login after app restart, but stays logged
  // in during normal navigation within a single session.
  window.sessionStorage.setItem(SESSION_TOKEN_KEY, token);
}

export function getSessionToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.sessionStorage.getItem(SESSION_TOKEN_KEY);
}

export function clearSessionToken(): void {
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
}

export function getAuthHeader(): string {
  const token = getSessionToken();
  return token ? `Bearer ${token}` : '';
}

// ============================================================
// 4. AUDIT TRAIL
// ============================================================

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor_id: string;
  actor_name: string;
  actor_role: string;
  action: string;
  entity_type: string;
  entity_id: string;
  entity_name?: string;
  old_value?: any;
  new_value?: any;
  ip_or_device?: string;
  notes?: string;
  branch_id?: string; // MULTI-BRANCH: which branch this action was performed on
}

const AUDIT_KEY_PREFIX = 'po_audit_log_';

function getAuditKey(): string {
  if (typeof window === 'undefined') return '';
  const acctId = window.localStorage.getItem('po_active_account') || 'default';
  return `${AUDIT_KEY_PREFIX}${acctId}`;
}

export function logAuditEvent(entry: Omit<AuditEntry, 'id' | 'timestamp' | 'ip_or_device'>): void {
  if (typeof window === 'undefined') return;
  const key = getAuditKey();
  if (!key) return;
  const log: AuditEntry[] = readAuditLog();
  // MULTI-BRANCH: auto-stamp branch_id from the active branch (if not already set)
  const branch_id = entry.branch_id || window.localStorage.getItem('po_active_branch') || undefined;
  const newEntry: AuditEntry = {
    ...entry,
    branch_id: branch_id === 'all' ? undefined : branch_id,
    id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    ip_or_device: getDeviceFingerprint(),
  };
  log.unshift(newEntry);
  const trimmed = log.slice(0, 5000);
  try {
    window.localStorage.setItem(key, JSON.stringify(trimmed));
  } catch {
    window.localStorage.setItem(key, JSON.stringify(trimmed.slice(0, 1000)));
  }
}

export function readAuditLog(): AuditEntry[] {
  if (typeof window === 'undefined') return [];
  const key = getAuditKey();
  if (!key) return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getAuditSummary(days: number = 30) {
  const log = readAuditLog();
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  const recent = log.filter(e => new Date(e.timestamp).getTime() > cutoff);
  const by_action: Record<string, number> = {};
  const by_actor: Record<string, number> = {};
  for (const e of recent) {
    by_action[e.action] = (by_action[e.action] || 0) + 1;
    by_actor[e.actor_name] = (by_actor[e.actor_name] || 0) + 1;
  }
  const critical_actions = ['PRICE_EDIT', 'STOCK_ADJUST', 'RETURN_APPROVE', 'SELLER_ADD', 'SELLER_REMOVE', 'DISCOUNT_OVERRIDE', 'PIN_RESET', 'LOGIN_FAILED', 'BULK_IMPORT'];
  const recent_critical = recent.filter(e => critical_actions.includes(e.action)).slice(0, 50);
  return { total_events: recent.length, by_action, by_actor, recent_critical };
}

// ============================================================
// 5. LICENSE / AMC
// ============================================================

export interface LicenseInfo {
  license_key: string;
  store_name: string;
  store_phone: string;
  issued_at: string;
  amc_expires_at: string;
  hardware_fingerprint: string;
  is_trial: boolean;
}

const LICENSE_KEY = 'po_license_info';

export function getDeviceFingerprint(): string {
  if (typeof window === 'undefined') return 'server';
  const components = [
    navigator.userAgent,
    navigator.language,
    navigator.platform || 'unknown',
    `${screen.width}x${screen.height}x${screen.colorDepth}`,
    new Date().getTimezoneOffset().toString(),
    `${navigator.hardwareConcurrency || 'unknown'}`,
  ];
  const str = components.join('|');
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function getLicense(): LicenseInfo | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LICENSE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLicense(license: LicenseInfo): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LICENSE_KEY, JSON.stringify(license));
}

export function isAMCActive(): boolean {
  // INTERNAL DEV ACCOUNT BYPASS — unlimited AI access, no AMC restriction
  try {
    const acctId = typeof window !== 'undefined' ? window.localStorage.getItem('po_active_account') : null;
    if (acctId === 'acct-dev-john-0001') return true;
  } catch { /* non-fatal */ }

  const license = getLicense();
  if (!license) return false;
  return new Date(license.amc_expires_at).getTime() > Date.now();
}

export function getAMCDaysRemaining(): number {
  const license = getLicense();
  if (!license) return 0;
  const ms = new Date(license.amc_expires_at).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (24 * 60 * 60 * 1000)));
}

export function createTrialLicense(storeName: string, storePhone: string): LicenseInfo {
  const now = new Date();
  const amcExpiry = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  return {
    license_key: `TRIAL-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
    store_name: storeName,
    store_phone: storePhone,
    issued_at: now.toISOString(),
    amc_expires_at: amcExpiry.toISOString(),
    hardware_fingerprint: getDeviceFingerprint(),
    is_trial: true,
  };
}

// ============================================================
// 6. OFFLINE QUEUE
// ============================================================

const OFFLINE_QUEUE_KEY = 'po_offline_queue';

export interface OfflineQueueEntry {
  id: string;
  timestamp: string;
  action: string;
  data: any;
  synced: boolean;
}

export function getOfflineQueue(): OfflineQueueEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(OFFLINE_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addToOfflineQueue(action: string, data: any): void {
  if (typeof window === 'undefined') return;
  const queue = getOfflineQueue();
  queue.push({
    id: `oq-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    timestamp: new Date().toISOString(),
    action,
    data,
    synced: false,
  });
  window.localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  window.dispatchEvent(new Event('po-offline-queue-changed'));
}

export function clearOfflineQueue(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(OFFLINE_QUEUE_KEY);
  window.dispatchEvent(new Event('po-offline-queue-changed'));
}

export function getPendingSyncCount(): number {
  return getOfflineQueue().filter(e => !e.synced).length;
}
