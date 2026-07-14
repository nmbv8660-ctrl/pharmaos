'use client';

/**
 * AI Job Client — handles the split-request pattern for vision AI features.
 *
 * Flow:
 * 1. POST /api/pharma/ai-job/start → creates job, returns job_id
 * 2. POST /api/pharma/ai-job/run → triggers AI processing (8s budget)
 * 3. GET /api/pharma/ai-job/status?job_id=xxx → polls for result
 * 4. Repeat step 3 every 2s until completed/failed (max 60s)
 *
 * If /run times out (AI needs >8s), job stays "pending" — next /status poll
 * triggers another /run call automatically.
 *
 * UX: Caller shows "Processing... 30-60 second lag sakte hain" while polling.
 */

import { authFetch } from '@/lib/pharma/api-client';

const POLL_INTERVAL_MS = 2000; // Poll every 2 seconds
const MAX_POLL_DURATION_MS = 60000; // 60 seconds max
const MAX_RUN_RETRIES = 5; // Max number of /run calls (each has 8s budget)

export interface AiJobResult {
  success: boolean;
  result?: any;
  error?: string;
  elapsed_seconds?: number;
}

/**
 * Submits a vision AI job and polls until completion or timeout.
 *
 * @param jobType - "prescription-ocr" | "delivery-scan-image"
 * @param inputData - { imageData, catalog, patientInfo, etc. }
 * @param onProgress - callback for status updates (message, elapsedSeconds)
 * @returns AiJobResult
 */
export async function submitAiJob(
  jobType: string,
  inputData: any,
  onProgress?: (message: string, elapsedSeconds: number) => void
): Promise<AiJobResult> {
  // Step 1: Create job
  onProgress?.('Submitting request...', 0);

  const startRes = await authFetch('/api/pharma/ai-job/start', {
    method: 'POST',
    body: JSON.stringify({ job_type: jobType, input_data: inputData }),
  });

  if (!startRes.ok) {
    const err = await startRes.json().catch(() => ({ error: 'Failed to submit job' }));
    return { success: false, error: err.error || 'Failed to submit job' };
  }

  const startJson = await startRes.json();
  if (!startJson.success || !startJson.job_id) {
    return { success: false, error: 'Failed to create job' };
  }

  const jobId = startJson.job_id;
  onProgress?.('Processing started... 30-60 second lag sakte hain', 0);

  // Step 2: Trigger processing (first /run call)
  await triggerRun(jobId);

  // Step 3: Poll for result
  const startTime = Date.now();
  let runRetries = 0;

  while (Date.now() - startTime < MAX_POLL_DURATION_MS) {
    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));

    const elapsed = Math.round((Date.now() - startTime) / 1000);

    // Check status
    const statusRes = await authFetch(`/api/pharma/ai-job/status?job_id=${jobId}`);
    if (!statusRes.ok) {
      continue; // Network error — keep polling
    }

    const statusJson = await statusRes.json();

    if (statusJson.status === 'completed') {
      onProgress?.('Complete!', elapsed);
      return { success: true, result: statusJson.result, elapsed_seconds: elapsed };
    }

    if (statusJson.status === 'failed') {
      return { success: false, error: statusJson.error || 'Processing failed', elapsed_seconds: elapsed };
    }

    // Still pending or processing — update progress
    const message = statusJson.status === 'pending'
      ? `Queued... (${elapsed}s elapsed)`
      : `AI is working... (${elapsed}s elapsed)`;
    onProgress?.(message, elapsed);

    // If pending (not processing), trigger another /run call
    if (statusJson.status === 'pending' && runRetries < MAX_RUN_RETRIES) {
      runRetries++;
      onProgress?.(`Retrying AI processing (attempt ${runRetries})...`, elapsed);
      await triggerRun(jobId);
    }
  }

  // Timeout — 60 seconds exceeded
  return {
    success: false,
    error: 'Processing timed out (60 seconds). Dobara try karein.',
    elapsed_seconds: Math.round(MAX_POLL_DURATION_MS / 1000),
  };
}

/**
 * Triggers a /run call for a job (non-blocking, fire-and-forget).
 * If it times out, the job stays "pending" and will be retried on next poll.
 */
async function triggerRun(jobId: string): Promise<void> {
  try {
    await authFetch('/api/pharma/ai-job/run', {
      method: 'POST',
      body: JSON.stringify({ job_id: jobId }),
    });
  } catch {
    // Non-fatal — next /status poll will see "pending" and retry
  }
}
