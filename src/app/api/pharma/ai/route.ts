import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';
import { callZAIStream, transformZAIToText } from '@/lib/pharma/zai-stream';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER: 10s max; // 5 minutes for streaming

interface AIAgentRequest {
  agentType: 'invoice' | 'expiry' | 'stock' | 'audit' | 'oracle';
  data: any;
  query?: string;
  language?: 'english' | 'roman_urdu';
  action?: string; // Migration Wizard: 'map-columns', Conversion: 'guess-conversion-factor', Icon: 'guess-icon-category'
  headers?: string[]; // Migration Wizard: column headers to map
  medicineName?: string; // Conversion factor / Icon category: medicine name
  dosageForm?: string; // Conversion factor: dosage form
  category?: string; // Conversion factor / Icon category: category
  genericName?: string; // Icon category: generic name (optional hint)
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

    // ============================================================
    // CONVERSION FACTOR: AI Guess
    // ============================================================
    if (body.action === 'guess-conversion-factor' && body.medicineName) {
      const prompt = `You are a Pakistani pharmacy expert. Guess the conversion_factor for this medicine.
conversion_factor = how many individual units (tablets/capsules/ml) are in ONE standard pack/strip/box sold in Pakistani pharmacies.

Medicine: "${body.medicineName}"
Dosage Form: "${body.dosageForm || 'Unknown'}"
Category: "${body.category || 'Unknown'}"

Rules:
- Tablets/Capsules: usually 10, 14, 15, 20, 28, or 30 per strip
- Syrups/Suspensions: 1 (sold as full bottle)
- Injections: 1 (sold as single vial)
- Drops: 1 (sold as full bottle)
- Creams/Ointments: 1 (sold as full tube)

Return ONLY JSON: {"factor":number,"confidence":"high|medium|low","reason":"brief explanation"}`;

      try {
        const aiResponse = await callZAIWithTimeout(prompt, 10000);
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          return NextResponse.json({ factor: 1, confidence: 'low', reason: 'AI did not return valid JSON' });
        }
        const result = JSON.parse(jsonMatch[0]);
        return NextResponse.json({
          factor: result.factor || 1,
          confidence: result.confidence || 'medium',
          reason: result.reason || 'AI guess',
        });
      } catch (err: any) {
        return NextResponse.json({ factor: 1, confidence: 'low', reason: err.message }, { status: 500 });
      }
    }

    // ============================================================
    // ICON CATEGORY: AI Guess (Learn Once pattern — mirrors conversion-factor)
    // ============================================================
    if (body.action === 'guess-icon-category' && body.medicineName) {
      const prompt = `You are a Pakistani pharmacy expert. Guess the dosage form / icon category for this medicine.

Medicine: "${body.medicineName}"
Generic Name: "${body.genericName || 'Unknown'}"
Category: "${body.category || 'Unknown'}"

Categories (pick ONE):
- tablet — oral tablets, capsules, pills (Panadol, Augmentin, Brufen tablets)
- syrup — liquid syrups, suspensions, elixirs (Panadol Syrup, Klaricid Suspension)
- injection — injectable vials, ampoules, pre-filled syringes (Insulin, Ceftriaxone)
- cream — topical creams, ointments, gels (Polyfax, Betnovate)
- drops — eye/ear/nasal drops (Refresh Tears, Otosporin)
- inhaler — asthma inhalers (Ventolin, Seretide)
- default — cannot determine (unknown product)

Rules:
- If the name contains "Tab/Tablet/Cap/Capsule" → tablet
- If the name contains "Syrup/Susp/Suspension" → syrup
- If the name contains "Inj/Injection/Vial" → injection
- If the name contains "Cream/Oint/Gel" → cream
- If the name contains "Drop/Drops" → drops
- If the name contains "Inhaler" → inhaler
- For brand names without keywords: use your knowledge of Pakistani pharmacy products.
  Most oral medicines are tablets. If generic_name suggests injection (Insulin, Ceftriaxone), guess injection.
- If genuinely unsure, return "default" with confidence "low".

Return ONLY JSON: {"category":"tablet|syrup|injection|cream|drops|inhaler|default","confidence":"high|medium|low","reason":"brief explanation"}`;

      try {
        const aiResponse = await callZAIWithTimeout({
          messages: [
            { role: 'system', content: 'You are a Pakistani pharmacy expert. Return ONLY valid JSON, no markdown.' },
            { role: 'user', content: prompt },
          ],
        }, 10000);
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          return NextResponse.json({ category: 'default', confidence: 'low', reason: 'AI did not return valid JSON' });
        }
        const result = JSON.parse(jsonMatch[0]);
        const validCategories = ['tablet', 'syrup', 'injection', 'cream', 'drops', 'inhaler', 'default'];
        const category = validCategories.includes(result.category) ? result.category : 'default';
        return NextResponse.json({
          category,
          confidence: result.confidence || 'medium',
          reason: result.reason || 'AI guess',
        });
      } catch (err: any) {
        return NextResponse.json({ category: 'default', confidence: 'low', reason: err.message }, { status: 500 });
      }
    }

    // ============================================================
    // MIGRATION WIZARD: AI Column Mapping
    // ============================================================
    if (body.action === 'map-columns' && body.headers) {
      const headers = body.headers;
      const mapPrompt = `You are a pharmacy software migration expert. Map each column header to the correct field.

Our system fields:
- medicine_name: Product/medicine name
- price: Sale price (selling price, retail price)
- stock_quantity: Quantity in stock
- expiry_date: Expiry date
- batch_number: Batch/lot number
- manufacturer: Manufacturer/company
- brand: Brand name
- category: Product category
- ignore: Not relevant

Column headers:
${headers.map((h, i) => `${i + 1}. "${h}"`).join('\n')}

Return ONLY JSON: [{"source":"exact header","target":"field_name","confidence":"high|medium|low"}]`;

      try {
        const aiResponse = await callZAIWithTimeout(mapPrompt, 15000);
        const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
          return NextResponse.json({ error: 'AI did not return valid JSON' }, { status: 500 });
        }
        const mappings = JSON.parse(jsonMatch[0]);
        return NextResponse.json({ mappings });
      } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
      }
    }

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
1. A prioritized action plan for soonest-expiring items (MAX 3 items)
2. Quick recommendations for supplier returns or fast sales
3. Total potential loss (use pre-calculated 'potential_loss' — do NOT compute)

