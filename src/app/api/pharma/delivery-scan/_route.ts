import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';

export const runtime = 'nodejs';
export const maxDuration = 10; // VERCEL FREE TIER: 10s max

/**
 * AI Delivery Scanner API (text-based invoice parsing)
 *
 * BUG FIX: Previously sent ENTIRE 23K medicine catalog in prompt → 502/timeout.
 * Now: AI only extracts raw items from invoice text. Catalog matching is done
 * server-side post-AI (same pattern as delivery-scan-image).
 *
 * TIMEOUT FIX: Was using raw zai.create with NO timeout. Now uses
 * callZAIWithTimeout with 8s limit (2s buffer before Vercel's 10s).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { invoiceText, catalog } = body;

    if (!invoiceText || !invoiceText.trim()) {
      return NextResponse.json({ error: 'Invoice text is required' }, { status: 400 });
    }

    const systemPrompt = `You are a pharmaceutical delivery invoice parser. Extract each medicine line item from the invoice text.

Return a JSON array of items with these fields:
- "medicine_name": The medicine name as shown on the invoice
- "batch_number": Batch number if found, otherwise "BN-UNKNOWN"
- "expiry_date": Expiry date in YYYY-MM-DD format if found, otherwise ""
- "quantity": Number of units/packs received (integer, default 0)
- "pack_unit": One of: Strip, Bottle, Vial, Tube, Box, Sachet, Ampoule
- "purchase_price": Purchase price per unit from invoice (number, 0 if not found)
- "mrp": MRP if mentioned (number, 0 if not found)
- "confidence": "high" | "medium" | "low"

Return ONLY a valid JSON array, no markdown.`;

    const userPrompt = `INVOICE TEXT:\n${invoiceText}`;

    // BUG FIX: Use callZAIWithTimeout with 8s limit (was: raw zai.create with NO timeout)
    const response = await callZAIWithTimeout({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }, 8000); // 8s — 2s buffer before Vercel's 10s kill

    try {
      const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);

      if (!Array.isArray(parsed)) {
        throw new Error('AI response is not an array');
      }

      const validUnits = ['Strip', 'Bottle', 'Vial', 'Tube', 'Box', 'Sachet', 'Ampoule'];

      // SERVER-SIDE CATALOG MATCHING (post-AI) — same pattern as delivery-scan-image
      const catalogLines = (catalog || '').split('\n').map((line: string) => {
        const parts = line.split('|').map((p: string) => p.trim());
        return { id: parts[0], name: parts[1] };
      }).filter((c: any) => c.id && c.name);

      const items = parsed.map((item: any) => {
        let matchedId: string | null = null;
        let matchedName: string | null = null;
        const itemNameLower = (item.medicine_name || '').toLowerCase();

        for (const cat of catalogLines) {
          const catNameLower = cat.name.toLowerCase();
          if (itemNameLower.includes(catNameLower) || catNameLower.includes(itemNameLower)) {
            matchedId = cat.id;
            matchedName = cat.name;
            break;
          }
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
        items,
        total_extracted: items.length,
        matched_count: items.filter((i: any) => i.matched_medicine_id).length,
        unmatched_count: items.filter((i: any) => !i.matched_medicine_id).length,
      });
    } catch (parseError: any) {
      return NextResponse.json({
        success: false,
        error: 'AI ne response diya lekin parse nahi ho saka. Dobara try karein.',
        raw: response.substring(0, 500),
      }, { status: 500 });
    }
  } catch (error: any) {
    // GRACEFUL ERROR — no hang, clear message to user
    const msg = error.message || '';
    if (msg.includes('timed out') || msg.includes('timeout')) {
      return NextResponse.json({
        success: false,
        error: 'AI response slow hai (8 second mein complete nahi hua). Dobara try karein.',
      }, { status: 504 });
    }
    return NextResponse.json(
      { success: false, error: 'Delivery scan failed. Dobara try karein.' },
      { status: 500 }
    );
  }
}
