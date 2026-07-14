import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const maxDuration = 10;

/**
 * GET /api/pharma/ai-job/status?job_id=xxx
 *
 * Checks the status of an AI job. Returns immediately (<100ms).
 *
 * Response:
 * - { success: true, status: "pending", message: "Queued..." }
 * - { success: true, status: "processing", message: "AI is working..." }
 * - { success: true, status: "completed", result: {...} }
 * - { success: true, status: "failed", error: "..." }
 * - { success: true, status: "expired", error: "Job timed out (60s). Dobara try karein." }
 */
export async function GET(req: NextRequest) {
  try {
    const accountId = req.headers.get('x-session-account-id') || '';
    if (!accountId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const jobId = url.searchParams.get('job_id');

    if (!jobId) {
      return NextResponse.json({ error: 'job_id is required' }, { status: 400 });
    }

    const job = await db.aiJob.findUnique({
      where: { id: jobId },
    });

    if (!job || job.account_id !== accountId) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    // Check for expiry (60 seconds max)
    const ageMs = Date.now() - job.created_at.getTime();
    const MAX_JOB_AGE_MS = 60000; // 60 seconds

    if (job.status === 'pending' && ageMs > MAX_JOB_AGE_MS) {
      // Job was never picked up — mark as expired
      await db.aiJob.update({
        where: { id: jobId },
        data: { status: 'failed', error_message: 'Job timed out (60s). Dobara try karein.' },
      });
      return NextResponse.json({
        success: true,
        status: 'failed',
        error: 'Job timed out (60s). Dobara try karein.',
      });
    }

    if (job.status === 'processing' && ageMs > MAX_JOB_AGE_MS) {
      // Processing took too long — mark as failed
      await db.aiJob.update({
        where: { id: jobId },
        data: { status: 'failed', error_message: 'AI processing timed out (60s). Dobara try karein.' },
      });
      return NextResponse.json({
        success: true,
        status: 'failed',
        error: 'AI processing timed out (60s). Dobara try karein.',
      });
    }

    // Return current status
    if (job.status === 'completed') {
      return NextResponse.json({
        success: true,
        status: 'completed',
        result: job.result_data ? JSON.parse(job.result_data) : null,
      });
    }

    if (job.status === 'failed') {
      return NextResponse.json({
        success: true,
        status: 'failed',
        error: job.error_message || 'Processing failed. Dobara try karein.',
      });
    }

    // pending or processing
    return NextResponse.json({
      success: true,
      status: job.status,
      message: job.status === 'pending' ? 'Queued for processing...' : 'AI is working...',
      elapsed_seconds: Math.round(ageMs / 1000),
    });
  } catch (error: any) {
    console.error('AI Job Status Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to check job status' },
      { status: 500 }
    );
  }
}
