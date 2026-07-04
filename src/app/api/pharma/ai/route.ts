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
          // Build business context from data passed by client
          let ctx = '';
          if (data.sales && Array.isArray(data.sales) && data.sales.length > 0) {
            const totalRev = data.sales.reduce((s: number, sa: any) => s + (Number(sa.total_amount) || 0), 0);
            ctx += `\n\nSALES DATA: ${data.sales.length} invoices, total revenue ${totalRev} rupey.\nRecent sales:\n${JSON.stringify(data.sales.slice(0, 20), null, 2)}`;
          } else {
            ctx += '\n\nSALES DATA: Abhi tak koi sale nahi hui.';
          }
          if (data.medicines && Array.isArray(data.medicines) && data.medicines.length > 0) {
            ctx += `\n\nSTOCK DATA: ${data.medicines.length} items in stock.\n${JSON.stringify(data.medicines.slice(0, 30), null, 2)}`;
          }
          if (data.expenses && Array.isArray(data.expenses) && data.expenses.length > 0) {
            const totalExp = data.expenses.reduce((s: number, e: any) => s + (Number(e.amount) || 0), 0);
            ctx += `\n\nEXPENSES DATA: ${data.expenses.length} expenses, total ${totalExp} rupey.`;
          }
          if (data.sellers && Array.isArray(data.sellers) && data.sellers.length > 0) {
            ctx += `\n\nSELLERS: ${data.sellers.map((s: any) => s.full_name + ' (' + s.seller_code + ')').join(', ')}`;
          }
          if (data.returns && Array.isArray(data.returns) && data.returns.length > 0) {
            ctx += `\n\nRETURNS: ${data.returns.length} returns.`;
          }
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
