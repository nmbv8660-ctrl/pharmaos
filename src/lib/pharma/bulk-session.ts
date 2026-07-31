'use client';

/**
 * Bulk Upload Edit Session — 30-minute editable window
 *
 * After a bulk upload save, a session record is created containing:
 * - Which medicines were in this batch (IDs + names)
 * - Pre-save vs post-save data (for audit trail)
 * - Timestamp (for 30-minute expiry)
 *
 * During the 30-minute window, the user can chat in Roman Urdu to
 * make corrections to ONLY the medicines in this batch.
 * After expiry, the chat disables and changes must go through
 * the normal inventory edit flow.
 *
 * Storage: localStorage key `po_bulk_session_{accountId}_{timestamp}`
 */

import { getMedicines, saveMedicines, getInventory, saveInventory, invalidateBranchMedsCache, getBranchFilter } from './store';
import type { Medicine, Inventory } from './types';

// ============================================================
// TYPES
// ============================================================

export interface BatchMedicineRecord {
  medicine_id: string;
  medicine_name: string;
  match_type: 'new' | 'update';
  pre_save: {
    price: number | null;
    stock: number | null;
    expiry: string | null;
  };
  post_save: {
    price: number;
    stock: number;
    expiry: string;
  };
}

export interface SessionChange {
  timestamp: string;
  medicine_id: string;
  medicine_name: string;
  field: 'price' | 'stock' | 'expiry';
  old_value: string;
  new_value: string;
  user_message: string;
}

export interface BulkEditSession {
  session_id: string;
  account_id: string;
  created_at: string; // ISO timestamp
  expires_at: string; // ISO timestamp (created_at + 30 min)
  batch_medicines: BatchMedicineRecord[];
  changes: SessionChange[]; // audit trail of all edits made during session
  status: 'active' | 'expired';
}

const SESSION_DURATION_MS = 30 * 60 * 1000; // 30 minutes
const SESSION_KEY_PREFIX = 'po_bulk_session_';

// ============================================================
// SESSION MANAGEMENT
// ============================================================

/**
 * Create a new bulk edit session after a successful save.
 * Returns the session record, which is stored in localStorage.
 */
export function createBulkSession(
  accountId: string,
  batchMedicines: BatchMedicineRecord[]
): BulkEditSession {
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DURATION_MS);

  const session: BulkEditSession = {
    session_id: `bulk-sess-${now.getTime().toString(36)}-${Math.random().toString(36).substr(2, 6)}`,
    account_id: accountId,
    created_at: now.toISOString(),
    expires_at: expires.toISOString(),
    batch_medicines: batchMedicines,
    changes: [],
    status: 'active',
  };

  // Store in localStorage (per-account)
  const key = `${SESSION_KEY_PREFIX}${accountId}`;
  writeSession(key, session);

  return session;
}

/**
 * Get the active session for an account, or null if none/expired.
 * Automatically marks expired sessions and cleans them up.
 */
export function getActiveSession(accountId: string): BulkEditSession | null {
  const key = `${SESSION_KEY_PREFIX}${accountId}`;
  const session = readSession(key);
  if (!session) return null;

  // Check expiry
  const now = new Date();
  const expires = new Date(session.expires_at);
  if (now >= expires) {
    if (session.status === 'active') {
      session.status = 'expired';
      writeSession(key, session);
    }
    return null; // Return null for expired (chat disabled)
  }

  return session;
}

/**
 * Get session info for display (even if expired — to show "expired" message).
 */
export function getSessionInfo(accountId: string): { session: BulkEditSession | null; minutesRemaining: number; isExpired: boolean } {
  const key = `${SESSION_KEY_PREFIX}${accountId}`;
  const session = readSession(key);
  if (!session) return { session: null, minutesRemaining: 0, isExpired: false };

  const now = new Date();
  const expires = new Date(session.expires_at);
  const msRemaining = expires.getTime() - now.getTime();
  const minutesRemaining = Math.max(0, Math.ceil(msRemaining / 60000));
  const isExpired = msRemaining <= 0;

  if (isExpired && session.status === 'active') {
    session.status = 'expired';
    writeSession(key, session);
  }

  return { session, minutesRemaining, isExpired };
}

