import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER;

/**
 * POST /api/pharma/data/bulk
 * { type, account_id, items: [...] }
 *
 * Replaces ALL records of a type for an account with the provided items.
 * Uses a transaction to avoid race conditions between deleteMany + createMany.
 */

const TYPE_TO_MODEL: Record<string, string> = {
  expenses: 'expense',
  suppliers: 'supplier',
  customers: 'customer',
  customer_payments: 'customerPayment',
  sellers: 'seller',
  inventory: 'inventory',
  medicines: 'medicine',
  sales: 'sale',
  returns: 'return',
  supplier_purchases: 'supplierPurchase',
  supplier_payments: 'supplierPayment',
  patients: 'patient',
  prescriptions: 'prescription',
  branches: 'branch',
  stock_transfers: 'stockTransfer',
  review_queue: 'reviewQueueItem',
};

// Types whose `items` field (or other JSON-array fields) must be serialized
// to a JSON string before being stored in a VARCHAR/TEXT column.
const JSON_FIELDS_BY_TYPE: Record<string, string[]> = {
  sale: ['items'],
  reviewQueueItem: ['flag_reasons', 'raw_data'],
};

// Date fields that need conversion from ISO string → Date object
const DATE_FIELDS_BY_TYPE: Record<string, string[]> = {
  sale: ['sale_date'],
  medicine: ['created_at', 'updated_at'],
  seller: ['created_at', 'last_login', 'locked_until'],
  patient: ['created_at'],
  stockTransfer: ['requested_at', 'approved_at', 'completed_at'],
  reviewQueueItem: ['added_at'],
};