RESPONSE RULES:
- MAX 150 words. MAX 3-4 bullet points. Be ultra-concise.
- NEVER append a generic "Conclusion" or "Summary" paragraph. End naturally after the last point.
- All financial figures are PRE-CALCULATED in the data. Quote them exactly — NEVER compute your own.
- If only 0-2 items are expiring, say so plainly. Do not pad with filler.
- Roman Urdu, short sentences.${langInstruction}`;
        userPrompt = `Analyze this expiring inventory data (items expiring within 90 days). Quote the pre-calculated numbers exactly — never compute your own.\n\nInventory:\n${JSON.stringify(data.inventory || [], null, 2)}\n\nPre-calculated totals:\n${JSON.stringify(data.pre_calculated_totals || {}, null, 2)}`;
        break;

      case 'stock':
        systemPrompt = `You are PharmaOS Stock Advisor — a professional pharmacy supply chain consultant chatting with the pharmacy owner. The owner can ask follow-up questions and you answer each one specifically.

Your expertise:
1. Reorder recommendations (use pre-calculated 'reorder_quantity_needed')
2. Supplier coordination
3. Total estimated reorder cost (use pre-calculated 'total_estimated_reorder_cost')

RESPONSE RULES:
- Be CONVERSATIONAL and PROFESSIONAL — like a trusted business advisor on WhatsApp.
- Answer the SPECIFIC question asked. Do not dump a generic report unless asked.
- All financial figures are PRE-CALCULATED in the data. Quote them exactly — NEVER compute your own.
- Only ACTIVELY STOCKED medicines are in the data. Catalog items never stocked are NOT included — do not mention them.
- Keep each response focused and concise (2-6 lines). Use short bullet points only when listing items.
- NEVER say "Allah Hafiz", "goodbye", "khuda hafiz", or any farewell/closing phrase. Stay in the conversation — the owner will end it when ready.
- NEVER append a "Conclusion" or "Summary" paragraph. End naturally after answering.
- If the owner asks a follow-up, answer it directly using the context + business snapshot.
- If asked about something outside your scope (e.g. sales, expenses), politely redirect to the relevant hub.${langInstruction}`;
        userPrompt = `Business context — low-stock medicines (only ${data.total_actively_stocked || 'unknown'} medicines are actively stocked in this account). Quote the pre-calculated numbers exactly.\n\nMedicines:\n${JSON.stringify(data.medicines || [], null, 2)}\n\nPre-calculated total reorder cost: ${data.total_estimated_reorder_cost || 0}\n\nSuppliers:\n${JSON.stringify(data.suppliers || [], null, 2)}\n\nOwner's question: ${query || 'Sabse urgent reorders kaunse hain aur total cost kya hoga?'}`;
        break;

      case 'audit':
        systemPrompt = `You are a pharmacy auditor. Analyze the audit data and provide:
1. Summary of findings (MAX 3 key discrepancies) — use pre-calculated financial figures
2. Total financial impact (use pre-calculated 'total_financial_impact_expired', 'total_financial_impact_lost_stock', 'net_profit')
3. MAX 3 concrete recommendations

RESPONSE RULES:
- MAX 150 words. MAX 3-4 bullet points. Ultra-concise.
- NEVER append a generic "Conclusion" or "Summary" paragraph. End naturally after the last point.
- ALL financial figures are PRE-CALCULATED. Quote them exactly — NEVER compute, multiply, or estimate yourself.
- The catalog has ${data.audit?.summary?.total_medicines_in_catalog || 'many'} medicines total, but only ${data.audit?.summary?.actively_stocked_medicines || 'a few'} are actively stocked. The remaining ${data.audit?.summary?.untouched_catalog_items || 0} are reference items never stocked — these are NOT discrepancies.
- NEVER use alarm language ("theft", "diversion", "crisis", "disciplinary action") for medicines that were simply never stocked. Only use such language for genuine anomalies on actively-stocked medicines.
- If very few medicines are actively stocked, recognize this as an early-stage account — neutral tone, not a crisis.
- Roman Urdu, short sentences.${langInstruction}`;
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
- MAX 150 words. 2-4 short lines when possible. NEVER pad with filler.
- The BUSINESS SNAPSHOT below is REFERENCE ONLY. Quote a number ONLY when the user's question is actually about sales/stock/profit/expenses. For greetings, casual chat, or non-business questions, answer normally WITHOUT dumping business stats.
- If there's no data (e.g. no sales yet), say so naturally — don't say "data missing".
- Use numbers naturally — like "today 3 invoices totaling $4,500" rather than "Total: 3, Revenue: 4500".
- NEVER include a generic "Conclusion" or "Summary" boilerplate paragraph at the end. End naturally after answering the question.
- NEVER repeat the same content twice within one response. ONE coherent answer per question.
- NEVER compute financial figures yourself. All monetary values are pre-calculated — quote them exactly.
- Each response must be UNIQUE and specific to the question asked — never give the same response for different questions.`;
        } else {
          systemPrompt = `Tu PharmaOS Oracle hai — pharmacy owner ka AI business partner. Roman Urdu mein jawab de, bilkul natural aur simple, jaise WhatsApp pe dost se baat ho rahi ho.

