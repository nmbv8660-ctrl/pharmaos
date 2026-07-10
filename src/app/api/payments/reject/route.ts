import { NextRequest, NextResponse } from 'next/server';
import { updatePaymentRequestStatusDB } from '@/lib/pharma/db-store';

export const runtime = 'nodejs';

// Platform Admin account ID — hardcoded for server-side verification.
const PLATFORM_ADMIN_ACCOUNT_ID = 'acct-dev-john-0001';

/**
 * POST /api/payments/reject
 *
 * PLATFORM ADMIN ONLY — rejects a payment request with a reason.
 * The customer will see the rejection reason in their Renew Plan page.
 *
 * SECURITY: This endpoint verifies that the requester is the Platform Admin.
 * Regular store owners CANNOT reject payments.
 *
 * Body: { request_id, reject_reason, reviewer_account_id }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { request_id, reject_reason, reviewer_account_id } = body;

    // SECURITY CHECK: Only Platform Admin can reject payments
    if (!reviewer_account_id || reviewer_account_id !== PLATFORM_ADMIN_ACCOUNT_ID) {
      return NextResponse.json(
        { success: false, error: 'FORBIDDEN — only Platform Admin can reject payments. Store owners cannot reject their own requests.' },
        { status: 403 }
      );
    }

    if (!request_id) {
      return NextResponse.json({ success: false, error: 'request_id is required' }, { status: 400 });
    }
    if (!reject_reason || !reject_reason.trim()) {
      return NextResponse.json({ success: false, error: 'reject_reason is required' }, { status: 400 });
    }

    await updatePaymentRequestStatusDB(request_id, 'rejected', {
      reject_reason: reject_reason.trim(),
      reviewed_by: PLATFORM_ADMIN_ACCOUNT_ID,
    });

    return NextResponse.json({
      success: true,
      message: 'Payment request rejected. Customer will be notified with the reason.',
    });
  } catch (error: any) {
    console.error('Reject Payment Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to reject payment' },
      { status: 500 }
    );
  }
}