// ============================================================
// FIELD WHITELISTS — ROOT CAUSE FIX for "Unknown argument" errors
// ============================================================
// The client-side data models (Medicine, Inventory, etc.) often contain
// fields that belong to a DIFFERENT model. For example, the bulk processor
// produces medicine items with `batch_no`, `expiry_date`, `cost_price`,
// `quantity` — but these belong to the INVENTORY model, not the MEDICINE
// model (Medicine is just the catalog; Inventory holds batch-level stock).
//
// Without whitelisting, Prisma's createMany() rejects the entire batch with:
//   "Unknown argument `batch_no`. Available options are marked with ?."
//
// This whitelist ensures only fields that ACTUALLY EXIST in the target
// Prisma model are passed through. Unknown fields are silently dropped
// (they're still saved to localStorage on the client, just not to this
// particular DB table).
// ============================================================
const ALLOWED_FIELDS_BY_MODEL: Record<string, string[]> = {
  medicine: [
    'id', 'account_id', 'name', 'generic_name', 'brand', 'category',
    'sub_category', 'manufacturer', 'dosage_form', 'strength', 'pack_size',
    'unit', 'units_per_pack', 'purchase_price', 'sale_price', 'per_unit_price',
    'mrp', 'tax_percentage', 'reorder_level', 'is_prescription_required',
    'is_controlled_substance', 'total_stock', 'nearest_expiry', 'status',
    'barcode', 'conversion_factor', 'conversion_factor_confidence', 'icon_category', 'icon_category_confidence', 'storage_conditions', 'created_at', 'updated_at',
  ],
  inventory: [
    'id', 'account_id', 'branch_id', 'medicine_id', 'medicine_name',
    'batch_number', 'expiry_date', 'quantity', 'initial_quantity',
    'purchase_price', 'sale_price', 'loose_units', 'location',
    'supplier_id', 'supplier_name', 'purchase_date',
    'purchase_invoice_number', 'units_per_pack', 'created_at', 'updated_at',
  ],
  expense: [
    'id', 'account_id', 'date', 'category', 'description', 'amount',
    'payment_mode', 'vendor', 'reference_number', 'notes', 'created_at',
  ],
  supplier: [
    'id', 'account_id', 'name', 'contact_person', 'phone', 'email',
    'address', 'city', 'payment_terms', 'opening_balance', 'current_balance',
    'notes', 'status', 'created_at',
  ],
  customer: [
    'id', 'account_id', 'name', 'phone', 'email', 'address', 'city',
    'opening_balance', 'current_balance', 'credit_limit', 'notes',
    'status', 'created_at',
  ],
  sale: [
    'id', 'account_id', 'invoice_number', 'sale_date', 'patient_name',
    'patient_phone', 'seller_id', 'seller_name', 'branch_id', 'subtotal',
    'tax_amount', 'discount_amount', 'total_amount', 'payment_method',
    'payment_status', 'items', 'amount_paid', 'amount_due', 'due_date',
    'customer_id', 'customer_name', 'buyer_cnic', 'has_controlled_items',
    'prescription_ref', 'fbr_pos_invoice_id', 'fbr_pos_qr_data', 'created_at',
  ],
  seller: [
    'id', 'account_id', 'name', 'code', 'pin', 'phone', 'email', 'role',
    'is_active', 'shift_start', 'shift_end', 'total_sales', 'total_amount',
    'last_login', 'locked_until', 'failed_attempts', 'created_at',
  ],
  branch: [
    'id', 'account_id', 'name', 'address', 'city', 'phone', 'manager_name',
    'is_active', 'is_main', 'created_at',
  ],
  return: [
    'id', 'account_id', 'invoice_number', 'original_invoice_number',
    'return_date', 'customer_name', 'customer_phone', 'seller_id',
    'seller_name', 'branch_id', 'items', 'total', 'reason', 'status',
    'refund_mode', 'created_at',
  ],
  patient: [
    'id', 'account_id', 'name', 'phone', 'email', 'age', 'gender',
    'address', 'medical_history', 'allergies', 'created_at',
  ],
  prescription: [
    'id', 'account_id', 'patient_name', 'patient_phone', 'patient_age',
    'patient_gender', 'doctor_name', 'doctor_license', 'prescription_date',
    'diagnosis', 'medicines', 'notes', 'status', 'image_url', 'created_at',
  ],
  supplierPurchase: [
    'id', 'account_id', 'supplier_id', 'supplier_name', 'purchase_date',
    'invoice_number', 'branch_id', 'items', 'subtotal', 'discount', 'tax',
    'total', 'payment_mode', 'amount_paid', 'notes', 'status', 'created_at',
  ],
  supplierPayment: [
    'id', 'account_id', 'supplier_id', 'supplier_name', 'payment_date',
    'amount', 'payment_mode', 'reference_number', 'notes', 'branch_id',
    'created_at',
  ],
  customerPayment: [
    'id', 'account_id', 'customer_id', 'customer_name', 'payment_date',
    'amount', 'payment_mode', 'reference_number', 'notes', 'branch_id',
    'created_at',
  ],
  stockTransfer: [
    'id', 'account_id', 'from_branch_id', 'to_branch_id', 'medicine_id',
    'medicine_name', 'quantity', 'status', 'requested_by', 'approved_by',
    'requested_at', 'approved_at', 'completed_at', 'notes',
  ],
  reviewQueueItem: [
    'id', 'account_id', 'added_at', 'source', 'file_name',
    'medicine_name', 'price', 'stock_quantity', 'expiry_date',
    'match_type', 'match_confidence', 'matched_medicine_id',
    'matched_medicine_name', 'flag_reasons', 'units_per_pack', 'raw_data',
  ],
};

