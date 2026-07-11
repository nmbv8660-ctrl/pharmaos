import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

const PLATFORM_ADMIN_ACCOUNT_ID = 'acct-dev-john-0001';

/**
 * POST /api/payments/sync-license-key
 *
 * PLATFORM ADMIN ONLY — stores the generated license key in the
 * dedicated license_key column on StoreAccount.
 *
 * Body: { account_id, license_key, reviewer_account_id }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { account_id, license_key, reviewer_account_id } = body;

    if (!reviewer_account_id || reviewer_account_id !== PLATFORM_ADMIN_ACCOUNT_ID) {
      return NextResponse.json(
        { success: false, error: 'FORBIDDEN — only Platform Admin can set license keys' },
        { status: 403 }
      );
    }

    if (!account_id || !license_key) {
      return NextResponse.json({ success: false, error: 'account_id and license_key are required' }, { status: 400 });
    }

    // Store in the DEDICATED license_key column (not license_number)
    await db.storeAccount.update({
      where: { id: account_id },
      data: { license_key },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Sync License Key Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to sync license key' },
      { status: 500 }
    );
  }
}
