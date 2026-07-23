'use client';

/**
 * ============================================================
 * REVIEW QUEUE — Persistent store for flagged/ambiguous items
 * ============================================================
 *
 * When a user clicks "Move to Review" on a flagged item in the Bulk
 * Processor, the item is moved here. It is PERSISTED to:
 *   1. localStorage (immediate, offline-first)
 *   2. Supabase DB via dbSave (cross-device sync)
 *
 * Storage keys:
 *   - localStorage: `po_review_queue_{accountId}`
 *   - DB model: ReviewQueueItem (Prisma)
 *
 * Items remain here until the user explicitly:
 *   - Approves them (moves to inventory)
 *   - Edits & approves them (moves to inventory with new values)
 *   - Deletes them (permanently discarded)
 *
 * They NEVER auto-expire — flagged items stay until user acts on them.
 * ============================================================
 */

import { dbSave, getCurrentAccountId } from './store';
import { bulkProcessMedicines } from './store';

export interface ReviewQueueItem {
  id: string;                    // Unique ID for this review entry
  account_id: string;            // Multi-tenant isolation
  added_at: string;              // ISO timestamp when moved to review
  source: string;                // 'bulk_processor' | 'manual' | etc.
  file_name: string | null;      // Original upload filename (if applicable)
  // The flagged item's original data (what user uploaded)
  medicine_name: string;
  price: number;
  stock_quantity: number;
  expiry_date: string;
  match_type: 'new' | 'update' | 'ambiguous';
  match_confidence?: number;
  matched_medicine_id?: string;
  matched_medicine_name?: string;
  flag_reasons: string[];        // Why it was flagged (e.g. "ambiguous date", "price anomaly")
  units_per_pack?: number;
  // Optional: original CSV row data for reference
  raw_data?: Record<string, unknown>;
}

const QUEUE_KEY_PREFIX = 'po_review_queue_';

function getQueueKey(accountId: string): string {
  return `${QUEUE_KEY_PREFIX}${accountId}`;
}

function readQueue(accountId: string): ReviewQueueItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = window.localStorage.getItem(getQueueKey(accountId));
    if (!data) return [];
    const items = JSON.parse(data) as ReviewQueueItem[];
    // Deserialize flag_reasons — it may be stored as a JSON string (from DB sync)
    // or as an array (from localStorage). Normalize to array.
    for (const item of items) {
      if (typeof item.flag_reasons === 'string') {
        try {
          item.flag_reasons = JSON.parse(item.flag_reasons);
        } catch {
          item.flag_reasons = [];
        }
      }
      if (!Array.isArray(item.flag_reasons)) {
        item.flag_reasons = [];
      }
    }
    return items;
  } catch {
    return [];
  }
}

function writeQueue(accountId: string, items: ReviewQueueItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getQueueKey(accountId), JSON.stringify(items));
    // Persist to Supabase DB (fire-and-forget, with retry logic in dbSave)
    dbSave('review_queue', items).catch((err) => {
      console.error('[ReviewQueue] DB sync failed (localStorage still has data):', err);
    });
  } catch (e) {
    console.error('[ReviewQueue] localStorage write failed:', e);
  }
}

/**
 * Add an item to the review queue.
 * Returns the created item (with generated ID).
 */
export function addToReviewQueue(
  item: Omit<ReviewQueueItem, 'id' | 'added_at' | 'account_id'>
): ReviewQueueItem | null {
  const accountId = getCurrentAccountId();
  if (!accountId) {
    console.error('[ReviewQueue] No active account — cannot add item');
    return null;
  }

  const newItem: ReviewQueueItem = {
    ...item,
    id: `rq-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`,
    account_id: accountId,
    added_at: new Date().toISOString(),
  };

  const queue = readQueue(accountId);
  queue.unshift(newItem); // Most recent first
  writeQueue(accountId, queue);

  return newItem;
}

/**
 * Get all review queue items for the current account.
 */
export function getReviewQueue(): ReviewQueueItem[] {
  const accountId = getCurrentAccountId();
  if (!accountId) return [];
  return readQueue(accountId);
}

