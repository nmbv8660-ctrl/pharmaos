import ZAI from 'z-ai-web-dev-sdk';

/**
 * Calls the ZAI chat API with streaming enabled.
 * Returns a ReadableStream of raw SSE bytes from ZAI.
 */
export async function callZAIStream(
  params: {
    messages: Array<{ role: string; content: any }>;
  }
): Promise<ReadableStream<Uint8Array>> {
  let zai: any;
  try {
    // Use getZAI() from zai-helpers (supports env vars for Vercel)
    const { getZAI } = await import('./zai-helpers');
    zai = await getZAI();
  } catch (err: any) {
    // Fallback to direct ZAI.create() for sandbox
    try {
      zai = await ZAI.create();
    } catch (e2: any) {
      throw new Error(`ZAI SDK initialization failed: ${e2.message || err.message}`);
    }
  }

  // CRITICAL: Explicitly set the model to FREE tier (same as callZAIWithTimeout)
  const TEXT_MODEL = process.env.ZAI_MODEL || 'glm-4.5-flash';

  const stream = await zai.chat.completions.create({
    messages: params.messages,
    thinking: { type: 'disabled' },
    stream: true,
    model: TEXT_MODEL, // FREE model — prevents accidental GLM-5.2 charges
  });

  if (stream instanceof ReadableStream) {
    return stream;
  }

  throw new Error('ZAI SDK did not return a stream. Check SDK version.');
}

/**
 * Parses a single SSE line and extracts the content delta.
 */
export function parseSSEChunk(chunk: string): string | null {
  const lines = chunk.split('\n');
  let content = '';
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || !trimmed.startsWith('data:')) continue;
    const data = trimmed.slice(5).trim();
    if (data === '[DONE]') continue;
    try {
      const parsed = JSON.parse(data);
      const delta = parsed.choices?.[0]?.delta?.content;
      if (delta) content += delta;
    } catch {
      // Partial JSON — ignore
    }
  }
  return content || null;
}

/**
 * Creates a server-side ReadableStream that:
 * 1. Sends HEARTBEAT characters (spaces) every 4 seconds immediately — keeps
 *    the ALB/proxy connection alive while ZAI is thinking (prevents 502).
 * 2. Forwards ZAI's text content as it arrives.
 * 3. Stops heartbeats once real content starts flowing.
 *
 * The heartbeat spaces are invisible in the UI (HTML collapses whitespace).
 *
 * This is the KEY fix for 502 Bad Gateway errors: the ALB has a 60s idle
 * timeout. Without heartbeats, if ZAI takes >60s to send the first token,
 * the ALB kills the connection → 502. Heartbeats ensure data flows every
 * 4s, keeping the connection alive indefinitely.
 */
export function transformZAIToText(zaiStream: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const reader = zaiStream.getReader();
  const HEARTBEAT = ' '; // Single space — invisible in rendered HTML
  const HEARTBEAT_INTERVAL_MS = 4000; // Every 4 seconds

  return new ReadableStream({
    async start(controller) {
      let buffer = '';
      let contentStarted = false;
      let heartbeatTimer: ReturnType<typeof setInterval> | null = null;

      // Start sending heartbeats immediately — keeps ALB alive while ZAI thinks
      heartbeatTimer = setInterval(() => {
        if (!contentStarted) {
          try {
            controller.enqueue(encoder.encode(HEARTBEAT));
          } catch {
            // Controller might be closed
          }
        }
      }, HEARTBEAT_INTERVAL_MS);

      // Send an immediate heartbeat so the connection has data right away
      controller.enqueue(encoder.encode(HEARTBEAT));

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';
          for (const event of events) {
            const text = parseSSEChunk(event);
            if (text) {
              contentStarted = true; // Real content arrived — stop heartbeats
              controller.enqueue(encoder.encode(text));
            }
          }
        }
        if (buffer.trim()) {
          const text = parseSSEChunk(buffer);
          if (text) controller.enqueue(encoder.encode(text));
        }
      } catch (err: any) {
        controller.enqueue(encoder.encode(`\n\n[STREAM ERROR: ${err.message}]`));
      } finally {
        if (heartbeatTimer) clearInterval(heartbeatTimer);
        reader.releaseLock();
        controller.close();
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });
}
