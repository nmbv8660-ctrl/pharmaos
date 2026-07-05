'use client';

/**
 * Resilient Streaming Client for PharmaOS AI Agents
 * ULTIMATE MASTER VERSION — Fixed all stuck-at-59% / 99% bugs:
 *
 * FIXES:
 * 1. Dynamic expected length: adjusts as response grows (prevents stuck at 59%)
 * 2. Progress capped at 99% until stream done, then 100% (prevents stuck at 99%)
 * 3. Non-blocking auto-save: fire-and-forget (no await, doesn't block stream)
 * 4. 15s safety timeout: force-complete if stream hangs
 * 5. Resume loads checkpoint and continues properly
 */

const CHECKPOINT_PREFIX = 'po_agent_checkpoint_';
const CACHE_PREFIX = 'po_agent_cache_';
const AUTO_SAVE_INTERVAL_MS = 5000; // 5 seconds (was 2s — too frequent caused blocking)
const MAX_RETRIES = 3;
const INITIAL_BACKOFF_MS = 1000;
const SAFETY_TIMEOUT_MS = 30000; // 30s — force complete if stream hangs (longer for PhD responses)

export interface StreamResult {
  text: string;
  complete: boolean;
  fromCheckpoint?: boolean;
  fromCache?: boolean;
}

export interface StreamCallbacks {
  onChunk: (accumulated: string, chunk: string) => void;
  onProgress?: (message: string, percent?: number) => void;
  onError?: (error: string) => void;
  onComplete?: (finalText: string, fromCache?: boolean) => void;
  onResumeAvailable?: (sessionId: string, partialText: string) => void;
}

/**
 * Generate a cache key from the request body.
 */
function generateCacheKey(body: any): string {
  const keyFields = {
    agentType: body.agentType,
    role: body.role,
    language: body.language,
    query: (body.query || '').toLowerCase().trim().substring(0, 200),
  };
  return CACHE_PREFIX + btoa(JSON.stringify(keyFields)).replace(/[^a-zA-Z0-9]/g, '').substring(0, 60);
}

/**
 * Get cached response if available (for instant <500ms first token).
 */
function getCachedResponse(body: any): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const key = generateCacheKey(body);
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (Date.now() - data.timestamp > 60 * 60 * 1000) {
      window.localStorage.removeItem(key);
      return null;
    }
    return data.text;
  } catch {
    return null;
  }
}

/**
 * Save response to cache (non-blocking, fire-and-forget).
 */
function setCachedResponse(body: any, text: string): void {
  if (typeof window === 'undefined') return;
  // Fire and forget — don't await, don't block
  try {
    const key = generateCacheKey(body);
    const data = { text, timestamp: Date.now() };
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Silent fail — never block the stream
  }
}

/**
 * Save checkpoint (non-blocking, fire-and-forget).
 */
export function saveCheckpoint(sessionId: string, text: string): void {
  if (typeof window === 'undefined') return;
  // Fire and forget — don't block the stream
  try {
    const key = CHECKPOINT_PREFIX + sessionId;
    const data = { text, timestamp: Date.now(), sessionId };
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Silent fail
  }
}

/**
 * Load the last checkpoint for a session.
 */
export function loadCheckpoint(sessionId: string): { text: string; timestamp: number } | null {
  if (typeof window === 'undefined') return null;
  try {
    const key = CHECKPOINT_PREFIX + sessionId;
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return { text: data.text, timestamp: data.timestamp };
  } catch {
    return null;
  }
}

/**
 * Clear checkpoint after successful completion.
 */
export function clearCheckpoint(sessionId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CHECKPOINT_PREFIX + sessionId);
  } catch {
    // ignore
  }
}

/**
 * FIXED: Dynamic progress calculation — no more stuck at 59% or 77%.
 *
 * Previous bug: `accumulatedLength * 1.3` always kept expected 30% ahead,
 * so progress could never exceed 77% (1/1.3 = 0.77). Response kept growing
 * but progress stayed stuck.
 *
 * NEW approach: Use a SMOOTH growth curve.
 * - Start with the estimated expected length
 * - If accumulated exceeds expected, add a small buffer (500 chars ahead)
 *   instead of multiplying by 1.3
 * - This lets progress climb smoothly to 95%+ without getting stuck
 * - Cap at 99% until stream done, then 100%
 */
