import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export const runtime = 'nodejs';
export const maxDuration = 60;

interface AIAgentRequest {
  agentType: 'invoice' | 'expiry' | 'stock' | 'audit' | 'oracle';
  data: any;
  query?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body: AIAgentRequest = await req.json();
    const { agentType, data, query } = body;

    const zai = await ZAI.create();

    let systemPrompt = '';
    let userPrompt = '';

    switch (agentType) {
      case 'invoice':
        systemPrompt = `You are an expert pharmacy invoice parser. Extract medicine details from the provided invoice/supplier text. 
Return a JSON array of items with these fields: name, generic_name, manufacturer, strength, pack_size (number), pack_unit, sale_price (number), mrp (number), category (one of: Antibiotic, Painkiller, Cardiac, Diabetes, Dermatology, Gastro, Respiratory, Neurology, Ophthalmic, Vitamins, Antifungal, Antiviral, Hormonal, Other), dosage_form (one of: Tablet, Syrup, Injection, Capsule, Cream, Drop, Ointment, Powder, Inhaler, Suppository).
Respond with ONLY the JSON array, no markdown, no explanation.`;
        userPrompt = `Parse this invoice/supplier text and extract medicine details:\n\n${data.text || ''}`;
        break;

      case 'expiry':
        systemPrompt = `You are a pharmacy inventory expiry analyst. Analyze the expiring inventory data and provide:
1. A prioritized action plan for soonest-expiring items
2. Recommendations for supplier returns or quick sales
3. Risk assessment for each critical item
Format your response in clear markdown with sections and bullet points. Be specific and actionable.`;
        userPrompt = `Analyze this expiring inventory data (items expiring within 90 days):\n\n${JSON.stringify(data.inventory || [], null, 2)}`;
        break;

      case 'stock':
        systemPrompt = `You are a pharmacy supply chain consultant. Analyze low-stock medicines and recommend:
1. Optimal reorder quantities based on the data
2. Which suppliers to contact
3. Priority ordering (urgent vs. routine)
4. Estimated cost for restocking
Format your response in clear markdown with tables where appropriate. Be specific with numbers.`;
        userPrompt = `Analyze these low-stock medicines and provide reorder recommendations:\n\n${JSON.stringify(data.medicines || [], null, 2)}\n\nSuppliers available:\n${JSON.stringify(data.suppliers || [], null, 2)}`;
        break;

      case 'audit':
        systemPrompt = `You are a pharmacy auditor. Analyze the audit data and provide:
1. Summary of findings (discrepancies, losses, gains)
2. Root cause analysis for major discrepancies
3. Financial impact assessment
4. Recommendations to prevent future issues
Format in clear markdown with sections. Be thorough but concise.`;
        userPrompt = `Analyze this pharmacy audit data:\n\n${JSON.stringify(data.audit || [], null, 2)}`;
        break;

      case 'oracle':
        systemPrompt = `Tu PharmaOS Oracle hai — pharmacy owner ka AI business partner. Roman Urdu mein jawab de, bilkul natural aur simple, jaise WhatsApp pe dost se baat ho rahi ho.

Rules:
- HAMESHA Roman Urdu mein jawab de — no formal English, no bullet points, no dashes, no markdown headers. Sirf plain text.
- Jo data neeche diya gaya hai woh real data hai — us se best jawab de. Agar data na ho to naturally bata "abhi tak koi sale nahi hui" ya "abhi stock add nahi hua" — formal "data missing" mat bol.
- Numbers use kar lekin natural tareeqe se — jaise "aaj 3 invoices hue total 4500 rupey ke" — na ke "Total: 3, Revenue: 4500".
- Short aur to-the-point — 2-4 lines mein jawab de jab possible ho.
- Koi bhi sawal — sales, stock, profit, suggestions — sab ka jawab de.`;
        {
          // Build CONCISE text context (not raw JSON) to keep prompt small and fast
          let ctx = '\n\n=== BUSINESS SNAPSHOT ===';
          // Sales summary
          if (data.salesCount > 0) {
            ctx += `\n- Sales: ${data.salesCount} invoices, total revenue PKR ${data.totalRevenue || 0}`;
            if (data.recentSales && data.recentSales.length > 0) {
              ctx += `\n- Recent ${data.recentSales.length} sales: ${data.recentSales.map((s: any) => `${s.invoice || '?'} (${s.total || 0} rs, ${s.items || 0} items)`).join('; ')}`;
            }
            if (data.topMedicines && data.topMedicines.length > 0) {
              ctx += `\n- Top selling: ${data.topMedicines.join(', ')}`;
            }
          } else {
            ctx += '\n- Sales: Abhi tak koi sale nahi hui.';
          }
          // Stock summary
          ctx += `\n- Medicines: ${data.medicinesCount || 0} in catalog, ${data.inStockCount || 0} with stock, ${data.lowStockCount || 0} low-stock`;
          // Expenses summary
          if (data.totalExpenses > 0) {
            ctx += `\n- Expenses: PKR ${data.totalExpenses}`;
          }
          // Sellers
          if (data.sellers && data.sellers.length > 0) {
            ctx += `\n- Staff: ${data.sellers.join(', ')}`;
          }
          // Returns
          ctx += `\n- Returns: ${data.returnsCount || 0}`;
          systemPrompt += ctx;
        }
        userPrompt = query || data.query || 'Mere store ki haalat kaisi hai?';
        break;

      default:
        return NextResponse.json({ error: 'Invalid agent type' }, { status: 400 });
    }

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      thinking: { type: 'disabled' },
    });

    const response = completion.choices[0]?.message?.content || '';

    // For invoice parser, try to parse JSON
    if (agentType === 'invoice') {
      try {
        const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);
        return NextResponse.json({ success: true, result: parsed, raw: response });
      } catch {
        return NextResponse.json({ success: true, result: [], raw: response, parseError: true });
      }
    }

    return NextResponse.json({ success: true, result: response });
  } catch (error: any) {
    console.error('AI Agent Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'AI processing failed' },
      { status: 500 }
    );
  }
}
