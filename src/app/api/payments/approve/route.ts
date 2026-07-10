import { NextRequest, NextResponse } from 'next/server';
import { updatePaymentRequestStatusDB, getAccountPlanDB, upsertAccountPlanDB } from '@/lib/pharma/db-store';

export const runtime = 'nodejs';
export const maxDuration = 30;

/**
 * POST /api/payments/approve
 *
 * Admin approves a payment request. This:
 *   1. Updates the payment request status to "approved"
 *   2. Extends the account's license_expiry:
 *      - Monthly plan: +30 days
 *      - Yearly plan: +365 days
 *   3. Resets the AI usage cap (sets ai_usage_count = 0, updates ai_usage_month to current)
 *   4. Sets account plan status to "active"
 *
 * Body: { request_id, reviewed_by }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { request_id, reviewed_by } = body;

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
      reviewed_by: reviewed_by || 'admin',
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

    return NextResponse.json({
      success: true,
      message: `Payment approved. License extended by ${extensionDays} days. AI usage cap reset.`,
      license_expiry: newLicenseExpiry.toISOString(),
      extension_days: extensionDays,
      plan_tier: paymentRequest.plan_tier,
      billing_cycle: paymentRequest.billing_cycle,
    });
  } catch (error: any) {
    console.error('Approve Payment Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to approve payment' },
      { status: 500 }
    );
  }
}