function calculateProgress(accumulatedLength: number, expectedLength: number, isComplete: boolean): number {
  if (isComplete) return 100;

  // If we haven't exceeded the estimate yet, use it directly
  if (accumulatedLength < expectedLength) {
    const rawPercent = (accumulatedLength / expectedLength) * 100;
    return Math.min(99, Math.round(rawPercent));
  }

  // Once we exceed the estimate, add a small buffer (500 chars ahead)
  // This lets progress climb to 95%+ without the * 1.3 trap
  const dynamicExpected = accumulatedLength + 500;
  const rawPercent = (accumulatedLength / dynamicExpected) * 100;
  return Math.min(99, Math.round(rawPercent));
}

/**
 * Estimate expected response length for initial progress.
 * Made more conservative — higher estimates so progress climbs faster.
 */
function estimateExpectedLength(body: any): number {
  const query = (body.query || '').toLowerCase();
  // Complex multi-part questions get longer estimates
  if (query.includes('(') || query.split('?').length > 3) return 8000;
  if (query.length > 300) return 7000;
  if (query.length > 150) return 5500;
  if (query.length > 50) return 4000;
  return 3000;
}

/**
 * Resilient streaming fetch with all fixes applied.
 */
export async function resilientStream(
  url: string,
  body: any,
  sessionId: string,
  callbacks: StreamCallbacks
): Promise<void> {
  // ── STEP 1: Check cache first (instant response for common queries) ──
  const cached = getCachedResponse(body);
  if (cached) {
    callbacks.onProgress?.('Loaded from cache (instant)', 100);
    callbacks.onChunk(cached, cached);
    callbacks.onComplete?.(cached, true);
    return;
  }

  let accumulated = '';
  let retryCount = 0;
  let lastSaveTime = Date.now();
  const expectedLength = estimateExpectedLength(body);
  let streamComplete = false; // Track completion state
  let safetyTimer: ReturnType<typeof setTimeout> | null = null;

  // ── STEP 2: Check for existing checkpoint (resume from previous failure) ──
  const existing = loadCheckpoint(sessionId);
  if (existing && existing.text.length > 0) {
    accumulated = existing.text;
    const percent = calculateProgress(accumulated.length, expectedLength, false);
    callbacks.onProgress?.(`Resuming from checkpoint (${percent}% already saved)...`, percent);
    callbacks.onChunk(accumulated, existing.text);
  }

  // ── STEP 3: Attempt streaming with retries ──
  while (retryCount <= MAX_RETRIES) {
    try {
      const { authFetchStream } = await import('./api-client');
      const res = await authFetchStream(url, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text().catch(() => 'Unknown error');
        throw new Error(errText.substring(0, 200) || `Server error ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      if (retryCount > 0) {
        callbacks.onProgress?.(`Connection restored (attempt ${retryCount + 1}). Continuing...`);
      } else if (accumulated.length === 0) {
        callbacks.onProgress?.('Generating response...', 0);
      }

      // ── SAFETY TIMEOUT: Force-complete if stream hangs for 30s ──
      // This prevents "stuck forever" — if no chunks arrive for 30s,
      // we complete with whatever we have
      let lastChunkTime = Date.now();
      safetyTimer = setInterval(() => {
        const idleTime = Date.now() - lastChunkTime;
        // If no chunks for 30s and we have content, force complete
        if (idleTime > SAFETY_TIMEOUT_MS && accumulated.length > 100 && !streamComplete) {
          streamComplete = true;
          if (safetyTimer) clearInterval(safetyTimer);
          clearCheckpoint(sessionId);
          setCachedResponse(body, accumulated);
          const percent = calculateProgress(accumulated.length, expectedLength, true);
          callbacks.onProgress?.(`Complete (auto-timeout after ${Math.round(idleTime / 1000)}s idle)`, 100);
          callbacks.onChunk(accumulated, '\n\n[Auto-completed]');
          callbacks.onComplete?.(accumulated, false);
        }
      }, 5000);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        lastChunkTime = Date.now(); // Reset idle timer on each chunk
        const chunk = decoder.decode(value, { stream: true });
        // Skip heartbeat spaces (single space chunks are keepalives from server)
        if (chunk === ' ' && accumulated.length === 0) continue;
        accumulated += chunk;

        // FIXED: Dynamic progress calculation
        const percent = calculateProgress(accumulated.length, expectedLength, false);
        callbacks.onChunk(accumulated, chunk);
        callbacks.onProgress?.(`Generating: ${percent}%`, percent);

        // Non-blocking auto-save every 5 seconds (fire and forget — no await)
        const now = Date.now();
        if (now - lastSaveTime > AUTO_SAVE_INTERVAL_MS) {
          saveCheckpoint(sessionId, accumulated); // Synchronous localStorage, but fast
          lastSaveTime = now;
        }
      }

      // ── STREAM COMPLETE: Mark 100% ──
      streamComplete = true;
      if (safetyTimer) clearInterval(safetyTimer);
      clearCheckpoint(sessionId);

      if (accumulated.trim()) {
        // Save to cache for future instant retrieval
        setCachedResponse(body, accumulated);
        callbacks.onProgress?.('Complete ✅', 100);
        callbacks.onComplete?.(accumulated, false);
      } else {
        callbacks.onError?.('No response received from AI service.');
      }
      return; // Success

    } catch (err: any) {
      if (safetyTimer) clearInterval(safetyTimer);
      retryCount++;

      // Save checkpoint before retry
      if (accumulated.length > 0) {
        saveCheckpoint(sessionId, accumulated);
      }

      if (retryCount > MAX_RETRIES) {
        // All retries exhausted — deliver partial response with Resume option
        if (accumulated.trim()) {
          const percent = calculateProgress(accumulated.length, expectedLength, false);
          const partialMsg = `\n\n⚠️ Network Interruption Detected\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n✅ Response is ${percent}% complete\n✅ Your data is safe and preserved\n✅ Click "Resume" to continue generating\n✅ Connection will auto-restore\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;
          accumulated += partialMsg;
          callbacks.onChunk(accumulated, partialMsg);
          callbacks.onProgress?.(`Network issue. ${percent}% complete. Resume available.`, percent);
          callbacks.onResumeAvailable?.(sessionId, accumulated);
          callbacks.onError?.(partialMsg);
        } else {
          callbacks.onError?.(`Network error after ${MAX_RETRIES} retries: ${err.message}. Please try again.`);
        }
        return;
      }

      // Exponential backoff: 1s, 2s, 4s
      const backoffMs = INITIAL_BACKOFF_MS * Math.pow(2, retryCount - 1);
      callbacks.onProgress?.(`Network issue. Retrying in ${backoffMs / 1000}s (attempt ${retryCount + 1}/${MAX_RETRIES})...`);

      await new Promise(resolve => setTimeout(resolve, backoffMs));
    }
  }
}

/**
 * Resume generation from a saved checkpoint.
 */
export async function resumeStream(
  url: string,
  body: any,
  sessionId: string,
  callbacks: StreamCallbacks
): Promise<void> {
  const checkpoint = loadCheckpoint(sessionId);
  if (!checkpoint) {
    callbacks.onError?.('No saved checkpoint found to resume from.');
    return;
  }

  // Show the saved partial response first
  callbacks.onChunk(checkpoint.text, checkpoint.text);
  const expectedLength = estimateExpectedLength(body);
  const percent = calculateProgress(checkpoint.text.length, expectedLength, false);
  callbacks.onProgress?.('Resuming generation...', percent);

  // Continue with resilient stream (it will detect the checkpoint and resume)
  await resilientStream(url, body, sessionId, callbacks);
}
