import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * Prescription OCR API
 *
 * Accepts a base64-encoded prescription image (with optional patient context)
 * and uses the Vision Language Model (VLM) to read the prescription and
 * extract every medicine line item into a structured JSON array.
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
 *     raw:     string
 *   }
 *
 * On parse failure we still return 200 with `parseError: true` and an empty
 * array so the UI can decide to fall back to the raw text.
 */

interface PrescriptionOcrRequest {
  image?: string;
  patientName?: string;
  patientPhone?: string;
}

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

    const zai = await ZAI.create();

    const systemPrompt = `You are a pharmaceutical prescription OCR and extraction expert. You are given a photo or scan of a doctor's prescription. Read the image carefully and extract EVERY medicine line item into a structured JSON array.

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

    const userPrompt = `Please read this prescription image and extract every medicine item into JSON.\n\nPatient context (optional, for reference only — do not include in output):\nName: ${patientName || 'N/A'}\nPhone: ${patientPhone || 'N/A'}`;

    const response = await zai.chat.completions.createVision({
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: systemPrompt },
            { type: 'text', text: userPrompt },
            { type: 'image_url', image_url: { url: imageUrl } },
          ],
        },
      ],
      thinking: { type: 'disabled' },
    });

    const raw = response.choices[0]?.message?.content || '';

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
      });
    } catch {
      return NextResponse.json({
        success: true,
        result: [],
        raw,
        parseError: true,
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
