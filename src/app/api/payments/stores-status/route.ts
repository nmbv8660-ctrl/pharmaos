import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

const PLATFORM_ADMIN_ACCOUNT_ID = 'acct-dev-john-0001';

/**
 * GET /api/payments/stores-status?account_id=xxx
 *
 * PLATFORM ADMIN ONLY — returns all stores with their plan/license status.
 */
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const accountId = url.searchParams.get('account_id');

    if (!accountId) {
      return NextResponse.json({ success: false, error: 'account_id is required' }, { status: 400 });
    }

    if (accountId !== PLATFORM_ADMIN_ACCOUNT_ID) {
      return NextResponse.json(
        { success: false, error: 'FORBIDDEN — only Platform Admin can view all stores' },
        { status: 403 }
      );
    }

    const accounts = await db.storeAccount.findMany({
      where: { is_dev_account: { not: true } },
      select: {
        id: true,
        store_name: true,
        owner_name: true,
        owner_email: true,
        owner_phone: true,
        created_at: true,
      },
      orderBy: { created_at: 'desc' },
    });

    const plans = await db.accountPlan.findMany();
    const planMap = new Map(plans.map(p => [p.account_id, p]));

    const pendingRequests = await db.paymentRequest.groupBy({
      by: ['account_id'],
      where: { status: 'pending' },
      _count: true,
    });
    const pendingMap = new Map(pendingRequests.map(r => [r.account_id, r._count]));

    const now = new Date();
    const stores = accounts.map(a => {
      const plan = planMap.get(a.id);
      let status = 'no_plan';
      let daysRemaining = 0;
      let planTier: string | null = null;
      let planEnd: string | null = null;
      const pendingCount = pendingMap.get(a.id) || 0;

      if (plan) {
        status = plan.status;
        planTier = plan.tier;
        planEnd = plan.plan_end?.toISOString() || null;

        if (plan.status === 'active' && plan.plan_end) {
          const ms = new Date(plan.plan_end).getTime() - now.getTime();
          daysRemaining = Math.max(0, Math.ceil(ms / (24 * 60 * 60 * 1000)));
          if (daysRemaining <= 0) {
            status = 'expired';
          } else if (daysRemaining <= 2) {
            status = 'expiring_soon';
          }
        } else if (plan.status === 'trial' && plan.trial_end) {
          const ms = new Date(plan.trial_end).getTime() - now.getTime();
          daysRemaining = Math.max(0, Math.ceil(ms / (24 * 60 * 60 * 1000)));
          if (daysRemaining <= 0) {
            status = 'expired';
          }
        }
      }

      return {
        id: a.id,
        store_name: a.store_name,
        owner_name: a.owner_name,
        owner_email: a.owner_email,
        owner_phone: a.owner_phone,
        created_at: a.created_at.toISOString(),
        status,
        days_remaining: daysRemaining,
        plan_tier: planTier,
        plan_end: planEnd,
        pending_payments: pendingCount,
      };
    });

    const summary = {
      total_stores: stores.length,
      active: stores.filter(s => s.status === 'active').length,
      expiring_soon: stores.filter(s => s.status === 'expiring_soon').length,
      expired: stores.filter(s => s.status === 'expired' || s.status === 'read-only').length,
      trial: stores.filter(s => s.status === 'trial').length,
      pending_payments: stores.filter(s => s.pending_payments > 0).length,
    };

    return NextResponse.json({ success: true, stores, summary });
  } catch (error: any) {
    console.error('Stores Status Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch stores status' },
      { status: 500 }
    );
  }
}
