import { NextRequest, NextResponse } from 'next/server';
import { getAccountPlanDB } from '@/lib/pharma/db-store';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

/**
 * GET /api/payments/plan-status?account_id=xxx
 *
 * Returns the current plan status from the database.
 * The client calls this on mount to sync localStorage with DB —
 * especially important after admin approves a payment (DB updates
 * but localStorage doesn't until the client syncs).
 */
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const accountId = url.searchParams.get('account_id');

    if (!accountId) {
      return NextResponse.json({ success: false, error: 'account_id is required' }, { status: 400 });
    }

    const plan = await getAccountPlanDB(accountId);

    if (!plan) {
      return NextResponse.json({ success: true, plan: null });
    }

    // Also fetch the store account to get license_key (dedicated column)
    const storeAccount = await db.storeAccount.findUnique({
      where: { id: accountId },
      select: { license_key: true },
    });

    return NextResponse.json({
      success: true,
      plan: {
        tier: plan.tier,
        billing_cycle: plan.billing_cycle,
        status: plan.status,
        trial_start: plan.trial_start?.toISOString(),
        trial_end: plan.trial_end?.toISOString(),
        plan_start: plan.plan_start?.toISOString(),
        plan_end: plan.plan_end?.toISOString(),
        license_expiry: plan.license_expiry?.toISOString(),
        extra_sellers: plan.extra_sellers,
        extra_ai_credits: plan.extra_ai_credits,
        ai_usage_month: plan.ai_usage_month,
        ai_usage_count: plan.ai_usage_count,
        license_key: storeAccount?.license_key || null,
        paid_tiers: plan.paid_tiers || null, // JSON string for tier-specific setup-fee tracking
      },
    });
  } catch (error: any) {
    console.error('Plan Status Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch plan status' },
      { status: 500 }
    );
  }
}
