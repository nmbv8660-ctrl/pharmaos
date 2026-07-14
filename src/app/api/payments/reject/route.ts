import { NextRequest, NextResponse } from 'next/server';
import { updatePaymentRequestStatusDB } from '@/lib/pharma/db-store';

export const runtime = 'nodejs';

// Platform Admin account ID — used for audit logging only (NOT for auth).
const PLATFORM_ADMIN_ACCOUNT_ID = 'acct-dev-john-0001';

/**
 * SECURITY: Same two-layer auth as approve route.
 * See /api/payments/approve/route.ts for full documentation.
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

  return { authorized: false, error: 'FORBIDDEN — only Platform Admin can reject payments.' };
}

/**
 * POST /api/payments/reject
 *
 * PLATFORM ADMIN ONLY — rejects a payment request with a reason.
 *
 * SECURITY: Requires admin session token OR x-admin-token header.
 *
 * Body: { request_id, reject_reason }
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
    const { request_id, reject_reason } = body;

    if (!request_id) {
      return NextResponse.json({ success: false, error: 'request_id is required' }, { status: 400 });
    }

    await updatePaymentRequestStatusDB(request_id, 'rejected', {
      reviewed_by: auth.accountId,
      reviewed_at: new Date().toISOString(),
      reject_reason: reject_reason || 'Rejected by admin',
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Payment Reject Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to reject payment' },
      { status: 500 }
    );
  }
}
