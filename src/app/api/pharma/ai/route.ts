import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';
import { callZAIStream, transformZAIToText } from '@/lib/pharma/zai-stream';

export const runtime = 'nodejs';
export const maxDuration = 300; // 5 minutes for streaming

interface AIAgentRequest {
  agentType: 'invoice' | 'expiry' | 'stock' | 'audit' | 'oracle';
  data: any;
  query?: string;
  language?: 'english' | 'roman_urdu';
}

// Language instruction appended to every system prompt
function getLanguageInstruction(lang: 'english' | 'roman_urdu' = 'roman_urdu'): string {
  if (lang === 'english') {
    return `\n\nLANGUAGE: Always respond in clear, professional English.`;
  }
  return `\n\nLANGUAGE: HAMESHA Roman Urdu (English alphabets) mein jawab do — jaise WhatsApp pe dost se baat ho rahi ho. No formal English, no Urdu script. Sirf Roman Urdu with English alphabets.`;
}

export async function POST(req: NextRequest) {
  try {
    const body: AIAgentRequest = await req.json();
    const { agentType, data, query } = body;
    const language: 'english' | 'roman_urdu' = body.language || 'roman_urdu';
    const langInstruction = getLanguageInstruction(language);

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
3. Risk assessment for each critical item (use the pre-calculated 'potential_loss' field — do NOT compute your own)
Format your response in clear markdown with sections and bullet points. Be specific and actionable.

CRITICAL: All financial figures (value, sale_value, potential_loss) are PRE-CALCULATED in the data. You MUST quote these exact numbers — NEVER compute or estimate financial figures yourself. If the data says potential_loss is 850, report "Rs.850" — do not multiply quantity × price yourself.${langInstruction}`;
        userPrompt = `Analyze this expiring inventory data (items expiring within 90 days). All financial figures are pre-calculated — quote them exactly:\n\n${JSON.stringify(data.inventory || [], null, 2)}\n\nPre-calculated totals (quote these exactly):\n${JSON.stringify(data.pre_calculated_totals || {}, null, 2)}`;
        break;

      case 'stock':
        systemPrompt = `You are a pharmacy supply chain consultant. Analyze low-stock medicines and recommend:
1. Optimal reorder quantities (use pre-calculated 'reorder_quantity_needed' — do NOT compute your own)
2. Which suppliers to contact
3. Priority ordering (urgent vs. routine)
4. Estimated cost for restocking (use pre-calculated 'estimated_reorder_cost' per item and 'total_estimated_reorder_cost' overall — do NOT compute your own)
Format your response in clear markdown with tables where appropriate. Be specific with numbers.

CRITICAL: All financial figures (estimated_reorder_cost, current_stock_value, total_estimated_reorder_cost) are PRE-CALCULATED in the data. You MUST quote these exact numbers — NEVER compute or estimate financial figures yourself.

IMPORTANT: Only medicines that the pharmacy has ACTIVELY STOCKED are included in this data. Medicines in the reference catalog that were never stocked are NOT included — do not mention them. If the pharmacy has only stocked a few medicines, recognize this as an early-stage account and phrase recommendations accordingly.${langInstruction}`;
        userPrompt = `Analyze these low-stock medicines (only ${data.total_actively_stocked || 'unknown'} medicines are actively stocked in this account). All financial figures are pre-calculated — quote them exactly:\n\n${JSON.stringify(data.medicines || [], null, 2)}\n\nPre-calculated total reorder cost: ${data.total_estimated_reorder_cost || 0}\n\nSuppliers available:\n${JSON.stringify(data.suppliers || [], null, 2)}`;
        break;

      case 'audit':
        systemPrompt = `You are a pharmacy auditor. Analyze the audit data and provide:
1. Summary of findings (discrepancies, losses, gains) — use pre-calculated financial figures
2. Root cause analysis for major discrepancies
3. Financial impact assessment (use pre-calculated 'financial_impact_if_expired', 'financial_impact_if_lost', 'total_financial_impact_expired', 'total_financial_impact_lost_stock', 'net_profit' — do NOT compute your own)
4. Recommendations to prevent future issues
Format in clear markdown with sections. Be thorough but concise.

CRITICAL: ALL financial figures are PRE-CALCULATED in the data. You MUST quote these exact numbers — NEVER compute, multiply, or estimate financial figures yourself. If a discrepancy item shows financial_impact_if_expired=850, report "Rs.850" — do not multiply quantity × price yourself.

CRITICAL RULES:
- The pharmacy catalog has ${data.audit?.summary?.total_medicines_in_catalog || 'many'} medicines total, but only ${data.audit?.summary?.actively_stocked_medicines || 'a few'} are actively stocked. The remaining ${data.audit?.summary?.untouched_catalog_items || 0} are reference catalog items that were never stocked — these are NOT discrepancies and should NOT be alarming.
- NEVER use alarm language like "theft," "diversion," "disciplinary action," "customer trust issues," or "crisis" for medicines that were simply never stocked. These terms should ONLY be used when there is genuine evidence of a real anomaly on actively-stocked medicines.
- If the account has very few actively stocked medicines (e.g., under 20), recognize this as an early-stage/lightly-populated account and phrase output as neutral context, not a business crisis.
- Stock-related issues (out-of-stock, low-stock) should ONLY be reported for actively stocked medicines — never for untouched catalog items.${langInstruction}`;
        // Truncate audit data to prevent 502/timeout — send SUMMARY + top discrepancies only
        {
          const audit = data.audit || {};
          const summary = audit.summary || {};
          const discrepancies = (audit.discrepancies || []).slice(0, 30); // Top 30 discrepancies only
          const recentSales = (audit.recent_sales || []).slice(0, 5); // Last 5 sales
          const truncatedAudit = { summary, discrepancies, recent_sales: recentSales };
          userPrompt = `Analyze this pharmacy audit data (showing top ${discrepancies.length} discrepancies of ${summary.actively_stocked_medicines || 0} actively stocked medicines, out of ${summary.total_medicines_in_catalog || 0} total catalog items):\n\n${JSON.stringify(truncatedAudit, null, 2)}`;
        }
        break;

      case 'oracle':
        if (language === 'english') {
          systemPrompt = `You are PharmaOS Oracle — the pharmacy owner's AI business partner. Respond in clear, professional English.

Rules:
- Always respond in English — natural, conversational tone like talking to a trusted advisor.
- Use the data provided below to give the best answer. If there's no data (e.g. no sales yet), say so naturally — don't say "data missing".
- Use numbers naturally — like "today 3 invoices totaling $4,500" rather than "Total: 3, Revenue: 4500".
- Short and to-the-point — 2-4 lines when possible.
- Answer any question — sales, stock, profit, suggestions, anything.
- NEVER include a generic "Conclusion" or "Summary" boilerplate paragraph at the end. End naturally after answering the question.
- NEVER compute financial figures yourself. All monetary values are pre-calculated — quote them exactly.
- Each response must be UNIQUE and specific to the question asked — never give the same response for different questions.`;
        } else {
          systemPrompt = `Tu PharmaOS Oracle hai — pharmacy owner ka AI business partner. Roman Urdu mein jawab de, bilkul natural aur simple, jaise WhatsApp pe dost se baat ho rahi ho.

Rules:
- HAMESHA Roman Urdu (English alphabets) mein jawab de — no formal English, no bullet points, no dashes, no markdown headers. Sirf plain text.
- Jo data neeche diya gaya hai woh real data hai — us se best jawab de. Agar data na ho to naturally bata "abhi tak koi sale nahi hui" ya "abhi stock add nahi hua" — formal "data missing" mat bol.
- Numbers use kar lekin natural tareeqe se — jaise "aaj 3 invoices hue total 4500 rupey ke" — na ke "Total: 3, Revenue: 4500".
- Short aur to-the-point — 2-4 lines mein jawab de jab possible ho.
- Koi bhi sawal — sales, stock, profit, suggestions — sab ka jawab de.
- KABHI bhi generic "Conclusion" ya "Summary" boilerplate paragraph end mein mat likho. Question ka jawab dekar ruk jao.
- Financial figures khud compute mat karo — saare monetary values pre-calculated hain, exact quote karo.
- Har response UNIQUE hona chahiye — alag sawal ka alag jawab, kabhi same response mat do.`;
        }
        {
          // Build CONCISE text context from REAL account data
          let ctx = '\n\n=== BUSINESS SNAPSHOT ===';

          // Sales summary (pre-calculated)
          if (data.salesCount > 0) {
            ctx += `\n- Sales: ${data.salesCount} invoices, total revenue PKR ${data.totalRevenue || 0}, net profit PKR ${data.netProfit || 0}`;
            if (data.recentSales && data.recentSales.length > 0) {
              ctx += `\n- Recent ${data.recentSales.length} sales: ${data.recentSales.map((s: any) => `${s.invoice || '?'} (${s.total || 0} rs, ${s.items || 0} items)`).join('; ')}`;
            }
            if (data.topMedicines && data.topMedicines.length > 0) {
              ctx += `\n- Top selling: ${data.topMedicines.join(', ')}`;
            }
          } else {
            ctx += '\n- Sales: Abhi tak koi sale nahi hui.';
          }

          // Stock summary — uses shared getInventorySummary() data (actively stocked only)
          ctx += `\n- Medicines: ${data.medicinesCount || 0} in catalog, ${data.activelyStockedCount || 0} actively stocked, ${data.inStockCount || 0} in stock, ${data.lowStockCount || 0} low/out of stock`;
          ctx += `\n- Stock value: PKR ${data.totalStockValueAtCost || 0} at cost, PKR ${data.totalStockValueAtSale || 0} at sale price`;
          ctx += `\n- Expiring soon (90 days): ${data.expiringSoonCount || 0}`;
          if (data.stockedMedicineNames && data.stockedMedicineNames.length > 0) {
            ctx += `\n- Actively stocked medicines: ${data.stockedMedicineNames.join(', ')}`;
          }

          // Expenses summary (pre-calculated)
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

          // Add topic-specific instruction if provided (shapes AI response focus)
          if (data.topicInstruction) {
            systemPrompt += data.topicInstruction;
          }
        }
        // CRITICAL: Include topic instruction in USER PROMPT too (not just system prompt)
        // This ensures the AI differentiates between different quick-prompt questions
        userPrompt = (query || data.query || 'Mere store ki haalat kaisi hai?') + (data.topicInstruction || '');
        break;

      default:
        return NextResponse.json({ error: 'Invalid agent type' }, { status: 400 });
    }

    // For invoice parser — needs JSON response (non-streaming)
    if (agentType === 'invoice') {
      const response = await callZAIWithTimeout({
        messages: [
          { role: 'assistant', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      });
      try {
        const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);
        return NextResponse.json({ success: true, result: parsed, raw: response });
      } catch {
        return NextResponse.json({ success: true, result: [], raw: response, parseError: true });
      }
    }

    // For text-response agents (oracle, expiry, stock, audit) — STREAM the response
    // Streaming keeps the connection alive through proxies, preventing 502/timeout
    // on complex PhD-level queries that take 60-120+ seconds.
    try {
      const zaiStream = await callZAIStream({
        messages: [
          { role: 'assistant', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      });
      const textStream = transformZAIToText(zaiStream);
      return new Response(textStream, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'X-Accel-Buffering': 'no',
        },
      });
    } catch (streamErr: any) {
      // Fallback to non-streaming if stream init fails
      console.error('Stream init failed, falling back:', streamErr.message);
      const response = await callZAIWithTimeout({
        messages: [
          { role: 'assistant', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }, 90000);
      return NextResponse.json({ success: true, result: response });
    }
  } catch (error: any) {
    console.error('AI Agent Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'AI processing failed' },
      { status: 500 }
    );
  }
}