/**
 * Find a medicine in the session batch by name (fuzzy match).
 * Returns the medicine record + match confidence.
 * If multiple matches, returns all candidates (for disambiguation).
 */
export function findMedicineInBatch(
  session: BulkEditSession,
  query: string
): { exactMatch: BatchMedicineRecord | null; candidates: BatchMedicineRecord[] } {
  const queryLower = query.toLowerCase().trim();
  const queryNorm = queryLower.replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();

  const candidates: BatchMedicineRecord[] = [];

  for (const med of session.batch_medicines) {
    const medNameLower = med.medicine_name.toLowerCase().trim();
    const medNameNorm = medNameLower.replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();

    // Exact match
    if (medNameLower === queryLower || medNameNorm === queryNorm) {
      return { exactMatch: med, candidates: [med] };
    }

    // Contains match (query is substring of medicine name or vice versa)
    if (medNameNorm.includes(queryNorm) || queryNorm.includes(medNameNorm)) {
      candidates.push(med);
    }
    // Starts-with match
    else if (medNameNorm.startsWith(queryNorm) || queryNorm.startsWith(medNameNorm)) {
      candidates.push(med);
    }
  }

  return { exactMatch: null, candidates };
}

/**
 * Apply a change to a medicine in the session AND in the actual inventory.
 * Records the change in the session's audit trail.
 */
