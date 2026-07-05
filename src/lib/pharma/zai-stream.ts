import ZAI from 'z-ai-web-dev-sdk';

/**
 * Calls the ZAI chat API with streaming enabled.
 * Returns a ReadableStream of text chunks (SSE format from ZAI).
 *
 * The caller is responsible for parsing the SSE stream and piping
 * it to the client. This keeps the HTTP connection alive through
 * proxies (Caddy) and browsers, preventing 502/timeout errors on
 * long complex queries.
 *
 * @param params.messages - Chat messages array
 * @returns ReadableStream<Uint8Array> — raw SSE bytes from ZAI
 */
export async function callZAIStream(
  params: {
    messages: Array<{ role: string; content: any }>;
  }
): Promise<ReadableStream<Uint8Array>> {
  let zai: any;
  try {
    zai = await ZAI.create();
  } catch (err: any) {
    throw new Error(`ZAI SDK initialization failed: ${err.message || 'Unknown error'}`);
  }

  const stream = await zai.chat.completions.create({
    messages: params.messages,
    thinking: { type: 'disabled' },
    stream: true,
  });

  // The SDK returns response.body (a ReadableStream) when stream:true
  if (stream instanceof ReadableStream) {
    return stream;
  }

  // Fallback: if the SDK didn't return a stream (unexpected), wrap the response
  throw new Error('ZAI SDK did not return a stream. Check SDK version.');
}

/**
 * Parses a single SSE line and extracts the content delta.
 * Returns null for non-data lines or [DONE].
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
      // Partial JSON — ignore, will be completed in next chunk
    }
  }
  return content || null;
}

/**
 * Creates a server-side ReadableStream that transforms ZAI's raw SSE bytes
 * into a clean text stream for the client. Each chunk emitted is a UTF-8
 * encoded text segment of the AI's response.
 *
 * Usage in a Next.js route:
 *   const zaiStream = await callZAIStream({ messages });
 *   return new Response(transformZAIToText(zaiStream), {
 *     headers: { 'Content-Type': 'text/event-stream' }
 *   });
 */
export function transformZAIToText(zaiStream: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const reader = zaiStream.getReader();

  return new ReadableStream({
    async start(controller) {
      let buffer = '';
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          // Process complete SSE events (separated by double newlines)
          const events = buffer.split('\n\n');
          buffer = events.pop() || ''; // Keep incomplete event in buffer
          for (const event of events) {
            const text = parseSSEChunk(event);
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
        }
        // Process any remaining buffered data
        if (buffer.trim()) {
          const text = parseSSEChunk(buffer);
          if (text) controller.enqueue(encoder.encode(text));
        }
      } catch (err: any) {
        controller.enqueue(encoder.encode(`\n\n[STREAM ERROR: ${err.message}]`));
      } finally {
        reader.releaseLock();
        controller.close();
      }
    },
    cancel() {
      reader.cancel().catch(() => {});
    },
  });
}
