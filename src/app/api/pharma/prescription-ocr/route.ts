import { NextRequest, NextResponse } from 'next/server';
import { callZAIVisionWithTimeout } from '@/lib/pharma/zai-helpers';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER: 10s max; // 5 minutes — vision processing can be slow on complex images

/**
 * Prescription OCR API
 *
 * Accepts a base64-encoded prescription image (with optional patient context)
 * and uses the Vision Language Model (VLM) to read the prescription and
 * extract every medicine line item into a structured JSON array.
 *
 * PERFORMANCE NOTES:
 * - VLMs are inherently slower than text LLMs. Complex handwritten prescriptions
 *   can take 60-90s to process.
 * - The ZAI vision call has an 85s server-side timeout (was 40s — too tight).
 * - We retry once on timeout, so total worst-case is ~170s. The client has a
 *   120s AbortController for image endpoints (was 50s — too tight).
 * - The frontend resizes images to max 1280px JPEG q=0.8 before uploading,
 *   which reduces payload 10-20× and dramatically speeds up VLM processing.
 *
 * Request body:
 *   {
 *     image:        string  (base64 string, with or without data: prefix)
 *     patientName?: string
 *     patientPhone?:string
 *   }
 *
 * Response (success):
 *   {
 *     success: true,
 *     result:  Medicine[],
 *     raw:     string,
 *     attempts: number   // how many ZAI attempts were needed (1 or 2)
 *   }
 */

interface PrescriptionOcrRequest {
  image?: string;
  patientName?: string;
  patientPhone?: string;
}

// ZAI Vision timeout — 85 seconds per attempt.
// WHY 85s: The ZAI VLM typically processes a resized (1280px) image in 8-25s.
// Complex handwritten images can take 50-80s. 85s gives headroom without
// being so long that the user gives up. The client allows 120s total for
// the whole request (including both retry attempts).
const VISION_TIMEOUT_MS = 8000  // 8s — Vercel free tier (was 85s, unreachable);
const MAX_ATTEMPTS = 2;

const SYSTEM_PROMPT = `You are a pharmaceutical prescription OCR and extraction expert. You are given a photo or scan of a doctor's prescription. Read the image carefully and extract EVERY medicine line item into a structured JSON array.

For each medicine, extract:
- "medicine_name": The medicine name exactly as written on the prescription (include strength if shown, e.g. "Tab Augmentin 625mg")
- "generic_name": The active ingredient / generic name if identifiable (e.g. "Co-Amoxiclav"), otherwise empty string ""
- "dosage_form": One of: Tablet, Syrup, Injection, Capsule, Cream, Drop, Ointment, Powder, Inhaler, Suppository (infer from notation like "Tab", "Syp", "Cap", "Inj")
- "strength": The strength string if shown (e.g. "500mg", "250mg/5ml"), otherwise ""
- "quantity_prescribed": Number of units to dispense (integer). Look for "x 10", "10 strips", "1 bottle", etc.
- "frequency": Dosing frequency (e.g. "BD", "TDS", "QID", "OD", "1-0-1", "1-1-1"). Empty string if not stated.
- "duration_days": Treatment duration in days (integer). Empty string "" or 0 if not stated.
- "dosage_instructions": Free-text dosage instructions (e.g. "After meals", "At bedtime")
- "confidence": "high" | "medium" | "low"

Important rules:
- Read carefully — prescriptions can be handwritten, low-quality, or in Urdu/Roman Urdu.
- If a field is not readable or not present, use empty string "" or 0 for numbers.
- Extract ALL line items, not just the first few.
- Do NOT invent data. If you cannot read a value, leave it blank rather than guessing.
- Return ONLY a valid JSON array, no markdown, no explanation.`;

export async function POST(req: NextRequest) {
  try {
    const body: PrescriptionOcrRequest = await req.json();
    const { image, patientName, patientPhone } = body;

    if (!image || typeof image !== 'string') {
      return NextResponse.json(
        { success: false, error: 'image (base64) is required' },
        { status: 400 }
      );
    }

    // Normalise the image URL — accept either a raw base64 string or a
    // fully-qualified data URL. The VLM expects a URL field.
    const imageUrl = image.startsWith('data:')
      ? image
      : `data:image/jpeg;base64,${image}`;

    const userPrompt = `Please read this prescription image and extract every medicine item into JSON.\n\nPatient context (optional, for reference only — do not include in output):\nName: ${patientName || 'N/A'}\nPhone: ${patientPhone || 'N/A'}`;

    const messages: Array<{ role: string; content: any }> = [
      {
        role: 'user',
        content: [
          { type: 'text', text: SYSTEM_PROMPT },
          { type: 'text', text: userPrompt },
          { type: 'image_url', image_url: { url: imageUrl } },
        ],
      },
    ];

    // Retry loop: VLM can occasionally time out on the first attempt,
    // especially on complex handwritten images. A single automatic retry
    // dramatically improves the user-visible success rate.
    let raw = '';
    let lastErr: any = null;
    let attempts = 0;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      attempts = attempt;
      try {
        raw = await callZAIVisionWithTimeout(
          { messages },
          VISION_TIMEOUT_MS
        );
        // Success — break out of the retry loop
        lastErr = null;
        break;
      } catch (err: any) {
        lastErr = err;
        const isTimeout = err.message?.includes('timed out') || err.message?.includes('timeout');
        const isNetwork = err.message?.includes('network') || err.message?.includes('fetch') ||
                          err.message?.includes('ECONNRESET') || err.message?.includes('socket');

        if (attempt < MAX_ATTEMPTS && (isTimeout || isNetwork)) {
          // Brief pause before retry (1s) — no need to rush, the user already
          // saw "retrying..." in the UI
          console.warn(`[Prescription OCR] Attempt ${attempt} failed (${err.message}), retrying...`);
          await new Promise(r => setTimeout(r, 1000));
          continue;
        }
        // Final attempt failed — break and return error
        break;
      }
    }

    // If all attempts failed, return a friendly error
    if (lastErr && !raw) {
      const isTimeout = lastErr.message?.includes('timed out') || lastErr.message?.includes('timeout');
      const friendlyError = isTimeout
        ? `AI Vision service ${MAX_ATTEMPTS} baar try karne ke baad bhi timeout ho gaya. Image bahut complex hai ya AI service load par hai. Thodi der baad try karein, ya simpler/clearer image use karein.`
        : `AI Vision error: ${lastErr.message || 'Unknown ZAI vision error'}`;
      return NextResponse.json(
        { success: false, error: friendlyError, attempts },
        { status: 504 }
      );
    }

    // Parse the JSON response
    try {
      const cleaned = raw
        .replace(/```json\n?/g, '')
        .replace(/```/g, '')
        .trim();
      const parsed = JSON.parse(cleaned);

      const medicines = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.medicines)
          ? parsed.medicines
          : [];

      return NextResponse.json({
        success: true,
        result: medicines,
        raw,
        attempts,
      });
    } catch {
      return NextResponse.json({
        success: true,
        result: [],
        raw,
        parseError: true,
        attempts,
      });
    }
  } catch (error: any) {
    console.error('Prescription OCR Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Prescription OCR failed' },
      { status: 500 }
    );
  }
}
