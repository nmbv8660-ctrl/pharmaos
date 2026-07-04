import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * Expiry Discount API
 *
 * Suggests clearance discounts for medicines nearing their expiry date so the
 * pharmacy can move stock before it becomes unsellable, while still recouping
 * as much cost as possible.
 *
 * Request body:
 *   {
 *     expiryAlerts: Array<{
 *       id, medicine_id, medicine_name, batch_number, expiry_date,
 *       quantity, days_until_expiry, severity, value_at_risk,
 *       sale_price?, mrp?
 *     }>
 *   }
 *
 * Response:
 *   { success: true, result: DiscountSuggestion[], raw: string }
 */

interface ExpiryDiscountRequest {
  expiryAlerts?: any[];
}

export async function POST(req: NextRequest) {
  try {
    const body: ExpiryDiscountRequest = await req.json();
    const { expiryAlerts } = body;

    if (!Array.isArray(expiryAlerts)) {
      return NextResponse.json(
        { success: false, error: 'expiryAlerts array is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const systemPrompt = `You are a pharmacy inventory clearance strategist. You receive a list of medicines that are approaching their expiry date. For each item, recommend a clearance discount strategy that maximises recovered value while ensuring the stock is sold BEFORE it expires.

For each expiry alert, return a suggestion with these fields:
- "alert_id": The id from the input alert
- "medicine_name": The medicine name
- "batch_number": The batch number
- "expiry_date": The expiry date
- "days_until_expiry": Days remaining (integer)
- "current_sale_price": Current sale price per unit (number, 0 if unknown)
- "recommended_discount_percent": Discount percentage to apply (number, 0-90)
- "new_sale_price": New discounted sale price per unit (number)
- "strategy": One of: "immediate_clearance" (critical, <30 days), "prominent_display" (warning, 30-60 days), "bundle_offer" (notice, 60-90 days), "monitor" (>90 days)
- "estimated_recovery": Predicted amount recoverable (number = new_sale_price * quantity)
- "loss_avoided_percent": Approximate % of value-at-risk that the discount avoids (number)
- "action_plan": Brief actionable instruction (e.g. "Display at counter with 25% off sticker", "Bundle with related OTC product", "Notify loyal customers via SMS")
- "priority": "urgent" | "high" | "medium" | "low"

Discount rules:
- <30 days to expiry: aggressive discount (30-50%), "immediate_clearance"
- 30-60 days: moderate discount (15-25%), "prominent_display"
- 60-90 days: small discount (5-15%) or bundle, "bundle_offer"
- >90 days: no discount needed, "monitor"
- Never recommend selling below purchase price unless the item will expire within 14 days (better to recover some cost than write off entirely).
- For controlled substances / antibiotics, do NOT recommend discounts that might encourage over-purchasing — instead recommend "supplier return" if applicable.
- Return ONLY a valid JSON array, no markdown, no explanation. Array length must equal the input length.`;

    const userPrompt = `EXPIRY ALERTS:\n${JSON.stringify(expiryAlerts, null, 2)}`;

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      thinking: { type: 'disabled' },
    });

    const raw = completion.choices[0]?.message?.content || '';

    try {
      const cleaned = raw
        .replace(/```json\n?/g, '')
        .replace(/```/g, '')
        .trim();
      const parsed = JSON.parse(cleaned);

      const discount_suggestions = Array.isArray(parsed) ? parsed : [];

      return NextResponse.json({
        success: true,
        result: discount_suggestions,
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
    console.error('Expiry Discount Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Expiry discount failed' },
      { status: 500 }
    );
  }
}
