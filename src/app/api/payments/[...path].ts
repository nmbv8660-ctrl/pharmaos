import { NextRequest, NextResponse } from 'next/server';

// ============================================================
// CONSOLIDATED PAYMENTS API — Single serverless function
// ============================================================
import { GET as planStatusGET } from './plan-status/_route';
import { POST as syncPlanPOST } from './sync-plan/_route';
import { POST as syncAccountPOST } from './sync-account/_route';
import { POST as syncLicenseKeyPOST } from './sync-license-key/_route';
import { POST as approvePOST } from './approve/_route';
import { POST as rejectPOST } from './reject/_route';
import { POST as requestPOST } from './request/_route';
import { GET as requestsGET } from './requests/_route';
import { GET as storesStatusGET } from './stores-status/_route';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(req: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path } = await params;
  const route = (path && path[0]) || '';
  switch (route) {
    case 'plan-status': return planStatusGET(req);
    case 'requests': return requestsGET(req);
    case 'stores-status': return storesStatusGET(req);
    default: return NextResponse.json({ error: `Unknown payments GET: ${route}` }, { status: 404 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path } = await params;
  const route = (path && path[0]) || '';
  switch (route) {
    case 'sync-plan': return syncPlanPOST(req);
    case 'sync-account': return syncAccountPOST(req);
    case 'sync-license-key': return syncLicenseKeyPOST(req);
    case 'approve': return approvePOST(req);
    case 'reject': return rejectPOST(req);
    case 'request': return requestPOST(req);
    default: return NextResponse.json({ error: `Unknown payments POST: ${route}` }, { status: 404 });
  }
}
