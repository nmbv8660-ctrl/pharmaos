'use client';

/**
 * Resilient Streaming Client for PharmaOS AI Agents
 *
 * Features:
 * 1. Auto-save: Saves partial response to localStorage every 2 seconds
 * 2. Auto-retry: Retries failed requests with exponential backoff (max 3 retries)
 * 3. Resume: Can resume from last saved checkpoint after network failure
 * 4. Partial delivery: Shows partial response with progress indicator
 * 5. Heartbeat: Server sends keepalive spaces (handled in zai-stream.ts)
 *
 * This ensures the agent NEVER stops mid-response:
 * - Network error → auto-retry with backoff
 * - All retries fail → show partial response + "Resume" button
 * - User never sees blank screen or unhelpful error
 */

const CHECKPOINT_PREFIX = 'po_agent_checkpoint_';
const AUTO_SAVE_INTERVAL_MS = 2000;
const MAX_RETRIES = 3;
const INITIAL_BACKOFF_MS = 1000;

export interface StreamResult {
  text: string;
  complete: boolean;
  fromCheckpoint?: boolean;
}

export interface StreamCallbacks {
  onChunk: (accumulated: string, chunk: string) => void;
  onProgress?: (message: string) => void;
  onError?: (error: string) => void;
  onComplete?: (finalText: string) => void;
}

/**
 * Save a checkpoint of the current response to localStorage.
 * Called every 2 seconds during streaming.
 */
export function saveCheckpoint(sessionId: string, text: string): void {
  if (typeof window === 'undefined') return;
  try {
    const key = CHECKPOINT_PREFIX + sessionId;
    const data = {
      text,
      timestamp: Date.now(),
      sessionId,
    };
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // localStorage might be full — ignore
  }
}

/**
 * Load the last checkpoint for a session.
 * Returns null if no checkpoint exists.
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
 * Resilient streaming fetch with auto-save, auto-retry, and resume.
 *
 * @param url - API endpoint URL
 * @param body - Request body (will be JSON.stringify'd)
 * @param sessionId - Unique ID for this conversation turn (used for checkpointing)
 * @param callbacks - { onChunk, onProgress, onError, onComplete }
 *
 * Behavior:
 * 1. Start streaming from server
 * 2. Every 2s, save accumulated text to localStorage (checkpoint)
 * 3. If network error → retry with exponential backoff (1s, 2s, 4s)
 * 4. If all retries fail → deliver partial response + "Resume" option
 * 5. On success → clear checkpoint, call onComplete
 */
export async function resilientStream(
  url: string,
  body: any,
  sessionId: string,
  callbacks: StreamCallbacks
): Promise<void> {
  let accumulated = '';
  let retryCount = 0;
  let lastSaveTime = Date.now();

  // Check for existing checkpoint (resume from previous failure)
  const existing = loadCheckpoint(sessionId);
  if (existing && existing.text.length > 0) {
    accumulated = existing.text;
    callbacks.onProgress(`Resuming from checkpoint (${existing.text.length} chars already saved)...`);
    callbacks.onChunk(accumulated, existing.text);
  }

  // Attempt streaming with retries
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

      // If resuming, send a progress message
      if (retryCount > 0) {
        callbacks.onProgress(`Connection restored (attempt ${retryCount + 1}). Continuing...`);
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        // Skip heartbeat spaces (single space chunks are keepalives)
        if (chunk === ' ' && accumulated.length === 0) continue;
        accumulated += chunk;
        callbacks.onChunk(accumulated, chunk);

        // Auto-save every 2 seconds
        const now = Date.now();
        if (now - lastSaveTime > AUTO_SAVE_INTERVAL_MS) {
          saveCheckpoint(sessionId, accumulated);
          lastSaveTime = now;
        }
      }

      // Stream complete — clear checkpoint and finalize
      clearCheckpoint(sessionId);
      if (accumulated.trim()) {
        callbacks.onComplete?.(accumulated);
      } else {
        callbacks.onError?.('No response received from AI service.');
      }
      return; // Success — exit retry loop

    } catch (err: any) {
      retryCount++;

      // Save checkpoint before retry
      if (accumulated.length > 0) {
        saveCheckpoint(sessionId, accumulated);
      }

      if (retryCount > MAX_RETRIES) {
        // All retries exhausted — deliver partial response
        if (accumulated.trim()) {
          const partialMsg = `\n\n⚠️ Network issue detected. Response is ${accumulated.length} chars (partial). `;
          accumulated += partialMsg;
          callbacks.onChunk(accumulated, partialMsg);
          callbacks.onProgress('Network issue. Partial response shown above. Click "Resume" to continue.');
          callbacks.onError?.(partialMsg);
        } else {
          callbacks.onError?.(`Network error after ${MAX_RETRIES} retries: ${err.message}. Please try again.`);
        }
        return;
      }

      // Exponential backoff: 1s, 2s, 4s
      const backoffMs = INITIAL_BACKOFF_MS * Math.pow(2, retryCount - 1);
      callbacks.onProgress(`Network issue. Retrying in ${backoffMs / 1000}s (attempt ${retryCount + 1}/${MAX_RETRIES})...`);

      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, backoffMs));
    }
  }
}