export async function applySessionChange(
  accountId: string,
  medicineId: string,
  field: 'price' | 'stock' | 'expiry',
  newValue: number | string,
  userMessage: string
): Promise<{ success: boolean; error?: string; oldValue?: string; medicineName?: string; dbSynced?: boolean }> {
  const key = `${SESSION_KEY_PREFIX}${accountId}`;
  const session = readSession(key);
  if (!session) return { success: false, error: 'No active session found' };
  if (session.status === 'expired') {
    return { success: false, error: 'Session expired — edit via inventory page' };
  }

  const batchMed = session.batch_medicines.find(m => m.medicine_id === medicineId);
  if (!batchMed) {
    return { success: false, error: 'Medicine not in this batch — cannot edit via session' };
  }

  const oldValue = field === 'price' ? String(batchMed.post_save.price)
    : field === 'stock' ? String(batchMed.post_save.stock)
    : batchMed.post_save.expiry;

  const medicines = getMedicines();
  const medIdx = medicines.findIndex(m => m.id === medicineId);
  if (medIdx === -1) {
    return { success: false, error: 'Medicine not found in inventory' };
  }
  const med = medicines[medIdx];

  let parsedNewValue: number | string = newValue;
  let medicineChanged = false;

  if (field === 'price') {
    let priceStr = String(newValue).replace(/[^0-9.]/g, '');
    priceStr = priceStr.replace(/^\.+/, '');
    const parts = priceStr.split('.');
    if (parts.length > 2) priceStr = parts[0] + '.' + parts.slice(1).join('');
    const price = Number(priceStr);
    if (isNaN(price) || price < 0) return { success: false, error: 'Invalid price' };
    parsedNewValue = price;
    med.sale_price = price;
    med.mrp = price;
    med.purchase_price = Math.round(price * 0.85);
    batchMed.post_save.price = price;
    medicineChanged = true;
  } else if (field === 'stock') {
    let stockStr = String(newValue).replace(/[^0-9.]/g, '');
    stockStr = stockStr.replace(/^\.+/, '');
    const stock = Number(stockStr);
    if (isNaN(stock) || stock < 0) return { success: false, error: 'Invalid stock quantity' };
    parsedNewValue = stock;
    med.total_stock = stock;
    batchMed.post_save.stock = stock;
    medicineChanged = true;
  } else if (field === 'expiry') {
    const expiry = String(newValue).trim();
    parsedNewValue = expiry;
    med.nearest_expiry = expiry;
    batchMed.post_save.expiry = expiry;
    medicineChanged = true;
  }

  // CRITICAL FIX: Update the INVENTORY BATCHES too
  const inventory = getInventory();
  const activeBranchId = getBranchFilter();
  let medBatches = inventory.filter(inv =>
    inv.medicine_id === medicineId &&
    (activeBranchId ? (inv.branch_id || null) === activeBranchId : true)
  );
  if (medBatches.length === 0) {
    medBatches = inventory.filter(inv => inv.medicine_id === medicineId);
  }

  let inventoryChanged = false;

  if (field === 'price') {
    const price = parsedNewValue as number;
    for (const inv of medBatches) {
      inv.sale_price = price;
      inv.purchase_price = Math.round(price * 0.85);
    }
    inventoryChanged = medBatches.length > 0;
  } else if (field === 'stock') {
    const newTotal = parsedNewValue as number;
    const targetExpiry = batchMed.post_save.expiry;
    const targetPrice = batchMed.post_save.price;
    let targetBatch: Inventory | undefined = medBatches.find(b =>
      b.expiry_date === targetExpiry && (b.sale_price ?? med.sale_price) === targetPrice
    );
    if (!targetBatch && medBatches.length === 1) targetBatch = medBatches[0];
    if (!targetBatch && medBatches.length > 1) targetBatch = medBatches[medBatches.length - 1];
    if (targetBatch) {
      const otherBatchesTotal = medBatches.filter(b => b.id !== targetBatch!.id).reduce((sum, b) => sum + b.quantity, 0);
      const newBatchQty = Math.max(0, newTotal - otherBatchesTotal);
      const delta = newBatchQty - targetBatch.quantity;
      targetBatch.quantity = newBatchQty;
      targetBatch.initial_quantity = Math.max(0, targetBatch.initial_quantity + delta);
      inventoryChanged = true;
    }
  } else if (field === 'expiry') {
    const newExpiry = parsedNewValue as string;
    const targetExpiry = batchMed.post_save.expiry;
    const targetPrice = batchMed.post_save.price;
    let targetBatch: Inventory | undefined = medBatches.find(b =>
      b.expiry_date === targetExpiry && (b.sale_price ?? med.sale_price) === targetPrice
    );
    if (!targetBatch && medBatches.length === 1) targetBatch = medBatches[0];
    if (targetBatch) {
      targetBatch.expiry_date = newExpiry;
      inventoryChanged = true;
    } else if (medBatches.length > 0) {
      for (const inv of medBatches) { inv.expiry_date = newExpiry; }
      inventoryChanged = true;
    }
  }

  let dbSynced = true;
  if (medicineChanged) {
    try { const ok = await saveMedicines(medicines); if (!ok) dbSynced = false; } catch { dbSynced = false; }
  }
  if (inventoryChanged) {
    try { const ok = await saveInventory(inventory); if (!ok) dbSynced = false; } catch { dbSynced = false; }
  }
  invalidateBranchMedsCache();

  // Record change in audit trail
  session.changes.push({
    timestamp: new Date().toISOString(),
    medicine_id: medicineId,
    medicine_name: batchMed.medicine_name,
    field,
    old_value: oldValue,
    new_value: String(parsedNewValue),
    user_message: userMessage,
  });
  writeSession(key, session);

  return { success: true, oldValue, medicineName: batchMed.medicine_name, dbSynced };
}

/**
 * Clear the session (called on new upload or manual reset).
 */
export function clearSession(accountId: string): void {
  const key = `${SESSION_KEY_PREFIX}${accountId}`;
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(key);
  }
}

// ============================================================
// INTERNAL HELPERS
// ============================================================

function readSession(key: string): BulkEditSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = window.localStorage.getItem(key);
    if (!data) return null;
    return JSON.parse(data) as BulkEditSession;
  } catch {
    return null;
  }
}

function writeSession(key: string, session: BulkEditSession): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(session));
  } catch {
    // localStorage quota or serialization error — silently fail
  }
}
