import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER: 10s max;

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
    // ISSUE E FIX: Code-level fallback when AI times out.
    // Instead of returning a scary error, compute discount recommendations
    // using the same formula as the automation engine.
    console.warn('[Expiry Discount] AI timeout — using code-level fallback');

    const fallbackResult = (expiryAlerts || []).map((alert: any) => {
      const days = alert.days_until_expiry || 0;
      let discountPct = 0;
      let urgency = 'low';
      if (days <= 10) { discountPct = 30; urgency = 'critical'; }
      else if (days <= 20) { discountPct = 20; urgency = 'high'; }
      else if (days <= 30) { discountPct = 10; urgency = 'medium'; }
      else if (days <= 60) { discountPct = 5; urgency = 'low'; }

      const originalPrice = alert.sale_price || alert.value_at_risk || 0;
      const discountedPrice = Math.round(originalPrice * (1 - discountPct / 100) * 100) / 100;

      return {
        medicine_id: alert.medicine_id,
        medicine_name: alert.medicine_name,
        batch_number: alert.batch_number,
        expiry_date: alert.expiry_date,
        days_until_expiry: days,
        original_price: originalPrice,
        suggested_discount_pct: discountPct,
        discounted_price: discountedPrice,
        urgency,
        reasoning: `${days} days to expiry → ${discountPct}% discount recommended (code-level fallback — AI was unavailable)`,
      };
    });

    return NextResponse.json({
      success: true,
      result: fallbackResult,
      fallback: true,
      message: 'AI service unavailable — showing code-level discount recommendations',
    });
  }
}