/**
 * Remove an item from the review queue by ID.
 * (Used after user approves/edits it, or explicitly deletes it.)
 */
export function removeFromReviewQueue(itemId: string): boolean {
  const accountId = getCurrentAccountId();
  if (!accountId) return false;

  const queue = readQueue(accountId);
  const filtered = queue.filter(item => item.id !== itemId);
  if (filtered.length === queue.length) {
    return false; // Item not found
  }
  writeQueue(accountId, filtered);
  return true;
}

/**
 * Update an item in the review queue (e.g., user edited fields).
 */
export function updateReviewQueueItem(
  itemId: string,
  updates: Partial<Pick<ReviewQueueItem, 'medicine_name' | 'price' | 'stock_quantity' | 'expiry_date'>>
): boolean {
  const accountId = getCurrentAccountId();
  if (!accountId) return false;

  const queue = readQueue(accountId);
  const idx = queue.findIndex(item => item.id === itemId);
  if (idx === -1) return false;

  queue[idx] = { ...queue[idx], ...updates };
  writeQueue(accountId, queue);
  return true;
}

/**
 * Approve a review queue item — moves it to inventory via bulkProcessMedicines.
 * Optionally takes editedValues to override the original item's fields.
 *
 * Returns:
 *   - { success: true } on genuine save
 *   - { success: false, error } on failure (with exact error message)
 */
export async function approveReviewQueueItem(
  itemId: string,
  editedValues?: Partial<Pick<ReviewQueueItem, 'medicine_name' | 'price' | 'stock_quantity' | 'expiry_date'>>
): Promise<{ success: boolean; error?: string; saved?: number; updated?: number }> {
  const accountId = getCurrentAccountId();
  if (!accountId) {
    return { success: false, error: 'No active account' };
  }

  const queue = readQueue(accountId);
  const item = queue.find(i => i.id === itemId);
  if (!item) {
    return { success: false, error: 'Item not found in review queue' };
  }

  // Apply edits if provided
  const finalName = editedValues?.medicine_name ?? item.medicine_name;
  const finalPrice = editedValues?.price ?? item.price;
  const finalStock = editedValues?.stock_quantity ?? item.stock_quantity;
  const finalExpiry = editedValues?.expiry_date ?? item.expiry_date;

  // Validate — reject invalid data (NEVER create broken records)
  if (!finalName || finalName.trim().length === 0) {
    return { success: false, error: 'Medicine name is required' };
  }
  if (!finalPrice || finalPrice <= 0) {
    return { success: false, error: `Invalid price: ${finalPrice}` };
  }
  if (finalStock === null || finalStock === undefined || finalStock < 0) {
    return { success: false, error: `Invalid stock: ${finalStock}` };
  }
  if (!finalExpiry) {
    return { success: false, error: 'Expiry date is required' };
  }

  // Call bulkProcessMedicines — this is the SAME function the Bulk Processor uses,
  // so the item goes through the exact same Add/Update logic as a fresh upload.
  try {
    const result = await bulkProcessMedicines([{
      medicine_name: finalName,
      price: finalPrice,
      stock_quantity: finalStock,
      expiry_date: finalExpiry,
      match_type: item.match_type === 'ambiguous' ? 'new' : item.match_type,
      matched_medicine_id: item.matched_medicine_id,
      units_per_pack: item.units_per_pack,
    }]);

    // Only remove from queue if genuinely saved
    if (result.saved > 0 || result.updated > 0) {
      removeFromReviewQueue(itemId);
      return {
        success: true,
        saved: result.saved,
        updated: result.updated,
      };
    } else {
      // Save failed — keep in queue, return errors
      return {
        success: false,
        error: result.errors.join('; ') || 'Save failed (no items saved/updated)',
      };
    }
  } catch (e: any) {
    return { success: false, error: e.message || 'Unknown error during approval' };
  }
}

/**
 * Permanently delete a review queue item (user chose to discard).
 */
export function deleteReviewQueueItem(itemId: string): boolean {
  return removeFromReviewQueue(itemId);
}

/**
 * Get count of items in review queue (for badge display).
 */
export function getReviewQueueCount(): number {
  return getReviewQueue().length;
}
