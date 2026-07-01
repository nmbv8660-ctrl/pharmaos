import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export const runtime = 'nodejs';
export const maxDuration = 120;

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
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { medicines } = body;

    if (!Array.isArray(medicines) || medicines.length === 0) {
      return NextResponse.json({ error: 'medicines array is required' }, { status: 400 });
    }

    // Limit to 50 per batch
    const batch = medicines.slice(0, 50);

    const zai = await ZAI.create();

    const systemPrompt = `You are a pharmaceutical pricing expert for the Pakistani market. You are given a list of medicines with their names, categories, and manufacturers.

For each medicine, estimate realistic market prices in PKR (Pakistani Rupees):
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

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      thinking: { type: 'disabled' },
    });

    const response = completion.choices[0]?.message?.content || '';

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
        error: 'Failed to parse AI response',
        raw: response.substring(0, 500),
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Price Estimator Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Price estimation failed' },
      { status: 500 }
    );
  }
}
