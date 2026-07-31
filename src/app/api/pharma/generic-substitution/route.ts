import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER: 10s max;

/**
 * Generic Substitution API
 *
 * Suggests affordable generic / brand alternatives to a prescribed medicine
 * from the medicines currently in stock at the pharmacy.
 *
 * Request body:
 *   {
 *     medicineName:        string
 *     genericName?:        string
 *     manufacturer?:       string
 *     availableMedicines:  Array<{ id, name, generic_name, manufacturer,
 *                                  strength, dosage_form, sale_price, mrp,
 *                                  total_stock, unit }>
 *   }
 *
 * Response:
 *   { success: true, result: Alternative[], raw: string }
 */

interface GenericSubstitutionRequest {
  medicineName?: string;
  genericName?: string;
  manufacturer?: string;
  availableMedicines?: any[];
}

export async function POST(req: NextRequest) {
  try {
    const body: GenericSubstitutionRequest = await req.json();
    const { medicineName, genericName, manufacturer, availableMedicines } = body;

    if (!medicineName || typeof medicineName !== 'string') {
      return NextResponse.json(
        { success: false, error: 'medicineName is required' },
        { status: 400 }
      );
    }

    const stock = Array.isArray(availableMedicines) ? availableMedicines : [];

    // DEFENSE-IN-DEPTH: Cap the in-stock medicines sent to the AI to prevent
    // infrastructure gateway timeout (502). The frontend already slices to 40,
    // but we cap server-side too in case a future caller sends more.
    const stockCapped = stock.slice(0, 50);

    const systemPrompt = `You are a clinical pharmacist AI specialising in generic substitution. The patient has been prescribed a particular medicine. Your job is to recommend affordable, clinically-equivalent alternatives from the medicines currently in stock at the pharmacy.

For each recommended alternative, return:
- "matched_medicine_id": The id of the in-stock medicine you are recommending (from the provided list). null if none matched.
- "medicine_name": Name of the recommended in-stock medicine
- "generic_name": Generic / active ingredient name
- "manufacturer": Manufacturer name
- "strength": Strength string
- "dosage_form": Tablet | Syrup | Injection | Capsule | Cream | Drop | Ointment | Powder | Inhaler | Suppository
- "sale_price": Price per unit in PKR (number)
- "savings_percent": Approximate percentage saved vs the originally-prescribed medicine (number, 0 if same or higher)
- "is_exact_generic": true if the active ingredient exactly matches the prescribed generic, false otherwise
- "clinical_notes": Brief note about bioequivalence / interchangeability (e.g. "Same active ingredient, different manufacturer", "Same molecule, slightly different strength — adjust dose")
- "recommendation": "preferred" | "acceptable" | "use_with_caution"
- "confidence": "high" | "medium" | "low"

Rules:
- Only recommend medicines from the supplied in-stock list.
- Prefer the exact same generic molecule and strength. If unavailable, suggest the closest available strength with a clear dosing note.
- Never recommend a different pharmacological class as a substitute.
- If no clinically-equivalent alternative exists in stock, return an empty array.
- Return ONLY a valid JSON array, no markdown, no explanation.`;

    const userPrompt = `PRESCRIBED MEDICINE:\n${JSON.stringify(
      {
        name: medicineName,
        generic_name: genericName || '',
        manufacturer: manufacturer || '',
      },
      null,
      2
    )}\n\nIN-STOCK MEDICINES (max 50):\n${JSON.stringify(stockCapped, null, 2)}`;

    const raw = await callZAIWithTimeout({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }, 8000);  // 8s — Vercel free tier

    try {
      const cleaned = raw
        .replace(/```json\n?/g, '')
        .replace(/```/g, '')
        .trim();
      const parsed = JSON.parse(cleaned);

      const alternatives = Array.isArray(parsed) ? parsed : [];

      return NextResponse.json({
        success: true,
        result: alternatives,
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
    console.error('Generic Substitution Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Generic substitution failed' },
      { status: 500 }
    );
  }
}
