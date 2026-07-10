import { NextRequest, NextResponse } from 'next/server';
import { updatePaymentRequestStatusDB } from '@/lib/pharma/db-store';

export const runtime = 'nodejs';

/**
 * POST /api/payments/reject
 *
 * Admin rejects a payment request with a reason.
 * The customer will see the rejection reason in their Renew Plan page.
 *
 * Body: { request_id, reject_reason, reviewed_by }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { request_id, reject_reason, reviewed_by } = body;

    if (!request_id) {
      return NextResponse.json({ success: false, error: 'request_id is required' }, { status: 400 });
    }
    if (!reject_reason || !reject_reason.trim()) {
      return NextResponse.json({ success: false, error: 'reject_reason is required' }, { status: 400 });
    }

    await updatePaymentRequestStatusDB(request_id, 'rejected', {
      reject_reason: reject_reason.trim(),
      reviewed_by: reviewed_by || 'admin',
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
