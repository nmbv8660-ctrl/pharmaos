import { NextRequest, NextResponse } from 'next/server';
import { getPaymentRequestsDB } from '@/lib/pharma/db-store';

export const runtime = 'nodejs';

/**
 * GET /api/payments/requests?account_id=xxx&status=pending
 *
 * Returns all payment requests for an account (optionally filtered by status).
 * Used by the admin "Payment Requests" panel.
 */
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const accountId = url.searchParams.get('account_id');
    const status = url.searchParams.get('status') || undefined;

    if (!accountId) {
      return NextResponse.json({ success: false, error: 'account_id is required' }, { status: 400 });
    }

    const requests = await getPaymentRequestsDB(accountId, status);

    return NextResponse.json({
      success: true,
      requests: requests.map(r => ({
        id: r.id,
        account_id: r.account_id,
        customer_name: r.customer_name,
        customer_email: r.customer_email,
        customer_phone: r.customer_phone,
        plan_tier: r.plan_tier,
        billing_cycle: r.billing_cycle,
        amount: r.amount,
        easypaisa_account: r.easypaisa_account,
        transaction_id: r.transaction_id,
        screenshot_data: r.screenshot_data,
        status: r.status,
        reject_reason: r.reject_reason,
        reviewed_by: r.reviewed_by,
        reviewed_at: r.reviewed_at?.toISOString(),
        license_extended_days: r.license_extended_days,
        created_at: r.created_at.toISOString(),
      })),
    });
  } catch (error: any) {
    console.error('Get Payment Requests Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch payment requests' },
      { status: 500 }
    );
  }
}
