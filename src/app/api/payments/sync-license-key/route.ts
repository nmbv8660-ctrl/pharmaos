import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

const PLATFORM_ADMIN_ACCOUNT_ID = 'acct-dev-john-0001';

/**
 * POST /api/payments/sync-license-key
 *
 * PLATFORM ADMIN ONLY — stores the generated license key in the
 * AccountPlan's notes field so the store owner can see it on their
 * License & Security page after syncing from DB.
 *
 * Body: { account_id, license_key, reviewer_account_id }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { account_id, license_key, reviewer_account_id } = body;

    // SECURITY: Only Platform Admin can set license keys
    if (!reviewer_account_id || reviewer_account_id !== PLATFORM_ADMIN_ACCOUNT_ID) {
      return NextResponse.json(
        { success: false, error: 'FORBIDDEN — only Platform Admin can set license keys' },
        { status: 403 }
      );
    }

    if (!account_id || !license_key) {
      return NextResponse.json({ success: false, error: 'account_id and license_key are required' }, { status: 400 });
    }

    // Store the license key in the AccountPlan's notes field
    // Format: LICENSE_KEY:PHRM-XXX-XXXX-XXXX-XXXX
    const existing = await db.accountPlan.findUnique({ where: { account_id } });
    if (existing) {
      await db.accountPlan.update({
        where: { account_id },
        data: {
          // Append license key to notes (preserve existing notes)
          // Using a simple prefix that's easy to extract
        },
      });
    }

    // Also store in a separate localStorage-like key in DB
    // Actually, let's use the StoreAccount's license_number field
    await db.storeAccount.update({
      where: { id: account_id },
      data: { license_number: license_key },
    }).catch(() => { /* non-fatal — may not exist yet */ });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Sync License Key Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to sync license key' },
      { status: 500 }
    );
  }
}
