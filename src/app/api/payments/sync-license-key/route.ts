import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

const PLATFORM_ADMIN_ACCOUNT_ID = 'acct-dev-john-0001';

/**
 * SECURITY: Same two-layer auth as approve route.
 */
function verifyAdminAuth(req: NextRequest): { authorized: boolean; error?: string; accountId?: string } {
  const sessionAccountId = req.headers.get('x-session-account-id') || '';
  const sessionRole = req.headers.get('x-session-role') || '';

  if (sessionAccountId === PLATFORM_ADMIN_ACCOUNT_ID && (sessionRole === 'owner' || sessionRole === 'admin')) {
    return { authorized: true, accountId: sessionAccountId };
  }

  const adminToken = req.headers.get('x-admin-token') || '';
  const expectedToken = process.env.ADMIN_API_TOKEN || '';

  if (adminToken && expectedToken && adminToken === expectedToken) {
    return { authorized: true, accountId: PLATFORM_ADMIN_ACCOUNT_ID };
  }

  return { authorized: false, error: 'FORBIDDEN — only Platform Admin can set license keys' };
}

/**
 * POST /api/payments/sync-license-key
 *
 * PLATFORM ADMIN ONLY — stores the generated license key in the
 * dedicated license_key column on StoreAccount.
 *
 * SECURITY: Requires admin session token OR x-admin-token header.
 *
 * Body: { account_id, license_key }
 */
export async function POST(req: NextRequest) {
  try {
    const auth = verifyAdminAuth(req);
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, error: auth.error },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { account_id, license_key } = body;

    if (!account_id || !license_key) {
      return NextResponse.json({ success: false, error: 'account_id and license_key are required' }, { status: 400 });
    }

    // Ensure account exists
    await db.storeAccount.upsert({
      where: { id: account_id },
      create: {
        id: account_id,
        store_name: 'Synced Store',
        owner_name: 'Synced',
        owner_phone: '',
        owner_email: `${account_id}@synced.local`,
        password: 'synced',
        license_key,
      },
      update: { license_key },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('License Key Sync Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to sync license key' },
      { status: 500 }
    );
  }
}
