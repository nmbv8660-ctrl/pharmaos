import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const maxDuration = 10; // VERCEL FREE TIER: 10s max

/**
 * POST /api/pharma/ai-job/start
 *
 * Creates a new AI job in the database and returns the job_id immediately.
 * The actual AI processing happens in a SEPARATE call to /api/pharma/ai-job/run.
 *
 * This is the "accept" phase of the split-request pattern — returns in <1s.
 *
 * Body: { account_id, job_type, input_data }
 * - job_type: "prescription-ocr" | "delivery-scan-image"
 * - input_data: JSON string of { imageData, catalog, patientInfo, etc. }
 *
 * Response: { success: true, job_id: "xxx" }
 */
export async function POST(req: NextRequest) {
  try {
    // Auth check (middleware handles Bearer token, injects x-session-account-id)
    const accountId = req.headers.get('x-session-account-id') || '';
    if (!accountId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { job_type, input_data } = body;

    if (!job_type || !input_data) {
      return NextResponse.json({ error: 'job_type and input_data are required' }, { status: 400 });
    }

    // Validate job_type
    const validTypes = ['prescription-ocr', 'delivery-scan-image'];
    if (!validTypes.includes(job_type)) {
      return NextResponse.json({ error: `Invalid job_type. Must be one of: ${validTypes.join(', ')}` }, { status: 400 });
    }

    // Create job in DB — status = "pending"
    const job = await db.aiJob.create({
      data: {
        account_id: accountId,
        job_type,
        input_data: typeof input_data === 'string' ? input_data : JSON.stringify(input_data),
        status: 'pending',
      },
    });

    return NextResponse.json({
      success: true,
      job_id: job.id,
      message: 'Job accepted. Processing will begin shortly.',
    });
  } catch (error: any) {
    console.error('AI Job Start Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create AI job' },
      { status: 500 }
    );
  }
}
