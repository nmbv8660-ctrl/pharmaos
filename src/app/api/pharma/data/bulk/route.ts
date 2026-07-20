import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const maxDuration = 10  // VERCEL FREE TIER;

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
};

// Types whose `items` field (or other JSON-array fields) must be serialized
// to a JSON string before being stored in a VARCHAR/TEXT column.
const JSON_FIELDS_BY_TYPE: Record<string, string[]> = {
  sale: ['items'],
};

// Date fields that need conversion from ISO string → Date object
const DATE_FIELDS_BY_TYPE: Record<string, string[]> = {
  sale: ['sale_date'],
  medicine: ['created_at', 'updated_at'],
  seller: ['created_at', 'last_login', 'locked_until'],
  patient: ['created_at'],
  stockTransfer: ['requested_at', 'approved_at', 'completed_at'],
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
