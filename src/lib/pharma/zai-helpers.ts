import ZAI from 'z-ai-web-dev-sdk';

/**
 * Calls the ZAI chat completions API with a server-side timeout.
 * If the ZAI API doesn't respond within `timeoutMs`, we return a fallback
 * error message instead of hanging the request (which causes browser
 * "Failed to fetch" errors).
 *
 * @param params - ZAI chat completion params (messages, thinking, etc.)
 * @param timeoutMs - Hard timeout in milliseconds (default: 40s)
 * @returns The content string from the first choice
 */
export async function callZAIWithTimeout(
  params: {
    messages: Array<{ role: string; content: any }>;
    thinking?: { type: string };
  },
  timeoutMs: number = 40000
): Promise<string> {
  let zai: any;
  try {
    zai = await ZAI.create();
  } catch (err: any) {
    throw new Error(`ZAI SDK initialization failed: ${err.message || 'Unknown error'}`);
  }

  // Race between the ZAI call and a timeout promise
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error(`AI service timed out after ${timeoutMs / 1000}s. Please try a simpler query.`));
    }, timeoutMs);
  });

  const zaiPromise = zai.chat.completions.create({
    messages: params.messages,
    thinking: params.thinking || { type: 'disabled' },
  });

  try {
    const completion = await Promise.race([zaiPromise, timeoutPromise]);
    return (completion as any).choices?.[0]?.message?.content || '';
  } catch (err: any) {
    if (err.message?.includes('timed out')) {
      throw err;
    }
    throw new Error(`AI service error: ${err.message || 'Unknown ZAI error'}`);
  }
}

/**
 * Calls the ZAI Vision API with a server-side timeout.
 *
 * VLMs are inherently slower than text LLMs. Default timeout is 85s to
 * accommodate complex handwritten prescription images. Callers can override
 * with a custom timeoutMs if needed.
 */
export async function callZAIVisionWithTimeout(
  params: {
    messages: Array<{ role: string; content: any }>;
    thinking?: { type: string };
  },
  timeoutMs: number = 85000
): Promise<string> {
  let zai: any;
  try {
    zai = await ZAI.create();
  } catch (err: any) {
    throw new Error(`ZAI SDK initialization failed: ${err.message || 'Unknown error'}`);
  }

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error(`AI vision service timed out after ${timeoutMs / 1000}s`));
    }, timeoutMs);
  });

  const zaiPromise = zai.chat.completions.createVision({
    messages: params.messages,
    thinking: params.thinking || { type: 'disabled' },
  });

  try {
    const completion = await Promise.race([zaiPromise, timeoutPromise]);
    return (completion as any).choices?.[0]?.message?.content || '';
  } catch (err: any) {
    if (err.message?.includes('timed out') || err.message?.includes('timeout')) {
      throw err;
    }
    throw new Error(`AI vision error: ${err.message || 'Unknown ZAI error'}`);
  }
}
