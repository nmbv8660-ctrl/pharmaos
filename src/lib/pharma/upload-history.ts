'use client';

/**
 * Upload History Store — 50-minute persistent upload records
 *
 * After any file is processed, a history record is created containing:
 * - Upload timestamp
 * - Total rows processed
 * - Full results summary (match types, flags, stats)
 * - Full items array (so user can view the complete results table later)
 *
 * Each history entry has its OWN independent 50-minute countdown.
 * Multiple uploads within the window = multiple independent entries.
 *
 * CRITICAL SAFETY: When a history entry expires (after 50 min), ONLY the
 * history/UI record is deleted. This does NOT delete, revert, or modify
 * any medicines that were already saved to inventory through that upload.
 * The history expiry is purely a UI/session-record cleanup — it has ZERO
 * effect on actual inventory data. This distinction must NEVER be violated.
 *
 * Storage: localStorage key `po_upload_history_{accountId}`
 */

import type { ProcessingSummary } from './bulk-processor';

export interface UploadHistoryEntry {
  history_id: string;
  uploaded_at: string; // ISO timestamp
  expires_at: string;  // ISO timestamp (uploaded_at + 50 min)
  file_name: string | null;
  total_rows: number;
  summary: ProcessingSummary; // Full snapshot of results
}

const HISTORY_DURATION_MS = 50 * 60 * 1000; // 50 minutes
const HISTORY_KEY_PREFIX = 'po_upload_history_';

/**
 * Add a new upload history entry.
 * Each entry has its own independent 50-minute timer.
 */
export function addUploadHistory(accountId: string, summary: ProcessingSummary, fileName: string | null): UploadHistoryEntry {
  const now = new Date();
  const expires = new Date(now.getTime() + HISTORY_DURATION_MS);

  const entry: UploadHistoryEntry = {
    history_id: `upload-${now.getTime().toString(36)}-${Math.random().toString(36).substr(2, 6)}`,
    uploaded_at: now.toISOString(),
    expires_at: expires.toISOString(),
    file_name: fileName,
    total_rows: summary.total_rows,
    summary: summary,
  };

  // Get existing history
  const existing = getUploadHistory(accountId);

  // Add new entry at the beginning (most recent first)
  const updated = [entry, ...existing];

  // Save (limit to 10 entries to prevent localStorage bloat)
  writeHistory(accountId, updated.slice(0, 10));

  return entry;
}

/**
 * Get all non-expired upload history entries for an account.
 * Expired entries are automatically removed (UI cleanup only — does NOT affect inventory).
 */
export function getUploadHistory(accountId: string): UploadHistoryEntry[] {
  const key = `${HISTORY_KEY_PREFIX}${accountId}`;
  const raw = readHistory(key);
  if (!raw || raw.length === 0) return [];

  const now = new Date();
  const valid = raw.filter(e => new Date(e.expires_at) > now);

  // If some entries expired, clean them up in storage
  // CRITICAL: This cleanup ONLY removes the history/UI record.
  // It does NOT touch any medicines saved to inventory.
  if (valid.length !== raw.length) {
    writeHistory(accountId, valid);
  }

  return valid;
}

/**
 * Get minutes remaining until a history entry expires.
 */
export function getHistoryMinutesRemaining(entry: UploadHistoryEntry): number {
  const now = new Date();
  const expires = new Date(entry.expires_at);
  const msRemaining = expires.getTime() - now.getTime();
  return Math.max(0, Math.ceil(msRemaining / 60000));
}

/**
 * Delete a specific history entry by ID.
 * CRITICAL: This ONLY removes the history/UI record.
 * It does NOT delete or revert any medicines saved to inventory.
 */
export function deleteUploadHistory(accountId: string, historyId: string): void {
  const existing = getUploadHistory(accountId);
  const filtered = existing.filter(e => e.history_id !== historyId);
  writeHistory(accountId, filtered);
}

/**
 * Clear all upload history for an account (called on logout).
 * CRITICAL: This ONLY removes history/UI records.
 * It does NOT delete or revert any medicines saved to inventory.
 */
export function clearUploadHistory(accountId: string): void {
  const key = `${HISTORY_KEY_PREFIX}${accountId}`;
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(key);
  }
}

// ============================================================
// INTERNAL HELPERS
// ============================================================

function readHistory(key: string): UploadHistoryEntry[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = window.localStorage.getItem(key);
    if (!data) return null;
    return JSON.parse(data) as UploadHistoryEntry[];
  } catch {
    return null;
  }
}

function writeHistory(accountId: string, entries: UploadHistoryEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    const key = `${HISTORY_KEY_PREFIX}${accountId}`;
    window.localStorage.setItem(key, JSON.stringify(entries));
  } catch {
    // localStorage quota error — silently fail
    // If quota exceeded, try removing oldest entries
    try {
      const trimmed = entries.slice(0, 5);
      const key = `${HISTORY_KEY_PREFIX}${accountId}`;
      window.localStorage.setItem(key, JSON.stringify(trimmed));
    } catch {
      // give up
    }
  }
}
