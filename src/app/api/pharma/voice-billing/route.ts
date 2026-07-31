import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER: 10s max;

/**
 * Voice Billing API
 *
 * Parses a free-form Urdu / Roman Urdu voice transcript (output of the ASR
 * route) into a structured list of medicine names + quantities that can be
 * added to the POS billing cart directly.
 *
 * Request body:
 *   {
 *     transcript:        string  (e.g. "2 Panadol aur 1 strip Augmentin dena")
 *     availableMedicines:Array<{ id, name, generic_name, strength,
 *                                dosage_form, unit, sale_price, total_stock }>
 *   }
 *
 * Response:
 *   { success: true, result: ParsedItem[], raw: string }
 */

interface VoiceBillingRequest {
  transcript?: string;
  availableMedicines?: any[];
}

export async function POST(req: NextRequest) {
  try {
    const body: VoiceBillingRequest = await req.json();
    const { transcript, availableMedicines } = body;

    if (!transcript || typeof transcript !== 'string') {
      return NextResponse.json(
        { success: false, error: 'transcript is required' },
        { status: 400 }
      );
    }

    const stock = Array.isArray(availableMedicines) ? availableMedicines : [];

    const systemPrompt = `You are a multilingual pharmacy voice-billing parser. You receive a free-form voice transcript (often Urdu or Roman Urdu, sometimes mixed with English) and the pharmacy's current medicine catalog. Your job is to identify each medicine the customer requested and the quantity, and return a structured list that can be added to the billing cart.

Roman Urdu / Urdu quantity cues you must understand:
- "2 strip" / "do strip" / "2 strips" = 2 strips
- "ek dabba" / "1 box" = 1 box
- "teen bottle" / "3 bottle" = 3 bottles
- "aadhi" / "half" = round up to nearest pack (1)
- "bas itna" / "thoda" = default quantity 1
- implicit (no quantity stated) = default quantity 1

For each item, return:
- "matched_medicine_id": The id of the in-stock medicine that matches the spoken name (null if no match)
- "spoken_name": The medicine name as spoken in the transcript
- "matched_medicine_name": The matched catalog name (null if no match)
- "quantity": Integer quantity requested (default 1)
- "unit": One of: Strip, Bottle, Vial, Tube, Box, Sachet, Ampoule (best guess; default "Strip")
- "confidence": "high" | "medium" | "low"
- "note": Any useful note (e.g. "Quantity inferred from 'do'", "No exact match — closest match selected", "Out of stock")

Rules:
- Match spoken names to the catalog using fuzzy matching. Handle common Urdu/Roman Urdu synonyms (e.g. "goli" = tablet, "sharbat" = syrup).
- If multiple medicines match, pick the closest by brand + strength.
- If no medicine matches, still return an entry with matched_medicine_id = null so the pharmacist can manually resolve.
- Ignore greetings, pleasantries, and non-medicine words ("please", "dena", "chahiye", "assalam o alaikum").
- Return ONLY a valid JSON array, no markdown, no explanation.`;

    const userPrompt = `VOICE TRANSCRIPT:\n${transcript}\n\nAVAILABLE MEDICINES (max 50 in-stock, slimmed):\n${JSON.stringify(
      stock.slice(0, 50).map((m: any) => ({ id: m.id, name: m.name, generic_name: m.generic_name || '', strength: m.strength || '', dosage_form: m.dosage_form || '', total_stock: m.total_stock })),
      null,
      2
    )}`;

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

      const parsed_items = Array.isArray(parsed) ? parsed : [];

      return NextResponse.json({
        success: true,
        result: parsed_items,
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
    console.error('Voice Billing Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Voice billing failed' },
      { status: 500 }
    );
  }
}
