import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { updatePaymentRequestStatusDB, getAccountPlanDB, upsertAccountPlanDB } from '@/lib/pharma/db-store';

export const runtime = 'nodejs';
export const maxDuration = 30;

// Platform Admin account ID — used for audit logging only (NOT for auth).
const PLATFORM_ADMIN_ACCOUNT_ID = 'acct-dev-john-0001';

/**
 * SECURITY: Verify that the request is from an authenticated Platform Admin.
 *
 * Two-layer auth:
 * 1. Session token (Bearer) — validated by middleware, injected as x-session-account-id
 *    and x-session-role headers. The session must have role=owner AND account_id
 *    must match PLATFORM_ADMIN_ACCOUNT_ID.
 * 2. Admin API token (x-admin-token header) — env-var-based fallback for
 *    server-to-server calls or direct API testing.
 *
 * Either auth method is sufficient. Both are verified server-side.
 */
function verifyAdminAuth(req: NextRequest): { authorized: boolean; error?: string; accountId?: string } {
  // Method 1: Session token (set by middleware after Bearer token validation)
  const sessionAccountId = req.headers.get('x-session-account-id') || '';
  const sessionRole = req.headers.get('x-session-role') || '';

  if (sessionAccountId === PLATFORM_ADMIN_ACCOUNT_ID && (sessionRole === 'owner' || sessionRole === 'admin')) {
    return { authorized: true, accountId: sessionAccountId };
  }

  // Method 2: Admin API token (env-var)
  const adminToken = req.headers.get('x-admin-token') || '';
  const expectedToken = process.env.ADMIN_API_TOKEN || '';

  if (adminToken && expectedToken && adminToken === expectedToken) {
    return { authorized: true, accountId: PLATFORM_ADMIN_ACCOUNT_ID };
  }

  return { authorized: false, error: 'FORBIDDEN — only Platform Admin can approve payments.' };
}

/**
 * POST /api/payments/approve
 *
 * PLATFORM ADMIN ONLY — approves a payment request.
 * Generates a license key, extends the plan, resets AI usage cap.
 *
 * SECURITY: Requires either:
 * - Valid session token with role=owner AND account_id=acct-dev-john-0001 (via middleware)
 * - OR x-admin-token header matching ADMIN_API_TOKEN env var
 *
 * Body: { request_id }
 */
export async function POST(req: NextRequest) {
  try {
    // SECURITY CHECK: Verify admin auth
    const auth = verifyAdminAuth(req);
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, error: auth.error },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { request_id } = body;

    if (!request_id) {
      return NextResponse.json({ success: false, error: 'request_id is required' }, { status: 400 });
    }

    // Fetch the payment request to get plan details
    const paymentRequest = await db.paymentRequest.findUnique({
      where: { id: request_id },
    });

    if (!paymentRequest) {
      return NextResponse.json({ success: false, error: 'Payment request not found' }, { status: 404 });
    }

    if (paymentRequest.status !== 'pending') {
      return NextResponse.json({ success: false, error: `Payment request already ${paymentRequest.status}` }, { status: 400 });
    }

    // Generate license key: PHRM-[TIER]-XXXX-XXXX-XXXX
    const tier = paymentRequest.plan_tier.toUpperCase();
    const rand = () => Math.random().toString(36).substring(2, 6).toUpperCase();
    const licenseKey = `PHRM-${tier}-${rand()}-${rand()}-${rand()}`;

    // Update payment request status to approved
    await updatePaymentRequestStatusDB(request_id, 'approved', {
      reviewed_by: auth.accountId,
      reviewed_at: new Date().toISOString(),
      license_extended_days: paymentRequest.billing_cycle === 'yearly' ? 365 : 30,
    });

    // Extend the account's plan
    const plan = await getAccountPlanDB(paymentRequest.account_id);
    const extensionDays = paymentRequest.billing_cycle === 'yearly' ? 365 : 30;
    const newExpiry = plan?.license_expiry
      ? new Date(new Date(plan.license_expiry).getTime() + extensionDays * 86400000)
      : new Date(Date.now() + extensionDays * 86400000);

    // ============================================================
    // TIER-SPECIFIC SETUP-FEE TRACKING
    // Mark this tier's setup fee as paid in the paid_tiers JSON field
    // ============================================================
    let paidTiers: Record<string, boolean> = { starter: false, pro: false, enterprise: false };
    if (plan?.paid_tiers) {
      try { paidTiers = JSON.parse(plan.paid_tiers); } catch { /* keep defaults */ }
    }
    // Mark the approved tier's setup fee as paid
    paidTiers[paymentRequest.plan_tier] = true;

    await upsertAccountPlanDB(paymentRequest.account_id, {
      tier: paymentRequest.plan_tier,
      billing_cycle: paymentRequest.billing_cycle,
      status: 'active',
      plan_start: plan?.plan_start || new Date(),
      plan_end: newExpiry,
      license_expiry: newExpiry,
      ai_usage_count: 0, // Reset AI usage cap on renewal
      paid_tiers: JSON.stringify(paidTiers), // Store as JSON string
    });

    // Store the license key in the StoreAccount table
    await db.storeAccount.update({
      where: { id: paymentRequest.account_id },
      data: { license_key: licenseKey },
    });

    return NextResponse.json({
      success: true,
      license_key: licenseKey,
      plan_expiry: newExpiry.toISOString(),
    });
  } catch (error: any) {
    console.error('Payment Approve Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to approve payment' },
      { status: 500 }
    );
  }
}
