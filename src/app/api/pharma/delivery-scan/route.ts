import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * AI Delivery Scanner API
 *
 * When a medical store receives a delivery from a supplier, they paste/scan
 * the invoice text. This API uses AI to extract:
 * - Medicine names (matched against the existing catalog)
 * - Batch numbers
 * - Expiry dates
 * - Quantities received
 * - Purchase prices (actual cost)
 * - MRP
 *
 * This auto-fills the "blank" Stock and Expiry fields without manual entry.
 * The pharmacist just verifies and clicks "Receive Stock".
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { invoiceText, catalog } = body;

    if (!invoiceText || !invoiceText.trim()) {
      return NextResponse.json({ error: 'Invoice text is required' }, { status: 400 });
    }

    const { getZAI } = await import("@/lib/pharma/zai-helpers"); const zai = await getZAI();

    const systemPrompt = `You are a pharmaceutical delivery invoice parser. You receive:
1. Raw invoice/delivery text from a supplier
2. The pharmacy's existing medicine catalog (name + id list)

Your job: Extract each medicine line item from the invoice and match it to the catalog.

Return a JSON array of received items with these fields:
- "matched_medicine_id": The ID from the catalog that best matches this item (null if no match)
- "medicine_name": The medicine name as shown on the invoice
- "matched_catalog_name": The catalog name it was matched to (null if no match)
- "batch_number": Batch number if found on invoice, otherwise "BN-" + random 4 digits
- "expiry_date": Expiry date in YYYY-MM-DD format if found, otherwise empty string ""
- "quantity": Number of units/packs received (integer, default 0 if not found)
- "pack_unit": One of: Strip, Bottle, Vial, Tube, Box, Sachet, Ampoule (best guess)
- "purchase_price": Actual purchase price per unit from invoice (number, 0 if not found)
- "mrp": MRP if mentioned (number, 0 if not found)
- "confidence": "high" | "medium" | "low" — how confident you are about the match
- "notes": Any relevant notes (e.g. "free sample included", "damaged pack")

Rules:
- Match invoice items to catalog entries using fuzzy matching (brand + strength + generic)
- If an invoice item doesn't match any catalog entry, set matched_medicine_id to null
- Extract dates in YYYY-MM-DD format (convert from DD/MM/YYYY or MM/DD/YYYY if needed)
- Parse quantities carefully (e.g. "50 strips" = 50, "10x10 tabs" = 10 packs)
- Return ONLY a valid JSON array, no markdown, no explanation`;

    const userPrompt = `INVOICE TEXT:\n${invoiceText}\n\nEXISTING CATALOG (id | name):\n${catalog}`;

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      thinking: { type: 'disabled' },
      model: process.env.ZAI_MODEL || 'glm-4-flash', // FREE model
    });

    const response = completion.choices[0]?.message?.content || '';

    try {
      const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);

      if (!Array.isArray(parsed)) {
        throw new Error('AI response is not an array');
      }

      const validUnits = ['Strip', 'Bottle', 'Vial', 'Tube', 'Box', 'Sachet', 'Ampoule'];

      const items = parsed.map((item: any) => ({
        matched_medicine_id: item.matched_medicine_id || null,
        medicine_name: item.medicine_name || 'Unknown',
        matched_catalog_name: item.matched_catalog_name || null,
        batch_number: item.batch_number || `BN-${Math.floor(1000 + Math.random() * 9000)}`,
        expiry_date: item.expiry_date || '',
        quantity: Math.max(0, parseInt(item.quantity) || 0),
        pack_unit: validUnits.includes(item.pack_unit) ? item.pack_unit : 'Strip',
        purchase_price: Math.max(0, Number(item.purchase_price) || 0),
        mrp: Math.max(0, Number(item.mrp) || 0),
        confidence: ['high', 'medium', 'low'].includes(item.confidence) ? item.confidence : 'medium',
        notes: item.notes || '',
      }));

      return NextResponse.json({
        success: true,
        items,
        total_extracted: items.length,
        matched_count: items.filter((i: any) => i.matched_medicine_id).length,
        unmatched_count: items.filter((i: any) => !i.matched_medicine_id).length,
      });
    } catch (parseError: any) {
      return NextResponse.json({
        success: false,
        error: 'Failed to parse AI response',
        raw: response.substring(0, 500),
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Delivery Scan Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Delivery scan failed' },
      { status: 500 }
    );
  }
}
