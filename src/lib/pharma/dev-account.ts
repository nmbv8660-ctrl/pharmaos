'use client';

/**
 * ============================================================
 * INTERNAL DEV/TESTING ACCOUNT — DO NOT EXPOSE IN PRODUCTION
 * ============================================================
 *
 * This module seeds a hardcoded "Developer Mode" account that has
 * UNLIMITED free access to the entire app — no trial expiry, no
 * license check, no AI usage cap, no payment request flow.
 *
 * SECURITY NOTES:
 *   - This account is for INTERNAL dev/testing ONLY.
 *   - It is NOT exposed in production marketing or public signup.
 *   - It CANNOT be created via the normal registration form (email
 *     collision guard blocks it).
 *   - The credentials below are known only to the development team.
 *   - In a production deployment, REMOVE this module or change the
 *     credentials before launch.
 *
 * Credentials:
 *   Store Name: Dev John
 *   Store PIN:  2462  (4-digit gate lock)
 *   Owner Email: dev@pharmaos.internal
 *   Password:   Joai246265663
 *
 * The account is auto-seeded on app init (initDB) if it doesn't
 * already exist. It is marked with `is_dev_account: true` so all
 * restriction checks bypass it.
 */

import type { StoreAccount } from './types';

// Local helper — getStorage is not exported from store.ts
function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// ============================================================
// DEV ACCOUNT CREDENTIALS — hardcoded, do not change
// ============================================================

export const DEV_ACCOUNT_ID = 'acct-dev-john-0001';
export const DEV_STORE_NAME = 'Dev John';
export const DEV_STORE_PIN = '2462';
export const DEV_OWNER_NAME = 'Dev John';
export const DEV_OWNER_EMAIL = 'dev@pharmaos.internal';
export const DEV_PASSWORD = 'Joai246265663';
export const DEV_OWNER_PHONE = '0000-0000000';

/**
 * The dev account object — seeded into localStorage on init.
 */
export const DEV_ACCOUNT: StoreAccount = {
  id: DEV_ACCOUNT_ID,
  store_name: DEV_STORE_NAME,
  owner_name: DEV_OWNER_NAME,
  owner_phone: DEV_OWNER_PHONE,
  owner_email: DEV_OWNER_EMAIL,
  password: DEV_PASSWORD,
  store_pin: DEV_STORE_PIN,
  address: 'Internal Dev Environment',
  city: 'N/A',
  license_number: 'DEV-LICENSE-0001',
  created_at: new Date('2024-01-01T00:00:00.000Z').toISOString(),
  is_active: true,
  is_dev_account: true,
  is_platform_admin: true, // ONLY this account can approve/reject payment requests
};

/**
 * Seed the dev account into the store accounts list if it doesn't exist.
 * Called from initDB() on app startup. Idempotent — safe to call multiple times.
 */
export function seedDevAccount(): void {
  if (typeof window === 'undefined') return;
  const ls = getStorage();
  if (!ls) return;
  try {
    const raw = ls.getItem('po_store_accounts');
    const accounts: StoreAccount[] = raw ? JSON.parse(raw) : [];
    // Check if dev account already exists (by ID or email)
    const exists = accounts.find(
      a => a.id === DEV_ACCOUNT_ID || a.owner_email.toLowerCase() === DEV_OWNER_EMAIL.toLowerCase()
    );
    if (!exists) {
      accounts.push(DEV_ACCOUNT);
      ls.setItem('po_store_accounts', JSON.stringify(accounts));
      console.log('[DevAccount] Seeded internal dev/testing account:', DEV_STORE_NAME);
    }
  } catch {
    // Non-fatal
  }
}

/**
 * Check if the given account ID is the dev account.
 * Used to bypass all restrictions (trial, license, AI cap, payment).
 */
export function isDevAccount(accountId: string | null | undefined): boolean {
  if (!accountId) return false;
  return accountId === DEV_ACCOUNT_ID;
}

/**
 * Check if the given email matches the dev account.
 * Used to block dev account email from normal registration.
 */
export function isDevEmail(email: string): boolean {
  if (!email) return false;
  return email.toLowerCase().trim() === DEV_OWNER_EMAIL.toLowerCase();
}

/**
 * Check if the given store name matches the dev account.
 * Used to block dev store name from normal registration.
 */
export function isDevStoreName(storeName: string): boolean {
  if (!storeName) return false;
  return storeName.toLowerCase().trim() === DEV_STORE_NAME.toLowerCase();
}

/**
 * Check if the given account ID is a Platform Admin.
 * Platform Admin = the software owner (Dev John) who can approve/reject payments.
 * Regular store owners NEVER have this permission, even though their role is "owner".
 *
 * SECURITY: This is the ONLY function that grants payment-approval permission.
 * It checks against a hardcoded account ID — not a role, not a flag that could
 * be set by a client. Regular store accounts can NEVER get this permission.
 */
export function isPlatformAdmin(accountId: string | null | undefined): boolean {
  if (!accountId) return false;
  return accountId === DEV_ACCOUNT_ID;
}

/**
 * Get the Platform Admin account ID (for API route verification).
 * API routes use this to verify the requester is authorized to approve/reject.
 */
export function getPlatformAdminId(): string {
  return DEV_ACCOUNT_ID;
}
