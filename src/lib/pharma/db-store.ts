import { db } from '@/lib/db';
import type { Medicine, Sale, Seller, Inventory, Return as ReturnItem, Expense, Supplier, Branch } from './types';

/**
 * PharmaOS Database Store Layer (Task 1)
 *
 * Async functions that read/write to the Prisma/SQLite database.
 * Every function is account-scoped (account_id filter) for multi-tenant isolation.
 *
 * DESIGN:
 * - Existing sync localStorage functions (getMedicines, getSales, etc.) remain unchanged
 *   so the app continues to work as before.
 * - These async DB functions (getMedicinesDB, getSalesDB, etc.) are available for
 *   NEW features and for the migration script to push localStorage data to DB.
 * - When ready to fully migrate, callers can be progressively switched to these async
 *   versions. Function names mirror the sync ones with a "DB" suffix.
 * - To swap to Supabase/Postgres: change `provider = "sqlite"` to `"postgres"` in
 *   prisma/schema.prisma, set DATABASE_URL to the Postgres connection string, run
 *   `bun run db:push`. All these functions work unchanged.
 */

// ============================================================
// MEDICINES
// ============================================================

export async function getMedicinesDB(accountId: string): Promise<any[]> {
  const rows = await db.medicine.findMany({
    where: { account_id: accountId },
    orderBy: { name: 'asc' },
  });
  return rows.map(r => ({
    id: r.id,
    name: r.name,
    generic_name: r.generic_name || '',
    brand: r.brand || '',
    category: r.category || 'Other',
    sub_category: r.sub_category || '',
    manufacturer: r.manufacturer || '',
    dosage_form: (r.dosage_form as any) || 'Tablet',
    strength: r.strength || '',
    pack_size: r.pack_size || 1,
    unit: r.unit || 'Strip',
    units_per_pack: r.units_per_pack || 1,
    purchase_price: r.purchase_price || 0,
    sale_price: r.sale_price || 0,
    per_unit_price: r.per_unit_price || 0,
    mrp: r.mrp || 0,
    tax_percentage: r.tax_percentage || 0,
    reorder_level: r.reorder_level || 10,
    is_prescription_required: r.is_prescription_required,
    is_controlled_substance: r.is_controlled_substance,
    total_stock: r.total_stock,
    nearest_expiry: r.nearest_expiry || '',
    status: r.status as any,
  }));
}

export async function saveMedicinesDB(accountId: string, medicines: Medicine[]): Promise<void> {
  // Upsert each medicine — if ID exists, update; if not, create
  for (const m of medicines) {
    await db.medicine.upsert({
      where: { id: m.id },
      create: {
        id: m.id,
        account_id: accountId,
        name: m.name,
        generic_name: m.generic_name || null,
        brand: m.brand || null,
        category: m.category || null,
        sub_category: m.sub_category || null,
        manufacturer: m.manufacturer || null,
        dosage_form: m.dosage_form || null,
        strength: m.strength || null,
        pack_size: m.pack_size || null,
        unit: m.unit || null,
        units_per_pack: m.units_per_pack || null,
        purchase_price: m.purchase_price || null,
        sale_price: m.sale_price || null,
        per_unit_price: m.per_unit_price || null,
        mrp: m.mrp || null,
        tax_percentage: m.tax_percentage || null,
        reorder_level: m.reorder_level || null,
        is_prescription_required: m.is_prescription_required,
        is_controlled_substance: m.is_controlled_substance,
        total_stock: m.total_stock,
        nearest_expiry: m.nearest_expiry || null,
        status: m.status,
      },
      update: {
        name: m.name,
        total_stock: m.total_stock,
        sale_price: m.sale_price,
        purchase_price: m.purchase_price,
        nearest_expiry: m.nearest_expiry,
        status: m.status,
      },
    });
  }
}

// ============================================================
// INVENTORY
// ============================================================

export async function getInventoryDB(accountId: string): Promise<Inventory[]> {
  const rows = await db.inventory.findMany({
    where: { account_id: accountId },
    orderBy: { expiry_date: 'asc' },
  });
  return rows.map(r => ({
    id: r.id,
    medicine_id: r.medicine_id,
    medicine_name: r.medicine_name,
    batch_number: r.batch_number || '',
    expiry_date: r.expiry_date,
    quantity: r.quantity,
    initial_quantity: r.initial_quantity,
    purchase_price: r.purchase_price || 0,
    sale_price: r.sale_price || 0,
  }));
}

export async function saveInventoryDB(accountId: string, inventory: Inventory[]): Promise<void> {
  for (const inv of inventory) {
    await db.inventory.upsert({
      where: { id: inv.id },
      create: {
        id: inv.id,
        account_id: accountId,
        medicine_id: inv.medicine_id,
        medicine_name: inv.medicine_name,
        batch_number: inv.batch_number || null,
        expiry_date: inv.expiry_date,
        quantity: inv.quantity,
        initial_quantity: inv.initial_quantity,
        purchase_price: inv.purchase_price || null,
        sale_price: inv.sale_price || null,
      },
      update: {
        quantity: inv.quantity,
      },
    });
  }
}

