import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const maxDuration = 10  // VERCEL FREE TIER;

/**
 * POST /api/pharma/data/bulk
 * { type, account_id, items: [...] }
 * 
 * Replaces ALL records of a type for an account with the provided items.
 */

const TYPE_TO_MODEL: Record<string, any> = {
  expenses: 'expense',
  suppliers: 'supplier',
  customers: 'customer',
  customer_payments: 'customerPayment',
  sellers: 'seller',
  inventory: 'inventory',
  medicines: 'medicine',
  returns: 'return',
  supplier_purchases: 'supplierPurchase',
  supplier_payments: 'supplierPayment',
  patients: 'patient',
  prescriptions: 'prescription',
  branches: 'branch',
};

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

    // Delete existing, then insert new (replace-all semantics)
    await (db as any)[modelName].deleteMany({
      where: { account_id },
    });

    if (items.length > 0) {
      const itemsWithAccountId = items.map((item: any) => ({
        ...item,
        account_id,
      }));
      await (db as any)[modelName].createMany({
        data: itemsWithAccountId,
      });
    }

    return NextResponse.json({ success: true, count: items.length });
  } catch (error: any) {
    console.error('Bulk save error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
