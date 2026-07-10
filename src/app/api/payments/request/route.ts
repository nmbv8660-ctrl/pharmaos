import { NextRequest, NextResponse } from 'next/server';
import { createPaymentRequestDB } from '@/lib/pharma/db-store';

export const runtime = 'nodejs';
export const maxDuration = 30;

// Plan pricing (inlined for server-side use — pricing.ts is client-only)
const PLAN_PRICING: Record<string, { monthly: number; yearly: number; setup: number }> = {
  starter: { monthly: 2000, yearly: 20000, setup: 12000 },
  pro: { monthly: 5500, yearly: 55000, setup: 24000 },
  enterprise: { monthly: 5000, yearly: 50000, setup: 60000 },
};

/**
 * POST /api/payments/request
 *
 * Customer submits an Easypaisa payment request:
 *   - Customer name, email, phone
 *   - Plan tier + billing cycle they want to purchase
 *   - Easypaisa account number they sent money to
 *   - Transaction ID (from Easypaisa confirmation SMS)
 *   - Screenshot (base64) of the payment confirmation
 *
 * Saves to DB with status "pending". Admin reviews in Payment Requests panel.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      account_id,
      customer_name,
      customer_email,
      customer_phone,
      plan_tier,
      billing_cycle,
      easypaisa_account,
      transaction_id,
      screenshot_data,
    } = body;

    // Validation
    if (!account_id) {
      return NextResponse.json({ success: false, error: 'account_id is required' }, { status: 400 });
    }
    if (!customer_name || !customer_name.trim()) {
      return NextResponse.json({ success: false, error: 'Customer name is required' }, { status: 400 });
    }
    if (!plan_tier || !['starter', 'pro', 'enterprise'].includes(plan_tier)) {
      return NextResponse.json({ success: false, error: 'Valid plan_tier is required (starter/pro/enterprise)' }, { status: 400 });
    }
    if (!billing_cycle || !['monthly', 'yearly'].includes(billing_cycle)) {
      return NextResponse.json({ success: false, error: 'Valid billing_cycle is required (monthly/yearly)' }, { status: 400 });
    }
    if (!transaction_id || !transaction_id.trim()) {
      return NextResponse.json({ success: false, error: 'Transaction ID is required' }, { status: 400 });
    }
    // SERVER-SIDE VALIDATION: Transaction ID must be alphanumeric with at least 2 digits
    // Rejects fake values like "Pakistan" or "test"
    const tid = transaction_id.trim();
    if (tid.length < 6 || tid.length > 30) {
      return NextResponse.json({ success: false, error: 'Transaction ID 6-30 characters ka hona chahiye' }, { status: 400 });
    }
    const digitCount = (tid.match(/\d/g) || []).length;
    if (digitCount < 2) {
      return NextResponse.json({ success: false, error: 'Transaction ID mein kam az kam 2 numbers hone chahiye (real Easypaisa TID format: EP123456789)' }, { status: 400 });
    }
    if (!/^[A-Za-z0-9\-]+$/.test(tid)) {
      return NextResponse.json({ success: false, error: 'Transaction ID mein sirf letters, numbers, aur hyphens allowed hain' }, { status: 400 });
    }
    if (!easypaisa_account || !easypaisa_account.trim()) {
      return NextResponse.json({ success: false, error: 'Easypaisa account number is required' }, { status: 400 });
    }

    // Calculate amount from plan + billing cycle (using inlined pricing)
    const pricing = PLAN_PRICING[plan_tier];
    if (!pricing) {
      return NextResponse.json({ success: false, error: 'Invalid plan_tier' }, { status: 400 });
    }
    const amount = billing_cycle === 'yearly' ? pricing.yearly : pricing.monthly;
    const setupFee = pricing.setup;
    const totalAmount = amount + setupFee;

    // Ensure the account exists in the database (upsert from localStorage)
    // This handles the case where the account was registered in localStorage
    // but not yet migrated to the DB. The FK constraint requires the account
    // to exist in StoreAccount table.
    const { db } = await import('@/lib/db');
    await db.storeAccount.upsert({
      where: { id: account_id },
      create: {
        id: account_id,
        store_name: customer_name + "'s Store",
        owner_name: customer_name,
        owner_phone: customer_phone || '',
        owner_email: customer_email || `${account_id}@unknown.com`,
        password: 'migrated',
        store_pin: '0000',
      },
      update: {},
    });

    // Save to DB
    const paymentRequest = await createPaymentRequestDB(account_id, {
      customer_name: customer_name.trim(),
      customer_email: customer_email?.trim() || null,
      customer_phone: customer_phone?.trim() || null,
      plan_tier,
      billing_cycle,
      amount: totalAmount,
      easypaisa_account: easypaisa_account.trim(),
      transaction_id: transaction_id.trim(),
      screenshot_data: screenshot_data || null,
    });

    return NextResponse.json({
      success: true,
      request_id: paymentRequest.id,
      status: 'pending',
      amount: totalAmount,
      message: 'Payment request submitted. Admin will verify within 24 hours.',
    });
  } catch (error: any) {
    console.error('Payment Request Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to submit payment request' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/payments/request?account_id=xxx
 * Returns Easypaisa account info + plan pricing for the customer-facing Renew Plan page.
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const accountId = url.searchParams.get('account_id');

  if (!accountId) {
    return NextResponse.json({ success: false, error: 'account_id is required' }, { status: 400 });
  }

  // Return Easypaisa account info + plan pricing
  return NextResponse.json({
    success: true,
    easypaisa_account: '03494117212', // Muhammad Ashraf Easypaisa account
    easypaisa_title: 'Muhammad Ashraf',
    plans: Object.entries(PLAN_PRICING).map(([tier, p]) => ({
      tier,
      name: tier.charAt(0).toUpperCase() + tier.slice(1),
      monthly: p.monthly,
      yearly: p.yearly,
      setup: p.setup,
    })),
  });
}