// ============================================================
// SALES
// ============================================================

export async function getSalesDB(accountId: string): Promise<Sale[]> {
  const rows = await db.sale.findMany({
    where: { account_id: accountId },
    orderBy: { sale_date: 'desc' },
  });
  return rows.map(r => ({
    id: r.id,
    invoice_number: r.invoice_number,
    patient_name: r.patient_name || undefined,
    patient_phone: r.patient_phone || undefined,
    items: JSON.parse(r.items || '[]'),
    subtotal: r.subtotal,
    tax_amount: r.tax_amount,
    discount_amount: r.discount_amount,
    total_amount: r.total_amount,
    payment_method: r.payment_method as any,
    payment_status: r.payment_status as any,
    sale_date: r.sale_date.toISOString(),
    seller_id: r.seller_id || undefined,
    seller_name: r.seller_name || undefined,
    buyer_cnic: r.buyer_cnic || undefined,
    has_controlled_items: r.has_controlled_items,
    prescription_ref: r.prescription_ref || undefined,
  }));
}

export async function saveSaleDB(accountId: string, sale: Sale): Promise<void> {
  await db.sale.create({
    data: {
      id: sale.id,
      account_id: accountId,
      invoice_number: sale.invoice_number,
      patient_name: sale.patient_name || null,
      patient_phone: sale.patient_phone || null,
      items: JSON.stringify(sale.items || []),
      subtotal: sale.subtotal,
      tax_amount: sale.tax_amount,
      discount_amount: sale.discount_amount,
      total_amount: sale.total_amount,
      payment_method: sale.payment_method,
      payment_status: sale.payment_status,
      sale_date: new Date(sale.sale_date),
      seller_id: sale.seller_id || null,
      seller_name: sale.seller_name || null,
      buyer_cnic: sale.buyer_cnic || null,
      has_controlled_items: sale.has_controlled_items || false,
      prescription_ref: sale.prescription_ref || null,
    },
  });
}

// ============================================================
// SELLERS
// ============================================================

export async function getSellersDB(accountId: string): Promise<Seller[]> {
  const rows = await db.seller.findMany({
    where: { account_id: accountId },
    orderBy: { full_name: 'asc' },
  });
  return rows.map(r => ({
    id: r.id,
    seller_code: r.seller_code,
    full_name: r.full_name,
    role: r.role as any,
    shift: r.shift as any,
    discount_limit: r.discount_limit,
    commission_rate: r.commission_rate,
    is_active: r.is_active,
    is_locked: r.is_locked,
    failed_attempts: r.failed_attempts,
    pin_hash: r.pin_hash,
  }));
}

export async function saveSellersDB(accountId: string, sellers: Seller[]): Promise<void> {
  for (const s of sellers) {
    await db.seller.upsert({
      where: { id: s.id },
      create: {
        id: s.id,
        account_id: accountId,
        seller_code: s.seller_code,
        full_name: s.full_name,
        role: s.role,
        shift: s.shift,
        discount_limit: s.discount_limit,
        commission_rate: s.commission_rate,
        is_active: s.is_active,
        is_locked: s.is_locked,
        failed_attempts: s.failed_attempts,
        pin_hash: s.pin_hash,
      },
      update: {
        full_name: s.full_name,
        is_active: s.is_active,
        is_locked: s.is_locked,
      },
    });
  }
}

// ============================================================
// RETURNS
// ============================================================

export async function getReturnsDB(accountId: string): Promise<any[]> {
  const rows = await db.return.findMany({
    where: { account_id: accountId },
    orderBy: { return_date: 'desc' },
  });
  return rows.map(r => ({
    id: r.id,
    original_invoice_number: r.original_invoice_number || undefined,
    return_date: r.return_date.toISOString(),
    reason: r.reason,
    refund_amount: r.refund_amount,
    seller_id: r.seller_id || undefined,
    seller_name: r.seller_name || undefined,
    items: r.items ? JSON.parse(r.items) : [],
  }));
}

// ============================================================
// EXPENSES
// ============================================================

export async function getExpensesDB(accountId: string): Promise<any[]> {
  const rows = await db.expense.findMany({
    where: { account_id: accountId },
    orderBy: { date: 'desc' },
  });
  return rows.map(r => ({
    id: r.id,
    category: r.category,
    amount: r.amount,
    date: r.date.toISOString().slice(0, 10),
    notes: r.notes || '',
  }));
}

// ============================================================
// SUPPLIERS
// ============================================================

