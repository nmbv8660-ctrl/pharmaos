import ZAI from 'z-ai-web-dev-sdk';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

/**
 * ZAI SDK Initialization Helper
 *
 * PROBLEM: The z-ai-web-dev-sdk reads config from a `.z-ai-config` file at:
 *   - process.cwd()/.z-ai-config
 *   - ~/.z-ai-config
 *   - /etc/.z-ai-config
 *
 * On Vercel (serverless), the filesystem is READ-ONLY at runtime except /tmp.
 * So we can't rely on file-based config. Instead, we:
 *   1. Check for env vars ZAI_API_KEY + ZAI_BASE_URL (set in Vercel dashboard)
 *   2. If found, write a temp config file to /tmp/.z-ai-config
 *   3. Then call ZAI.create() which will find the temp file
 *   4. If env vars not found, fall back to ZAI.create() (uses file-based config for sandbox/dev)
 */

let zaiInstance: any = null;

export async function getZAI(): Promise<any> {
  if (zaiInstance) return zaiInstance;

  // Try env vars first (Vercel production)
  const envApiKey = process.env.ZAI_API_KEY;
  const envBaseUrl = process.env.ZAI_BASE_URL || 'https://internal-api.z.ai/v1';

  if (envApiKey) {
    // Write config to /tmp (writable on Vercel serverless)
    const configPath = join(tmpdir(), '.z-ai-config');
    try {
      writeFileSync(configPath, JSON.stringify({
        baseUrl: envBaseUrl,
        apiKey: envApiKey,
      }));
      // Set cwd to tmpdir so ZAI.create() finds the config
      // Actually, ZAI.create() checks process.cwd() first, then homedir, then /etc
      // On Vercel, process.cwd() is the project dir (read-only), homedir is / (read-only)
      // /tmp is writable but not in the search path
      // So we need to write to process.cwd() during BUILD, or use a different approach

      // Alternative: directly create ZAI instance with config (bypass ZAI.create())
      // The ZAI class constructor accepts a config object
      zaiInstance = new (ZAI as any)({
        baseUrl: envBaseUrl,
        apiKey: envApiKey,
      });
      return zaiInstance;
    } catch {
      // Fall through to ZAI.create()
    }
  }

  // Fall back to ZAI.create() (sandbox/dev — reads from file)
  zaiInstance = await ZAI.create();
  return zaiInstance;
}

/**
 * Calls the ZAI chat completions API with a server-side timeout.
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
    zai = await getZAI();
  } catch (err: any) {
    throw new Error(`ZAI SDK initialization failed: ${err.message || 'Unknown error'}`);
  }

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
    zai = await getZAI();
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
