import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER: 10s max;

/**
 * AI Price Estimator API
 *
 * For medicines in the catalog that have blank/zero prices (user only
 * entered Name, Category, Manufacturer), this API uses AI to estimate
 * realistic market prices:
 * - purchase_price (estimated wholesale cost)
 * - sale_price (suggested retail price with ~15% margin)
 * - mrp (manufacturer retail price)
 *
 * The user can accept these AI-suggested prices with one click, or
 * override them when they know the actual prices.
 *
 * BUG 2 FIX: Reduced batch size from 50 to 15 (prevents AI timeout which
 * caused HTML 502/504 gateway errors instead of JSON responses). Added
 * explicit 35s server-side timeout (leaves buffer before Vercel's 60s limit).
 * The outer catch always returns JSON — never HTML.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { medicines } = body;

    if (!Array.isArray(medicines) || medicines.length === 0) {
      return NextResponse.json({ error: 'medicines array is required' }, { status: 400 });
    }

    // BUG 2 FIX: Reduced from 50 to 15 — smaller batch = faster AI response,
    // less likely to timeout. If user has more than 15 blank-price medicines,
    // they'll be processed in the next call (client can paginate).
    const batch = medicines.slice(0, 15);

    const systemPrompt = `You are a pharmaceutical pricing expert for the Pakistani market. You are given a list of medicines with their names, categories, and manufacturers.

For each medicine, estimate realistic market prices in PKR (Pakistani Rupee):
- "purchase_price": Estimated wholesale/trade price (what a pharmacy pays to buy from distributor)
- "sale_price": Suggested retail selling price (typically 12-18% above purchase price)
- "mrp": Manufacturer's Retail Price (typically 5-8% above sale price)

Pricing guidelines (Pakistani pharmacy market):
- Basic painkillers (Paracetamol): Rs 30-150 per strip
- Antibiotics (Amoxicillin, Co-Amoxiclav): Rs 150-500 per strip
- Cardiac medicines (Atorvastatin, Bisoprolol): Rs 150-400 per strip
- Diabetes medicines (Metformin, Glimepiride): Rs 100-350 per strip
- Imported/specialty: Rs 500-5000+
- Syrups/suspensions: Rs 80-250 per bottle
- Creams/ointments: Rs 100-400 per tube
- Injections: Rs 100-1000+ per vial

Return a JSON array with:
- "id": The medicine ID from the input
- "purchase_price": integer (PKR)
- "sale_price": integer (PKR)
- "mrp": integer (PKR)
- "confidence": "high" | "medium" | "low"

Return ONLY a valid JSON array, no markdown, no explanation. Array length must match input.`;

    const userPrompt = `Estimate prices for these medicines (id | name | category | manufacturer):\n${JSON.stringify(batch.map((m: any) => ({ id: m.id, name: m.name, category: m.category, manufacturer: m.manufacturer })))}`;

    // BUG 2 FIX: Explicit 35s timeout — leaves 25s buffer before Vercel's 60s
    // maxDuration. If the AI doesn't respond in 35s, we return a clean JSON
    // error instead of letting Next.js kill the route (which returns HTML).
    const response = await callZAIWithTimeout({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }, 8000);  // 8s — Vercel free tier (was 35s);

    try {
      const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);

      if (!Array.isArray(parsed)) {
        throw new Error('AI response is not an array');
      }

      const estimates = parsed.map((item: any) => ({
        id: item.id,
        purchase_price: Math.max(0, Math.round(Number(item.purchase_price)) || 0),
        sale_price: Math.max(0, Math.round(Number(item.sale_price)) || 0),
        mrp: Math.max(0, Math.round(Number(item.mrp)) || 0),
        confidence: ['high', 'medium', 'low'].includes(item.confidence) ? item.confidence : 'medium',
      }));

      return NextResponse.json({
        success: true,
        estimates,
        processed: estimates.length,
      });
    } catch (parseError: any) {
      return NextResponse.json({
        success: false,
        error: 'AI ne response diya lekin parse nahi ho saka. Dobara try karein.',
        raw: response.substring(0, 500),
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Price Estimator Error:', error);
    const errMsg = error.message || 'Price estimation failed';
    // BUG 2 FIX: Always return clean JSON — never let HTML reach the client.
    // Map timeout errors to user-friendly messages.
    if (errMsg.includes('timed out') || errMsg.includes('timeout')) {
      return NextResponse.json({
        success: false,
        error: 'AI service timeout — prices estimate nahi ho saka. Thodi der baad try karein. Agar masla jari rahe to kam medicines select karke retry karein.',
      }, { status: 504 });
    }
    return NextResponse.json(
      { success: false, error: errMsg || 'Price estimation failed' },
      { status: 500 }
    );
  }
}