export async function getSuppliersDB(accountId: string): Promise<any[]> {
  const rows = await db.supplier.findMany({
    where: { account_id: accountId },
    orderBy: { name: 'asc' },
  });
  return rows.map(r => ({
    id: r.id,
    name: r.name,
    contact_person: r.contact_person || '',
    phone: r.phone || '',
    email: r.email || '',
    address: r.address || '',
    is_active: r.is_active,
  }));
}

// ============================================================
// BRANCHES
// ============================================================

export async function getBranchesDB(accountId: string): Promise<Branch[]> {
  const rows = await db.branch.findMany({
    where: { account_id: accountId },
    orderBy: { name: 'asc' },
  });
  return rows.map(r => ({
    id: r.id,
    name: r.name,
    address: r.address || '',
    city: r.city || '',
    phone: r.phone || '',
    manager_name: r.manager_name || '',
    is_active: r.is_active,
    is_main: r.is_main,
  }));
}

// ============================================================
// UPLOAD HISTORY
// ============================================================

export async function getUploadHistoryDB(accountId: string) {
  const now = new Date();
  const rows = await db.uploadHistory.findMany({
    where: {
      account_id: accountId,
      expires_at: { gt: now },
    },
    orderBy: { uploaded_at: 'desc' },
    take: 10,
  });
  return rows.map(r => ({
    history_id: r.history_id,
    uploaded_at: r.uploaded_at.toISOString(),
    expires_at: r.expires_at.toISOString(),
    file_name: r.file_name,
    total_rows: r.total_rows,
    summary: JSON.parse(r.summary_json),
  }));
}

export async function saveUploadHistoryDB(
  accountId: string,
  entry: {
    history_id: string;
    uploaded_at: string;
    expires_at: string;
    file_name: string | null;
    total_rows: number;
    summary: any;
  }
): Promise<void> {
  await db.uploadHistory.create({
    data: {
      account_id: accountId,
      history_id: entry.history_id,
      file_name: entry.file_name,
      total_rows: entry.total_rows,
      clean_saved_count: entry.summary.clean_saved_count || 0,
      clean_review_count: entry.summary.clean_review_count || 0,
      flagged_count: entry.summary.flagged_count || 0,
      failed_count: entry.summary.failed_count || 0,
      summary_json: JSON.stringify(entry.summary),
      uploaded_at: new Date(entry.uploaded_at),
      expires_at: new Date(entry.expires_at),
    },
  });
}

// ============================================================
// ACCOUNT PLAN (pricing + license)
// ============================================================

export async function getAccountPlanDB(accountId: string) {
  return db.accountPlan.findUnique({
    where: { account_id: accountId },
  });
}

export async function upsertAccountPlanDB(accountId: string, plan: {
  tier: string;
  billing_cycle: string;
  status: string;
  trial_start?: Date;
  trial_end?: Date;
  plan_start?: Date;
  plan_end?: Date;
  license_expiry?: Date;
  extra_sellers?: number;
  extra_ai_credits?: number;
  ai_usage_month?: string;
  ai_usage_count?: number;
  paid_tiers?: string; // JSON string: {"starter": true, "pro": false, ...}
}) {
  return db.accountPlan.upsert({
    where: { account_id: accountId },
    create: { account_id: accountId, ...plan },
    update: plan,
  });
}

// ============================================================
// PAYMENT REQUESTS (Task 2 — Easypaisa)
// ============================================================

export async function createPaymentRequestDB(accountId: string, data: {
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  plan_tier: string;
  billing_cycle: string;
  amount: number;
  easypaisa_account: string;
  transaction_id: string;
  screenshot_path?: string;
  screenshot_data?: string;
}) {
  return db.paymentRequest.create({
    data: {
      account_id: accountId,
      ...data,
      status: 'pending',
    },
  });
}

export async function getPaymentRequestsDB(accountId: string, status?: string) {
  return db.paymentRequest.findMany({
    where: status
      ? { account_id: accountId, status }
      : { account_id: accountId },
    orderBy: { created_at: 'desc' },
  });
}

/**
 * Get ALL payment requests across ALL accounts.
 * ONLY the Platform Admin should call this — it returns every payment
 * request from every store, not filtered by account_id.
 */
export async function getAllPaymentRequestsDB(status?: string) {
  return db.paymentRequest.findMany({
    where: status ? { status } : {},
    orderBy: { created_at: 'desc' },
  });
}

export async function updatePaymentRequestStatusDB(
  requestId: string,
  status: 'approved' | 'rejected',
  options?: {
    reject_reason?: string;
    reviewed_by?: string;
    license_extended_days?: number;
  }
) {
  return db.paymentRequest.update({
    where: { id: requestId },
    data: {
      status,
      reject_reason: options?.reject_reason || null,
      reviewed_by: options?.reviewed_by || null,
      reviewed_at: new Date(),
      license_extended_days: options?.license_extended_days || null,
    },
  });
}
