import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export const runtime = 'nodejs';
export const maxDuration = 120;

/**
 * AI-powered batch medicine enrichment API
 * Takes a list of medicine names (up to 50 per batch) and uses AI to
 * automatically fill in: category, generic_name, dosage_form, manufacturer,
 * strength, pack_size, unit, suggested pricing (purchase/sale/mrp), etc.
 *
 * This enables importing 50,000+ medicines without manual data entry.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { names, batchSize } = body;

    if (!Array.isArray(names) || names.length === 0) {
      return NextResponse.json({ error: 'names array is required' }, { status: 400 });
    }

    // Limit batch size to prevent timeout (max 50 per call)
    const batch = names.slice(0, 50);

    const zai = await ZAI.create();

    const systemPrompt = `You are an expert pharmaceutical database AI. You are given a list of medicine names. For EACH medicine, return enriched data as a JSON array.

For each medicine, determine:
- "name": Full medicine name (cleaned, with strength if part of name)
- "generic_name": The active ingredient / generic name (e.g. "Amoxicillin", "Paracetamol")
- "brand": Brand name if distinguishable, otherwise empty string
- "category": Must be one of: Antibiotic, Painkiller, Cardiac, Diabetes, Dermatology, Gastro, Respiratory, Neurology, Ophthalmic, Vitamins, Antifungal, Antiviral, Hormonal, Other
- "sub_category": More specific category (e.g. "Penicillins", "Beta Blockers", "NSAIDs")
- "manufacturer": Common manufacturer if known, otherwise "Generic"
- "dosage_form": Must be one of: Tablet, Syrup, Injection, Capsule, Cream, Drop, Ointment, Powder, Inhaler, Suppository
- "strength": Strength string (e.g. "500mg", "250mg/5ml", "2%", "1g")
- "pack_size": Number (default 10 for tablets, 1 for bottles/tubes)
- "unit": Must be one of: Strip, Bottle, Vial, Tube, Box, Sachet, Ampoule
- "purchase_price": Estimated purchase price in PKR (integer)
- "sale_price": Estimated sale price in PKR (integer, ~15% above purchase)
- "mrp": Estimated MRP in PKR (integer, ~5% above sale price)
- "is_prescription_required": boolean (true for antibiotics, cardiac, diabetes, hormones, neurological; false for basic painkillers, vitamins, antiseptics)
- "storage_conditions": Brief storage instruction

Rules:
- If a medicine name is unclear or generic, make your best educated guess based on common pharmaceutical knowledge
- Prices should be realistic for Pakistani pharmacy market
- Return ONLY a valid JSON array, no markdown, no explanation
- Array length must match the input array length
- If a name seems invalid or is not a real medicine, still return an entry with best-guess fields`;

    const userPrompt = `Enrich these ${batch.length} medicine names:\n\n${JSON.stringify(batch)}`;

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      thinking: { type: 'disabled' },
    });

    const response = completion.choices[0]?.message?.content || '';

    // Parse the JSON response
    try {
      const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);

      if (!Array.isArray(parsed)) {
        throw new Error('AI response is not an array');
      }

      // Validate and normalize each entry
      const validCategories = ['Antibiotic', 'Painkiller', 'Cardiac', 'Diabetes', 'Dermatology', 'Gastro', 'Respiratory', 'Neurology', 'Ophthalmic', 'Vitamins', 'Antifungal', 'Antiviral', 'Hormonal', 'Other'];
      const validForms = ['Tablet', 'Syrup', 'Injection', 'Capsule', 'Cream', 'Drop', 'Ointment', 'Powder', 'Inhaler', 'Suppository'];
      const validUnits = ['Strip', 'Bottle', 'Vial', 'Tube', 'Box', 'Sachet', 'Ampoule'];

      const enriched = parsed.map((item: any, idx: number) => ({
        name: item.name || batch[idx] || `Medicine ${idx + 1}`,
        generic_name: item.generic_name || '',
        brand: item.brand || '',
        category: validCategories.includes(item.category) ? item.category : 'Other',
        sub_category: item.sub_category || '',
        manufacturer: item.manufacturer || 'Generic',
        dosage_form: validForms.includes(item.dosage_form) ? item.dosage_form : 'Tablet',
        strength: item.strength || '',
        pack_size: Number(item.pack_size) || 10,
        unit: validUnits.includes(item.unit) ? item.unit : 'Strip',
        purchase_price: Math.max(0, Math.round(Number(item.purchase_price)) || 50),
        sale_price: Math.max(0, Math.round(Number(item.sale_price)) || 60),
        mrp: Math.max(0, Math.round(Number(item.mrp)) || 65),
        is_prescription_required: Boolean(item.is_prescription_required),
        is_controlled_substance: false,
        storage_conditions: item.storage_conditions || 'Store below 25°C',
        nearest_expiry: '',
        original_name: batch[idx],
      }));

      return NextResponse.json({
        success: true,
        enriched,
        processed: enriched.length,
        remaining: names.length - batch.length,
      });
    } catch (parseError: any) {
      console.error('AI response parse error:', parseError);
      return NextResponse.json({
        success: false,
        error: 'Failed to parse AI response',
        raw: response.substring(0, 500),
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('AI Enrich Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'AI enrichment failed' },
      { status: 500 }
    );
  }
}