function sanitizeItem(item: any, modelName: string): any {
  const out: any = { ...item };
  // Serialize JSON fields
  const jsonFields = JSON_FIELDS_BY_TYPE[modelName] || [];
  for (const f of jsonFields) {
    if (out[f] !== undefined && out[f] !== null && typeof out[f] !== 'string') {
      out[f] = JSON.stringify(out[f]);
    }
  }
  // Convert date fields
  const dateFields = DATE_FIELDS_BY_TYPE[modelName] || [];
  for (const f of dateFields) {
    if (out[f] !== undefined && out[f] !== null && typeof out[f] === 'string') {
      const d = new Date(out[f]);
      if (!isNaN(d.getTime())) out[f] = d;
    }
  }
  // Strip `account` relation field if accidentally present (Prisma rejects unknown fields)
  delete out.account;

  // FIELD WHITELIST: Only keep fields that exist in the target Prisma model.
  // This prevents "Unknown argument" errors when the client sends fields that
  // belong to a different model (e.g., batch_no on Medicine instead of Inventory).
  const allowed = ALLOWED_FIELDS_BY_MODEL[modelName];
  if (allowed) {
    const filtered: any = {};
    for (const key of Object.keys(out)) {
      if (allowed.includes(key)) {
        filtered[key] = out[key];
      }
    }
    return filtered;
  }

  return out;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, account_id, items } = body;

    if (!type || !account_id || !Array.isArray(items)) {
      return NextResponse.json({ error: 'type, account_id, and items[] required' }, { status: 400 });
    }

    const modelName = TYPE_TO_MODEL[type];
    if (!modelName) {
      return NextResponse.json({ error: `Unknown type: ${type}` }, { status: 400 });
    }

    // Sanitize items (serialize JSON fields, convert dates)
    const rawSanitized = items.map((item: any) => {
      const cleaned = sanitizeItem(item, modelName);
      cleaned.account_id = account_id;
      // ROOT CAUSE FIX for P2002: The `id` field is a GLOBAL primary key in the DB.
      // Client generates generic IDs like 'br-main', 'med-1', 'inv-001' which are
      // NOT unique across accounts. When account A saves id='br-main' and account B
      // tries to save id='br-main', P2002 fires.
      // FIX: Prefix the id with account_id to make it globally unique in the DB.
      // The GET route strips this prefix before returning data to the client.
      if (cleaned.id && !cleaned.id.startsWith(`${account_id}_`)) {
        cleaned.id = `${account_id}_${cleaned.id}`;
      }
      return cleaned;
    });

    // Deduplicate by `id` (after prefixing, so IDs are now account-specific)
    const seenIds = new Map<string, any>();
    for (const item of rawSanitized) {
      if (item.id) {
        seenIds.set(item.id, item);
      } else {
        item.id = `${account_id}_gen-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        seenIds.set(item.id, item);
      }
    }
    const sanitizedItems = Array.from(seenIds.values());

    // Ensure the account exists in the DB before inserting records.
    // If the account doesn't exist (e.g., dev account, or account created
    // in localStorage but not yet synced), the FK constraint on
    // account_id would fail. Upsert it here to be safe.
    await db.storeAccount.upsert({
      where: { id: account_id },
      create: {
        id: account_id,
        store_name: 'Store ' + account_id,
        owner_name: 'Owner',
        owner_phone: '0000-0000000',
        owner_email: account_id + '@unknown.com',
        password: 'synced',
        store_pin: '0000',
      },
      update: {},
    });

    // Use a transaction to make deleteMany + createMany atomic.
    // This prevents the race condition where concurrent bulk requests
    // (retry loop) cause P2002 unique-constraint violations on `id`.
    try {
      await db.$transaction(async (tx) => {
        await (tx as any)[modelName].deleteMany({
          where: { account_id },
        });
        if (sanitizedItems.length > 0) {
          // SAFETY: If createMany fails with P2002 (duplicate id), fall back to
          // individual upserts which handle duplicates gracefully.
          try {
            await (tx as any)[modelName].createMany({
              data: sanitizedItems,
            });
          } catch (createErr: any) {
            if (createErr.code === 'P2002') {
              // ROOT CAUSE DEBUG: Log which type and IDs are conflicting
              const ids = sanitizedItems.map((i: any) => i.id);
              const dupIds = ids.filter((id: string, idx: number) => ids.indexOf(id) !== idx);
              console.warn(`[Bulk] P2002 on type="${type}" model="${modelName}" account="${account_id}" — ${sanitizedItems.length} items, dupIds in batch: [${dupIds.join(',')}]`);
              // Fallback: upsert each item individually
              for (const item of sanitizedItems) {
                try {
                  await (tx as any)[modelName].upsert({
                    where: { id: item.id },
                    create: item,
                    update: item,
                  });
                } catch {
                  // Skip individual failures
                }
              }
            } else {
              throw createErr;
            }
          }
        }
      });
    } catch (txErr: any) {
      // If transaction fails entirely, return error but don't crash
      console.error('Bulk save transaction error:', txErr.message);
      return NextResponse.json({ error: txErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, count: items.length });
  } catch (error: any) {
    console.error('Bulk save error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
