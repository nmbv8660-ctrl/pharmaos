import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

/**
 * GET /api/pharma/purchase-orders?account_id=xxx
 * Returns all purchase orders for an account (DB-backed, cross-device).
 *
 * POST /api/pharma/purchase-orders
 * Creates a new purchase order in the DB (when owner approves a draft PO).
 * Body: { account_id, po_date, expected_delivery_date, items, grand_total, notes }
 */
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const accountId = url.searchParams.get('account_id');

    if (!accountId) {
      return NextResponse.json({ success: false, error: 'account_id is required' }, { status: 400 });
    }

    const orders = await db.purchaseOrder.findMany({
      where: { account_id: accountId },
      orderBy: { created_at: 'desc' },
    });

    return NextResponse.json({
      success: true,
      orders: orders.map(o => ({
        id: o.id,
        po_date: o.po_date,
        expected_delivery_date: o.expected_delivery_date,
        items: JSON.parse(o.items_json),
        grand_total: o.grand_total,
        notes: o.notes,
        status: o.status,
        code_calculated: o.code_calculated,
        created_at: o.created_at.toISOString(),
      })),
    });
  } catch (error: any) {
    console.error('Get POs Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { account_id, po_date, expected_delivery_date, items, grand_total, notes } = body;

    if (!account_id || !items || !Array.isArray(items)) {
      return NextResponse.json({ success: false, error: 'account_id and items are required' }, { status: 400 });
    }

    // Ensure account exists (upsert for localStorage-registered accounts)
    await db.storeAccount.upsert({
      where: { id: account_id },
      create: {
        id: account_id,
        store_name: 'Synced Store',
        owner_name: 'Synced',
        owner_phone: '',
        owner_email: `${account_id}@synced.local`,
        password: 'synced',
      },
      update: {},
    });

    const order = await db.purchaseOrder.create({
      data: {
        account_id,
        po_date: po_date || new Date().toISOString().slice(0, 10),
        expected_delivery_date: expected_delivery_date || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        items_json: JSON.stringify(items),
        grand_total: Number(grand_total) || 0,
        notes: notes || '',
        status: 'pending-delivery',
        code_calculated: true,
      },
    });

    return NextResponse.json({ success: true, order_id: order.id });
  } catch (error: any) {
    console.error('Create PO Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * PATCH /api/pharma/purchase-orders
 * Updates the status of a purchase order.
 * Body: { id, status }
 * Status flow: pending-delivery → ordered → received (or cancelled)
 */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ success: false, error: 'id and status are required' }, { status: 400 });
    }

    const validStatuses = ['pending-delivery', 'ordered', 'received', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const updated = await db.purchaseOrder.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({ success: true, order: { id: updated.id, status: updated.status } });
  } catch (error: any) {
    console.error('Update PO Status Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
