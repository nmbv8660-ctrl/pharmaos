import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

/**
 * GET /api/devices?account_id=xxx
 * Returns all registered devices for an account (from DB, cross-browser).
 *
 * POST /api/devices
 * Registers a new device OR updates last_login if already registered.
 * Returns { success: true, registered: true } if device was registered.
 * Returns { success: false, blocked: true, message: "..." } if device limit reached.
 *
 * Body: { account_id, fingerprint, label?, device_limit }
 */

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const accountId = url.searchParams.get('account_id');
    if (!accountId) {
      return NextResponse.json({ success: false, error: 'account_id is required' }, { status: 400 });
    }

    const devices = await db.deviceRegistration.findMany({
      where: { account_id: accountId },
      orderBy: { last_login: 'desc' },
    });

    return NextResponse.json({
      success: true,
      devices: devices.map(d => ({
        id: d.id,
        fingerprint: d.fingerprint,
        label: d.label,
        first_login: d.first_login.toISOString(),
        last_login: d.last_login.toISOString(),
      })),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { account_id, fingerprint, label, device_limit } = body;

    if (!account_id || !fingerprint) {
      return NextResponse.json({ success: false, error: 'account_id and fingerprint are required' }, { status: 400 });
    }

    // Ensure account exists in DB
    await db.storeAccount.upsert({
      where: { id: account_id },
      create: {
        id: account_id,
        store_name: 'Synced Store',
        owner_name: 'Synced',
        owner_phone: '',
        owner_email: `${account_id}@synced.local`,
        password: 'synced',
      },
      update: {},
    });

    // Check if this device is already registered
    const existing = await db.deviceRegistration.findUnique({
      where: { account_id_fingerprint: { account_id, fingerprint } },
    });

    if (existing) {
      // Device already registered — just update last_login
      await db.deviceRegistration.update({
        where: { id: existing.id },
        data: { last_login: new Date(), label: label || existing.label },
      });
      return NextResponse.json({ success: true, registered: true, already_exists: true });
    }

    // New device — check limit
    const count = await db.deviceRegistration.count({ where: { account_id } });
    const limit = device_limit || 3;

    if (count >= limit) {
      // Device limit reached
      return NextResponse.json({
        success: false,
        blocked: true,
        message: `Device limit reached — ${count}/${limit} devices in use. Kisi purani device ko remove karein.`,
        current_count: count,
        limit,
      }, { status: 403 });
    }

    // Register new device
    const device = await db.deviceRegistration.create({
      data: {
        account_id,
        fingerprint,
        label: label || `Device ${count + 1}`,
      },
    });

    return NextResponse.json({
      success: true,
      registered: true,
      device_id: device.id,
      current_count: count + 1,
      limit,
    });
  } catch (error: any) {
    console.error('Device Register Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * DELETE /api/devices
 * Removes a device from the DB (frees up a slot).
 * Body: { account_id, fingerprint }
 */
export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { account_id, fingerprint } = body;

    if (!account_id || !fingerprint) {
      return NextResponse.json({ success: false, error: 'account_id and fingerprint are required' }, { status: 400 });
    }

    await db.deviceRegistration.deleteMany({
      where: { account_id, fingerprint },
    });

    const remaining = await db.deviceRegistration.count({ where: { account_id } });

    return NextResponse.json({
      success: true,
      message: 'Device removed successfully',
      current_count: remaining,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
