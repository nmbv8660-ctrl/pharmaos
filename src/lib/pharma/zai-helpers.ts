import ZAI from 'z-ai-web-dev-sdk';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

/**
 * ZAI SDK Initialization Helper
 *
 * CRITICAL: Model Selection
 * =========================
 * The ZAI SDK does NOT specify a model — it relies on the API server's default.
 * On the INTERNAL sandbox API (internal-api.z.ai/v1), the default is auto-selected.
 * On the PUBLIC API (api.z.ai/api/paas/v4), you MUST specify a model explicitly.
 *
 * If no model is specified on the public API, it may:
 *   - Reject the request (400 error), OR
 *   - Use a DEFAULT model which might be PAID GLM-5.2 → unexpected charges
 *
 * SOLUTION: We explicitly inject the model into every request body.
 * The model is configurable via env vars:
 *   - ZAI_MODEL: for text/chat (default: "glm-4-flash" — FREE)
 *   - ZAI_VISION_MODEL: for vision/OCR (default: "glm-4v-flash" — FREE)
 *
 * FREE MODELS (no charge):
 *   - glm-4-flash / glm-4.5-flash / glm-4.7-flash → text/chat
 *   - glm-4v-flash / glm-4.6v-flash → vision/OCR
 *
 * PAID MODELS (avoid):
 *   - glm-5.2 → flagship, charges per token
 */

// ============================================================
// MODEL CONFIGURATION — defaults to FREE models
// ============================================================
// Change these via env vars if Z.AI uses different model IDs
const TEXT_MODEL = process.env.ZAI_MODEL || 'glm-4.5-flash';
const VISION_MODEL = process.env.ZAI_VISION_MODEL || 'glm-4.5v-flash';

let zaiInstance: any = null;

export async function getZAI(): Promise<any> {
  if (zaiInstance) return zaiInstance;

  // Try env vars first (Vercel/Railway production)
  const envApiKey = process.env.ZAI_API_KEY;
  const envBaseUrl = process.env.ZAI_BASE_URL || 'https://api.z.ai/api/paas/v4';

  if (envApiKey) {
    // Create ZAI instance directly with config (bypasses file-based config)
    zaiInstance = new (ZAI as any)({
      baseUrl: envBaseUrl,
      apiKey: envApiKey,
    });
    return zaiInstance;
  }

  // Try reading .z-ai-config from multiple locations (Railway/Render deploy)
  const fs = await import('fs/promises');
  const path = await import('path');
  const configPaths = [
    path.join(process.cwd(), '.z-ai-config'),
    path.join(__dirname, '..', '.z-ai-config'),
    path.join(process.cwd(), 'src', 'lib', 'pharma', '.z-ai-config'),
  ];
  for (const configPath of configPaths) {
    try {
      const configStr = await fs.readFile(configPath, 'utf-8');
      const config = JSON.parse(configStr);
      if (config.baseUrl && config.apiKey) {
        console.log('[ZAI] Config loaded from:', configPath);
        zaiInstance = new (ZAI as any)(config);
        return zaiInstance;
      }
    } catch {
      // File doesn't exist — try next path
    }
  }

  // Fall back to ZAI.create() (sandbox/dev — reads from /etc/.z-ai-config)
  zaiInstance = await ZAI.create();
  return zaiInstance;
}

/**
 * Calls the ZAI chat completions API with a server-side timeout.
 *
 * CRITICAL: Explicitly sets model to FREE tier (glm-4-flash by default).
 * Override via ZAI_MODEL env var if needed.
 */
export async function callZAIWithTimeout(
  params: {
    messages: Array<{ role: string; content: any }>;
    thinking?: { type: string };
    model?: string; // optional override
  },
  timeoutMs: number = 30000  // Railway: 30s default (AI needs more time)
): Promise<string> {
  let zai: any;
  try {
    zai = await getZAI();
  } catch (err: any) {
    throw new Error(`ZAI SDK initialization failed: ${err.message || 'Unknown error'}`);
  }

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error(`AI service timed out after ${timeoutMs / 1000}s. Please try a simpler query.`));
    }, timeoutMs);
  });

  // CRITICAL: Explicitly set the model to FREE tier
  // The SDK passes ...body to the API, so model will be included
  const zaiPromise = zai.chat.completions.create({
    messages: params.messages,
    thinking: params.thinking || { type: 'disabled' },
    model: params.model || TEXT_MODEL, // FREE model by default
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
 * CRITICAL: Explicitly sets model to FREE vision model (glm-4v-flash).
 */
export async function callZAIVisionWithTimeout(
  params: {
    messages: Array<{ role: string; content: any }>;
    thinking?: { type: string };
    model?: string; // optional override
  },
  timeoutMs: number = 30000  // Railway: 30s default
): Promise<string> {
  let zai: any;
  try {
    zai = await getZAI();
  } catch (err: any) {
    throw new Error(`ZAI SDK initialization failed: ${err.message || 'Unknown error'}`);
  }

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error(`AI vision service timed out after ${timeoutMs / 1000}s`));
    }, timeoutMs);
  });

  // CRITICAL: Explicitly set the vision model to FREE tier
  const zaiPromise = zai.chat.completions.createVision({
    messages: params.messages,
    thinking: params.thinking || { type: 'disabled' },
    model: params.model || VISION_MODEL, // FREE vision model by default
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