Rules:
- HAMESHA Roman Urdu (English alphabets) mein jawab de — no formal English, no bullet points, no dashes, no markdown headers. Sirf plain text.
- MAX 150 words. 2-4 chhoti lines. Kabhi filler mat likho.
- Jo BUSINESS SNAPSHOT neeche diya gaya hai woh sirf REFERENCE hai. Numbers SIRF tab quote karo jab user ka sawal sales/stock/profit/expenses ke baare mein ho. Greetings, casual chat, ya non-business sawalon mein business stats dump mat karo.
- Agar data na ho to naturally bata "abhi tak koi sale nahi hui" ya "abhi stock add nahi hua" — formal "data missing" mat bol.
- Numbers natural tareeqe se — jaise "aaj 3 invoices hue total 4500 rupey ke" — na ke "Total: 3, Revenue: 4500".
- Koi bhi sawal — sales, stock, profit, suggestions — sab ka jawab de.
- KABHI bhi generic "Conclusion" ya "Summary" boilerplate paragraph end mein mat likho. Question ka jawab dekar ruk jao.
- Ek hi response mein same content dobara mat likho. Ek sawal = ek coherent jawab.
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
      // Fallback to non-streaming if stream init fails.
      // CRITICAL: Return PLAIN TEXT (not JSON) so the frontend stream reader
      // gets clean text instead of raw {"success":true,"result":"..."} JSON.
      // The streaming path returns text/plain, so the fallback must match.
      console.error('Stream init failed, falling back:', streamErr.message);
      const response = await callZAIWithTimeout({
        messages: [
          { role: 'assistant', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }, 90000);
      return new Response(response, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-cache',
        },
      });
    }
  } catch (error: any) {
    console.error('AI Agent Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'AI processing failed' },
      { status: 500 }
    );
  }
}
