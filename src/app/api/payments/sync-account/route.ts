import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

/**
 * POST /api/payments/sync-account
 *
 * Syncs a localStorage store account to the Prisma database.
 * Called on app startup to ensure all accounts exist in the DB
 * (needed for the Platform Admin Stores Overview panel).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      account_id,
      store_name,
      owner_name,
      owner_phone,
      owner_email,
      is_dev_account,
      is_platform_admin,
    } = body;

    if (!account_id || !store_name || !owner_email) {
      return NextResponse.json({ success: false, error: 'account_id, store_name, owner_email are required' }, { status: 400 });
    }

    await db.storeAccount.upsert({
      where: { id: account_id },
      create: {
        id: account_id,
        store_name,
        owner_name: owner_name || '',
        owner_phone: owner_phone || '',
        owner_email,
        password: 'synced',
        store_pin: '0000',
        is_dev_account: is_dev_account || false,
        is_platform_admin: is_platform_admin || false,
      },
      update: {
        store_name,
        owner_name: owner_name || '',
        owner_phone: owner_phone || '',
        is_dev_account: is_dev_account || false,
        is_platform_admin: is_platform_admin || false,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Sync Account Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to sync account' },
      { status: 500 }
    );
  }
}
