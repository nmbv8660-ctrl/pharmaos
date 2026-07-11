import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * AI Image Delivery Scanner API
 *
 * The user uploads a photo of a supplier invoice (paper, PDF screenshot,
 * or WhatsApp image). This API uses the Vision Language Model (VLM) to:
 * 1. Read the invoice image (OCR + understanding)
 * 2. Extract all medicine line items
 * 3. Match each item to the existing catalog
 * 4. Return structured data: medicine, batch, expiry, qty, prices
 *
 * This eliminates manual data entry entirely — just snap a photo and upload.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageData, catalog } = body;

    if (!imageData) {
      return NextResponse.json({ error: 'Image data is required' }, { status: 400 });
    }

    const { getZAI } = await import("@/lib/pharma/zai-helpers"); const zai = await getZAI();

    const systemPrompt = `You are a pharmaceutical invoice OCR and extraction expert. You receive an image of a supplier's delivery note, invoice, or packing slip. Your job is to carefully read the image and extract ALL medicine line items.

For each medicine item found in the image, extract:
- "medicine_name": The medicine name exactly as written on the invoice (include strength if shown, e.g. "Augmentin 625mg")
- "batch_number": Batch number / lot number if visible on the invoice, otherwise "BN-UNKNOWN"
- "expiry_date": Expiry date in YYYY-MM-DD format. Convert from any format shown (DD/MM/YYYY, MM/YYYY, DD-MM-YY, etc.). If only month/year shown, use the 1st of that month. If not visible, use empty string ""
- "quantity": Number of units/packs received (integer). Look for "Qty", "Quantity", or numbers next to pack info
- "pack_unit": One of: Strip, Bottle, Vial, Tube, Box, Sachet, Ampoule (infer from the item)
- "purchase_price": The purchase/trade price per unit (number). Look for "Rate", "Price", "Cost" columns. If only total amount and quantity shown, divide amount by quantity
- "mrp": MRP if mentioned (number, 0 if not found)
- "confidence": "high" (clearly readable), "medium" (partially readable), "low" (uncertain)

Also identify:
- "supplier_name": The supplier/distributor company name from the invoice header (if visible)
- "invoice_number": Invoice/delivery note number (if visible)
- "invoice_date": Invoice date in YYYY-MM-DD (if visible)

Important rules:
- Read carefully — medical invoices can be messy, handwritten, or low quality
- If a field is not readable or not present, use empty string "" or 0 for numbers
- Extract ALL line items, not just the first few
- Match medicine names against the provided catalog using fuzzy matching (brand + strength + generic)

Return ONLY a valid JSON object (no markdown, no explanation) with this structure:
{
  "supplier_name": "string or empty",
  "invoice_number": "string or empty",
  "invoice_date": "YYYY-MM-DD or empty",
  "items": [
    {
      "medicine_name": "string",
      "batch_number": "string",
      "expiry_date": "YYYY-MM-DD or empty",
      "quantity": number,
      "pack_unit": "Strip|Bottle|Vial|Tube|Box|Sachet|Ampoule",
      "purchase_price": number,
      "mrp": number,
      "confidence": "high|medium|low"
    }
  ]
}`;

    const userPrompt = `Please read this supplier invoice image and extract all medicine line items.\n\nEXISTING CATALOG to match against (id | name):\n${catalog}`;

    // Use VLM (vision) to analyze the invoice image
    const response = await zai.chat.completions.createVision({
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: systemPrompt },
            { type: 'text', text: userPrompt },
            {
              type: 'image_url',
              image_url: { url: imageData },
            },
          ],
        },
      ],
      thinking: { type: 'disabled' },
      model: process.env.ZAI_VISION_MODEL || 'glm-4v-flash', // FREE vision model
    });

    const responseText = response.choices[0]?.message?.content || '';

    // Parse the JSON response
    try {
      // Clean up the response - remove markdown code blocks if present
      const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);

      const validUnits = ['Strip', 'Bottle', 'Vial', 'Tube', 'Box', 'Sachet', 'Ampoule'];

      // Match items to catalog
      const catalogLines = (catalog || '').split('\n').map((line: string) => {
        const parts = line.split('|').map((p: string) => p.trim());
        return { id: parts[0], name: parts[1] };
      }).filter((c: any) => c.id && c.name);

      const items = (parsed.items || []).map((item: any) => {
        // Try to match against catalog
        let matchedId: string | null = null;
        let matchedName: string | null = null;
        const itemNameLower = (item.medicine_name || '').toLowerCase();

        for (const cat of catalogLines) {
          const catNameLower = cat.name.toLowerCase();
          // Check if catalog name is contained in item name or vice versa
          if (itemNameLower.includes(catNameLower) || catNameLower.includes(itemNameLower)) {
            matchedId = cat.id;
            matchedName = cat.name;
            break;
          }
          // Also try matching without strength (first word/brand)
          const itemBrand = itemNameLower.split(/\d/)[0].trim();
          const catBrand = catNameLower.split(/\d/)[0].trim();
          if (itemBrand && catBrand && (itemBrand.includes(catBrand) || catBrand.includes(itemBrand))) {
            matchedId = cat.id;
            matchedName = cat.name;
            break;
          }
        }

        return {
          matched_medicine_id: matchedId,
          medicine_name: item.medicine_name || 'Unknown',
          matched_catalog_name: matchedName,
          batch_number: item.batch_number || 'BN-UNKNOWN',
          expiry_date: item.expiry_date || '',
          quantity: Math.max(0, parseInt(item.quantity) || 0),
          pack_unit: validUnits.includes(item.pack_unit) ? item.pack_unit : 'Strip',
          purchase_price: Math.max(0, Number(item.purchase_price) || 0),
          mrp: Math.max(0, Number(item.mrp) || 0),
          confidence: ['high', 'medium', 'low'].includes(item.confidence) ? item.confidence : 'medium',
          notes: '',
        };
      });

      return NextResponse.json({
        success: true,
        supplier_name: parsed.supplier_name || '',
        invoice_number: parsed.invoice_number || '',
        invoice_date: parsed.invoice_date || '',
        items,
        total_extracted: items.length,
        matched_count: items.filter((i: any) => i.matched_medicine_id).length,
        unmatched_count: items.filter((i: any) => !i.matched_medicine_id).length,
      });
    } catch (parseError: any) {
      console.error('VLM response parse error:', parseError);
      return NextResponse.json({
        success: false,
        error: 'Failed to parse AI image response',
        raw: responseText.substring(0, 500),
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Image Delivery Scan Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Image scan failed' },
      { status: 500 }
    );
  }
}
