import { NextRequest, NextResponse } from 'next/server';
import { upsertAccountPlanDB } from '@/lib/pharma/db-store';

export const runtime = 'nodejs';

/**
 * POST /api/payments/sync-plan
 *
 * Pushes the trial/plan status from localStorage to the DB.
 * Called when a new trial is initialized (so the DB has the trial record
 * for cross-device sync and platform admin visibility).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { account_id, tier, billing_cycle, status, trial_start, trial_end } = body;

    if (!account_id) {
      return NextResponse.json({ success: false, error: 'account_id is required' }, { status: 400 });
    }

    await upsertAccountPlanDB(account_id, {
      tier: tier || 'pro',
      billing_cycle: billing_cycle || 'monthly',
      status: status || 'trial',
      trial_start: trial_start ? new Date(trial_start) : undefined,
      trial_end: trial_end ? new Date(trial_end) : undefined,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Sync Plan Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to sync plan' },
      { status: 500 }
    );
  }
}
