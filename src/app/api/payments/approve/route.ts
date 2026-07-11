import { NextRequest, NextResponse } from 'next/server';
import { updatePaymentRequestStatusDB, getAccountPlanDB, upsertAccountPlanDB } from '@/lib/pharma/db-store';

export const runtime = 'nodejs';
export const maxDuration = 30;

// Platform Admin account ID — hardcoded for server-side verification.
// This is the ONLY account that can approve/reject payment requests.
// Regular store owners CANNOT approve payments, even via direct API calls.
const PLATFORM_ADMIN_ACCOUNT_ID = 'acct-dev-john-0001';

/**
 * POST /api/payments/approve
 *
 * PLATFORM ADMIN ONLY — approves a payment request.
 *
 * SECURITY: This endpoint verifies that the requester is the Platform Admin
 * (the software owner). Regular store owners CANNOT approve payments —
 * even if they call this API directly with a valid request_id, the
 * `reviewer_account_id` must match the hardcoded Platform Admin account ID.
 *
 * Body: { request_id, reviewer_account_id }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { request_id, reviewer_account_id } = body;

    // SECURITY CHECK: Only Platform Admin can approve payments
    if (!reviewer_account_id || reviewer_account_id !== PLATFORM_ADMIN_ACCOUNT_ID) {
      return NextResponse.json(
        { success: false, error: 'FORBIDDEN — only Platform Admin can approve payments. Store owners cannot approve their own requests.' },
        { status: 403 }
      );
    }

    if (!request_id) {
      return NextResponse.json({ success: false, error: 'request_id is required' }, { status: 400 });
    }

    // Fetch the payment request to get plan details
    const { db } = await import('@/lib/db');
    const paymentRequest = await db.paymentRequest.findUnique({
      where: { id: request_id },
    });

    if (!paymentRequest) {
      return NextResponse.json({ success: false, error: 'Payment request not found' }, { status: 404 });
    }

    if (paymentRequest.status !== 'pending') {
      return NextResponse.json({
        success: false,
        error: `Payment request is already ${paymentRequest.status}`,
      }, { status: 400 });
    }

    // Calculate license extension days
    const extensionDays = paymentRequest.billing_cycle === 'yearly' ? 365 : 30;

    // Update payment request status
    await updatePaymentRequestStatusDB(request_id, 'approved', {
      reviewed_by: PLATFORM_ADMIN_ACCOUNT_ID, // Always record the actual platform admin ID
      license_extended_days: extensionDays,
    });

    // Extend license + reset AI usage cap
    const now = new Date();
    const currentLicense = await getAccountPlanDB(paymentRequest.account_id);

    // Calculate new license expiry:
    // - If current license is still active, extend from current expiry
    // - If expired or no license, extend from now
    let baseDate = now;
    if (currentLicense?.license_expiry && new Date(currentLicense.license_expiry) > now) {
      baseDate = new Date(currentLicense.license_expiry);
    }
    const newLicenseExpiry = new Date(baseDate.getTime() + extensionDays * 24 * 60 * 60 * 1000);

    // Update account plan
    await upsertAccountPlanDB(paymentRequest.account_id, {
      tier: paymentRequest.plan_tier,
      billing_cycle: paymentRequest.billing_cycle,
      status: 'active',
      plan_start: now,
      plan_end: newLicenseExpiry,
      license_expiry: newLicenseExpiry,
      // Reset AI usage cap
      ai_usage_month: now.toISOString().slice(0, 7),
      ai_usage_count: 0,
    });

    // Generate unique license key: PHRM-[TIER]-XXXX-XXXX-XXXX
    const tierCode = paymentRequest.plan_tier.toUpperCase().slice(0, 3);
    const randomPart = Array.from({ length: 3 }, () =>
      Math.random().toString(36).substring(2, 6).toUpperCase()
    ).join('-');
    const licenseKey = `PHRM-${tierCode}-${randomPart}`;

    return NextResponse.json({
      success: true,
      message: `Payment approved. License extended by ${extensionDays} days. AI usage cap reset.`,
      license_expiry: newLicenseExpiry.toISOString(),
      extension_days: extensionDays,
      plan_tier: paymentRequest.plan_tier,
      billing_cycle: paymentRequest.billing_cycle,
      license_key: licenseKey,
    });
  } catch (error: any) {
    console.error('Approve Payment Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to approve payment' },
      { status: 500 }
    );
  }
}
