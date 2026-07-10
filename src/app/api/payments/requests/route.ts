import { NextRequest, NextResponse } from 'next/server';
import { getPaymentRequestsDB, getAllPaymentRequestsDB } from '@/lib/pharma/db-store';

export const runtime = 'nodejs';

// Platform Admin account ID — hardcoded for server-side verification.
const PLATFORM_ADMIN_ACCOUNT_ID = 'acct-dev-john-0001';

/**
 * GET /api/payments/requests?account_id=xxx&status=pending
 *
 * Returns payment requests:
 * - If account_id is the Platform Admin → returns ALL requests from ALL stores
 * - If account_id is a regular store → returns ONLY that store's requests
 *
 * SECURITY: The Platform Admin check uses a hardcoded account ID comparison.
 * Regular store owners can only see their own requests, never other stores'.
 */
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const accountId = url.searchParams.get('account_id');
    const status = url.searchParams.get('status') || undefined;

    if (!accountId) {
      return NextResponse.json({ success: false, error: 'account_id is required' }, { status: 400 });
    }

    const isPlatformAdmin = accountId === PLATFORM_ADMIN_ACCOUNT_ID;

    // Platform Admin sees ALL payment requests across ALL stores
    // Regular store owners see ONLY their own requests
    const requests = isPlatformAdmin
      ? await getAllPaymentRequestsDB(status)
      : await getPaymentRequestsDB(accountId, status);

    // Fetch store names for each request (so platform admin can see which store submitted)
    let storeNameMap: Record<string, string> = {};
    if (isPlatformAdmin) {
      const { db } = await import('@/lib/db');
      const accounts = await db.storeAccount.findMany({
        select: { id: true, store_name: true },
      });
      storeNameMap = Object.fromEntries(accounts.map(a => [a.id, a.store_name]));
    }

    return NextResponse.json({
      success: true,
      is_platform_admin: isPlatformAdmin,
      requests: requests.map(r => ({
        id: r.id,
        account_id: r.account_id,
        store_name: storeNameMap[r.account_id] || 'Unknown Store',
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
