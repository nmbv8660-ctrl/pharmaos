import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER;

/**
 * GET /api/pharma/data?type=expenses&account_id=xxx
 * POST /api/pharma/data  { type, account_id, data }
 * 
 * Unified data API for all account-scoped data types.
 * Replaces localStorage as source-of-truth.
 */

const TYPE_TO_MODEL: Record<string, any> = {
  expenses: 'expense',
  suppliers: 'supplier',
  customers: 'customer',
  customer_payments: 'customerPayment',
  sellers: 'seller',
  inventory: 'inventory',
  sales: 'sale',
  medicines: 'medicine',
  returns: 'return',
  supplier_purchases: 'supplierPurchase',
  supplier_payments: 'supplierPayment',
  patients: 'patient',
  prescriptions: 'prescription',
  branches: 'branch',
  stock_transfers: 'stockTransfer',
  review_queue: 'reviewQueueItem',
};

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const type = url.searchParams.get('type');
    const accountId = url.searchParams.get('account_id');

    if (!type || !accountId) {
      return NextResponse.json({ error: 'type and account_id required' }, { status: 400 });
    }

    const modelName = TYPE_TO_MODEL[type];
    if (!modelName) {
      return NextResponse.json({ error: `Unknown type: ${type}` }, { status: 400 });
    }

    // @ts-ignore — dynamic model access
    // Use the correct date field for ordering — most models use `created_at`,
    // but ReviewQueueItem uses `added_at`.
    const ORDER_BY_FIELD: Record<string, string> = {
      reviewQueueItem: 'added_at',
    };
    const orderField = ORDER_BY_FIELD[modelName] || 'created_at';
    const records = await (db as any)[modelName].findMany({
      where: { account_id: accountId },
      orderBy: { [orderField]: 'desc' as const },
    });

    // Deserialize fields for client consumption:
    // - Sale.items is stored as JSON string → parse back to array
    // - ReviewQueueItem.flag_reasons is stored as JSON string → parse back to array
    // - DateTime fields → convert to ISO strings
    const JSON_FIELDS: Record<string, string[]> = {
      sale: ['items'],
      reviewQueueItem: ['flag_reasons', 'raw_data'],
    };
    const jsonFields = JSON_FIELDS[modelName] || [];
    const data = records.map((r: any) => {
      const out = { ...r };
      // ROOT CAUSE FIX for P2002: Strip the account_id prefix from `id` that was
      // added by the bulk route. This restores the original client-side ID
      // (e.g., 'acct-dev-john-0001_br-main' → 'br-main').
      const prefix = `${accountId}_`;
      if (out.id && typeof out.id === 'string' && out.id.startsWith(prefix)) {
        out.id = out.id.slice(prefix.length);
      }
      for (const f of jsonFields) {
        if (out[f] && typeof out[f] === 'string') {
          try { out[f] = JSON.parse(out[f]); } catch { /* keep as string */ }
        }
      }
      // Convert Date objects to ISO strings
      for (const key of Object.keys(out)) {
        if (out[key] instanceof Date) {
          out[key] = out[key].toISOString();
        }
      }
      return out;
    });

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error('Data GET error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, account_id, data } = body;

    if (!type || !account_id || !data) {
      return NextResponse.json({ error: 'type, account_id, and data required' }, { status: 400 });
    }

    const modelName = TYPE_TO_MODEL[type];
    if (!modelName) {
      return NextResponse.json({ error: `Unknown type: ${type}` }, { status: 400 });
    }

    // Create single record
    const record = await (db as any)[modelName].create({
      data: { ...data, account_id },
    });

    return NextResponse.json({ success: true, data: record });
  } catch (error: any) {
    console.error('Data POST error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
