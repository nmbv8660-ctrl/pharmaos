import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const maxDuration = 10;

/**
 * GET /api/pharma/substitute-switcher/overrides
 * List all admin overrides (Owner/Manager only)
 *
 * POST /api/pharma/substitute-switcher/overrides
 * Create a new override (pin_top, hide, weight_adjust)
 * Body: { medicine_id, medicine_name, override_type, override_value? }
 *
 * DELETE /api/pharma/substitute-switcher/overrides?id=xxx
 * Deactivate an override (set active=false)
 */

async function checkRBAC(req: NextRequest) {
  const role = req.headers.get('x-session-role') || '';
  if (role !== 'owner' && role !== 'manager' && role !== 'admin') {
    return null;
  }
  return {
    role,
    accountId: req.headers.get('x-session-account-id') || '',
  };
}

export async function GET(req: NextRequest) {
  const ctx = await checkRBAC(req);
  if (!ctx) {
    return NextResponse.json(
      { success: false, error: 'Forbidden — overrides are owner/manager only' },
      { status: 403 }
    );
  }

  try {
    const overrides = await db.substituteOverride.findMany({
      where: { account_id: ctx.accountId, active: true },
      orderBy: { created_at: 'desc' },
    });

    return NextResponse.json({
      success: true,
      total: overrides.length,
      overrides,
    });
  } catch (error: any) {
    console.error('Override GET Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const ctx = await checkRBAC(req);
  if (!ctx) {
    return NextResponse.json(
      { success: false, error: 'Forbidden — overrides are owner/manager only' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const { medicine_id, medicine_name, override_type, override_value } = body;

    if (!medicine_id || !medicine_name || !override_type) {
      return NextResponse.json(
        { success: false, error: 'medicine_id, medicine_name, override_type required' },
        { status: 400 }
      );
    }

    if (!['pin_top', 'hide', 'weight_adjust'].includes(override_type)) {
      return NextResponse.json(
        { success: false, error: 'override_type must be: pin_top, hide, or weight_adjust' },
        { status: 400 }
      );
    }

    // For weight_adjust, validate override_value is a number
    if (override_type === 'weight_adjust') {
      const w = parseFloat(override_value);
      if (isNaN(w) || w <= 0) {
        return NextResponse.json(
          { success: false, error: 'weight_adjust requires override_value to be a positive number' },
          { status: 400 }
        );
      }
    }

    // Deactivate any existing override for this medicine (one active override per medicine)
    await db.substituteOverride.updateMany({
      where: { account_id: ctx.accountId, medicine_id, active: true },
      data: { active: false },
    });

    // Create new override
    const override = await db.substituteOverride.create({
      data: {
        account_id: ctx.accountId,
        medicine_id,
        medicine_name,
        override_type,
        override_value: override_value || null,
        created_by: ctx.role,
      },
    });

    return NextResponse.json({
      success: true,
      override,
    });
  } catch (error: any) {
    console.error('Override POST Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const ctx = await checkRBAC(req);
  if (!ctx) {
    return NextResponse.json(
      { success: false, error: 'Forbidden — overrides are owner/manager only' },
      { status: 403 }
    );
  }

  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'id query parameter required' },
        { status: 400 }
      );
    }

    await db.substituteOverride.updateMany({
      where: { id, account_id: ctx.accountId },
      data: { active: false },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Override DELETE Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
