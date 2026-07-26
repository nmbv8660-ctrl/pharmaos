import { NextRequest, NextResponse } from 'next/server';

// ============================================================
// CONSOLIDATED PHARMA API — Single serverless function
// ============================================================
// This catch-all handles ALL /api/pharma/* endpoints:
//   /api/pharma/data, /api/pharma/data/bulk
//   /api/pharma/ai-job/run, /ai-job/start, /ai-job/status
//   /api/pharma/voice/asr, /voice/tts
//   /api/pharma/substitute-switcher, /substitute-switcher/overrides
//   /api/pharma/ai, /ai-enrich, /bulk-edit-agent, /delivery-scan, etc.
//
// All business logic imported from original handlers (_route.ts files).
// ============================================================

// Data group
import { GET as dataGET, POST as dataPOST } from './data/_base_route';
import { POST as bulkPOST } from './data/bulk/_route';

// AI Job group
import { POST as aiJobRunPOST } from './ai-job/run/_route';
import { POST as aiJobStartPOST } from './ai-job/start/_route';
import { GET as aiJobStatusGET } from './ai-job/status/_route';

// Voice group
import { POST as asrPOST } from './voice/asr/_route';
import { POST as ttsPOST } from './voice/tts/_route';

// Substitute group
import { GET as subGET, POST as subPOST } from './substitute-switcher/_base_route';
import { GET as subOvrGET, POST as subOvrPOST, DELETE as subOvrDELETE } from './substitute-switcher/overrides/_route';

// Pharma misc routes
import { POST as aiPOST } from './ai/_route';
import { POST as aiEnrichPOST } from './ai-enrich/_route';
import { POST as bulkEditAgentPOST } from './bulk-edit-agent/_route';
import { POST as deliveryScanPOST } from './delivery-scan/_route';
import { POST as deliveryScanImagePOST } from './delivery-scan-image/_route';
import { POST as demandForecastPOST } from './demand-forecast/_route';
import { POST as expiryDiscountPOST } from './expiry-discount/_route';
import { POST as fbrPOST } from './fbr/_route';
import { POST as fraudDetectionPOST } from './fraud-detection/_route';
import { POST as genericSubstitutionPOST } from './generic-substitution/_route';
import { POST as interactionCheckerPOST } from './interaction-checker/_route';
import { POST as prescriptionOcrPOST } from './prescription-ocr/_route';
import { POST as priceEstimatorPOST } from './price-estimator/_route';
import { POST as purchaseOrdersPOST } from './purchase-orders/_route';
import { POST as storeManagerPOST } from './store-manager/_route';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(req: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path } = await params;
  const p = path || [];
  const seg0 = p[0] || '';
  const seg1 = p[1] || '';

  // /api/pharma/data
  if (seg0 === 'data' && !seg1) return dataGET(req);
  // /api/pharma/ai-job/status
  if (seg0 === 'ai-job' && seg1 === 'status') return aiJobStatusGET(req);
  // /api/pharma/substitute-switcher
  if (seg0 === 'substitute-switcher' && !seg1) return subGET(req);
  // /api/pharma/substitute-switcher/overrides
  if (seg0 === 'substitute-switcher' && seg1 === 'overrides') return subOvrGET(req);

  return NextResponse.json({ error: `Unknown pharma GET: ${p.join('/')}` }, { status: 404 });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path } = await params;
  const p = path || [];
  const seg0 = p[0] || '';
  const seg1 = p[1] || '';

  // /api/pharma/data
  if (seg0 === 'data' && !seg1) return dataPOST(req);
  // /api/pharma/data/bulk
  if (seg0 === 'data' && seg1 === 'bulk') return bulkPOST(req);
  // /api/pharma/ai-job/run
  if (seg0 === 'ai-job' && seg1 === 'run') return aiJobRunPOST(req);
  // /api/pharma/ai-job/start
  if (seg0 === 'ai-job' && seg1 === 'start') return aiJobStartPOST(req);
  // /api/pharma/voice/asr
  if (seg0 === 'voice' && seg1 === 'asr') return asrPOST(req);
  // /api/pharma/voice/tts
  if (seg0 === 'voice' && seg1 === 'tts') return ttsPOST(req);
  // /api/pharma/substitute-switcher
  if (seg0 === 'substitute-switcher' && !seg1) return subPOST(req);
  // /api/pharma/substitute-switcher/overrides
  if (seg0 === 'substitute-switcher' && seg1 === 'overrides') return subOvrPOST(req);
  // Misc pharma routes
  if (seg0 === 'ai' && !seg1) return aiPOST(req);
  if (seg0 === 'ai-enrich' && !seg1) return aiEnrichPOST(req);
  if (seg0 === 'bulk-edit-agent' && !seg1) return bulkEditAgentPOST(req);
  if (seg0 === 'delivery-scan' && !seg1) return deliveryScanPOST(req);
  if (seg0 === 'delivery-scan-image' && !seg1) return deliveryScanImagePOST(req);
  if (seg0 === 'demand-forecast' && !seg1) return demandForecastPOST(req);
  if (seg0 === 'expiry-discount' && !seg1) return expiryDiscountPOST(req);
  if (seg0 === 'fbr' && !seg1) return fbrPOST(req);
  if (seg0 === 'fraud-detection' && !seg1) return fraudDetectionPOST(req);
  if (seg0 === 'generic-substitution' && !seg1) return genericSubstitutionPOST(req);
  if (seg0 === 'interaction-checker' && !seg1) return interactionCheckerPOST(req);
  if (seg0 === 'prescription-ocr' && !seg1) return prescriptionOcrPOST(req);
  if (seg0 === 'price-estimator' && !seg1) return priceEstimatorPOST(req);
  if (seg0 === 'purchase-orders' && !seg1) return purchaseOrdersPOST(req);
  if (seg0 === 'store-manager' && !seg1) return storeManagerPOST(req);

  return NextResponse.json({ error: `Unknown pharma POST: ${p.join('/')}` }, { status: 404 });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path } = await params;
  const p = path || [];
  const seg0 = p[0] || '';
  const seg1 = p[1] || '';
  if (seg0 === 'substitute-switcher' && seg1 === 'overrides') return subOvrDELETE(req);
  return NextResponse.json({ error: `Unknown pharma DELETE: ${p.join('/')}` }, { status: 404 });
}
