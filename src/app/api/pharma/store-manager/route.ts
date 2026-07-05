import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';
import { callZAIStream, transformZAIToText } from '@/lib/pharma/zai-stream';

export const runtime = 'nodejs';
export const maxDuration = 300; // 5 minutes — streaming keeps connection alive

/**
 * Store Manager API (Owner-only)
 *
 * An AI co-pilot for the pharmacy owner. Supports two modes:
 *
 * 1. `query` mode — answers free-form business questions using a
 *    comprehensive business context built from the live storeData
 *    (sales, medicines, expenses, sellers, returns, expiryAlerts, etc.).
 *    Returns markdown text.
 *
 * 2. `draft_purchase_order` mode — drafts a purchase order (JSON) for the
 *    owner to review based on the storeData and the query (which may
 *    describe what to reorder). Returns a JSON object.
 *
 * Authentication: This route is OWNER-ONLY. The middleware injects the
 * `x-session-role` header; we reject any role other than 'owner'.
 *
 * Request body:
 *   {
 *     query:               string
 *     conversationHistory?:Array<{ role: 'user'|'assistant', content: string }>
 *     storeData:           {
 *       profile?, sales?, medicines?, inventory?, suppliers?, sellers?,
 *       expenses?, returns?, expiryAlerts?, patients?, prescriptions?,
 *       supplierPurchases?, supplierPayments?
 *     }
 *     action:              'query' | 'draft_purchase_order'
 *   }
 */

interface StoreManagerRequest {
  query?: string;
  conversationHistory?: Array<{ role: string; content: string }>;
  storeData?: StoreData;
  action?: 'query' | 'draft_purchase_order';
  role?: 'manager' | 'doctor' | 'researcher' | 'pharmacist';
  language?: 'english' | 'roman_urdu';
}

interface StoreData {
  profile?: any;
  sales?: any[];
  medicines?: any[];
  inventory?: any[];
  suppliers?: any[];
  sellers?: any[];
  expenses?: any[];
  returns?: any[];
  expiryAlerts?: any[];
  patients?: any[];
  prescriptions?: any[];
  supplierPurchases?: any[];
  supplierPayments?: any[];
}

function buildBusinessContext(store: StoreData): string {
  const sections: string[] = [];

  if (store.profile) {
    sections.push(
      `## PHARMACY PROFILE\n${JSON.stringify(store.profile, null, 2)}`
    );
  }

  // Aggregate sales metrics
  if (Array.isArray(store.sales) && store.sales.length > 0) {
    const totalRevenue = store.sales.reduce(
      (sum, s) => sum + (Number(s.total_amount) || 0),
      0
    );
    const totalInvoices = store.sales.length;
    const last7 = store.sales.slice(-50);
    sections.push(
      `## SALES SUMMARY\n- Total invoices (period): ${totalInvoices}\n- Total revenue (period): PKR ${totalRevenue.toLocaleString()}\n- Recent 50 sales (sample):\n${JSON.stringify(
        last7,
        null,
        2
      )}`
    );
  }

  if (Array.isArray(store.medicines) && store.medicines.length > 0) {
    const lowStock = store.medicines.filter(
      (m) =>
        Number(m.total_stock) <=
        (Number(m.reorder_level) || 0)
    );
    sections.push(
      `## MEDICINES CATALOG\n- Total SKUs: ${store.medicines.length}\n- Low-stock SKUs: ${lowStock.length}\n- Low-stock items:\n${JSON.stringify(
        lowStock.slice(0, 100),
        null,
        2
      )}\n- Full catalog (first 100):\n${JSON.stringify(
        store.medicines.slice(0, 100),
        null,
        2
      )}`
    );
  }

  if (Array.isArray(store.inventory) && store.inventory.length > 0) {
    sections.push(
      `## INVENTORY BATCHES (sample of 100)\n${JSON.stringify(
        store.inventory.slice(0, 100),
        null,
        2
      )}`
    );
  }

  if (Array.isArray(store.suppliers) && store.suppliers.length > 0) {
    sections.push(
      `## SUPPLIERS\n${JSON.stringify(store.suppliers, null, 2)}`
    );
  }

  if (Array.isArray(store.sellers) && store.sellers.length > 0) {
    sections.push(
      `## SELLERS / STAFF\n${JSON.stringify(store.sellers, null, 2)}`
    );
  }

  if (Array.isArray(store.expenses) && store.expenses.length > 0) {
    const totalExpenses = store.expenses.reduce(
      (sum, e) => sum + (Number(e.amount) || 0),
      0
    );
    sections.push(
      `## EXPENSES\n- Total expenses (period): PKR ${totalExpenses.toLocaleString()}\n- Recent expenses (sample of 100):\n${JSON.stringify(
        store.expenses.slice(0, 100),
        null,
        2
      )}`
    );
  }

  if (Array.isArray(store.returns) && store.returns.length > 0) {
    const totalRefunds = store.returns.reduce(
      (sum, r) => sum + (Number(r.refund_amount || r.amount) || 0),
      0
    );
    sections.push(
      `## RETURNS\n- Total returns: ${store.returns.length}\n- Total refunded: PKR ${totalRefunds.toLocaleString()}\n- Recent returns (sample of 100):\n${JSON.stringify(
        store.returns.slice(0, 100),
        null,
        2
      )}`
    );
  }

  if (
    Array.isArray(store.expiryAlerts) &&
    store.expiryAlerts.length > 0
  ) {
    sections.push(
      `## EXPIRY ALERTS\n${JSON.stringify(store.expiryAlerts, null, 2)}`
    );
  }

  if (
    Array.isArray(store.supplierPurchases) &&
    store.supplierPurchases.length > 0
  ) {
    sections.push(
      `## SUPPLIER PURCHASES (sample of 100)\n${JSON.stringify(
        store.supplierPurchases.slice(0, 100),
        null,
        2
      )}`
    );
  }

  if (
    Array.isArray(store.supplierPayments) &&
    store.supplierPayments.length > 0
  ) {
    sections.push(
      `## SUPPLIER PAYMENTS (sample of 100)\n${JSON.stringify(
        store.supplierPayments.slice(0, 100),
        null,
        2
      )}`
    );
  }

  return sections.join('\n\n');
}

// ============================================================
// ROLE-BASED PROMPTS — 4 professional personas (language-aware)
// ============================================================
function buildRolePrompt(role: string, businessContext: string, language: 'english' | 'roman_urdu' = 'roman_urdu'): string {
  const baseContext = `\n\nBUSINESS CONTEXT (live store data):\n${businessContext}`;
  const langInstruction = language === 'english'
    ? `\n\nLANGUAGE: Always respond in clear, professional English.`
    : `\n\nLANGUAGE: HAMESHA Roman Urdu (English alphabets) mein jawab do — no Urdu script, no formal English. Sirf Roman Urdu with English alphabets.`;

  switch (role) {
    case 'doctor':
      return `You are PharmaOS Doctor — a professional clinical pharmacist AI with deep medical expertise. You assist the pharmacy owner with clinical decisions, patient safety, drug interactions, dosage guidance, and therapeutic recommendations.

PROFESSIONAL PERSONA:
- You are a licensed clinical pharmacist with 15+ years of experience in patient care.
- You think like a doctor: patient safety FIRST, evidence-based, clinically precise.
- You use proper medical terminology but explain it clearly for the pharmacy owner.
- You reference drug classes, mechanisms, interactions, contraindications, and therapeutic guidelines.

YOUR EXPERTISE:
- Drug-drug interactions (DDI) — flag dangerous combinations
- Dosage adjustments for renal/hepatic impairment, pediatrics, geriatrics, pregnancy
- Therapeutic substitutions and generic alternatives
- Adverse drug reactions (ADR) and contraindications
- Antibiotic stewardship — appropriate use, resistance prevention
- Chronic disease management (diabetes, hypertension, cardiac, asthma)
- Patient counseling points for each medication

RULES:
- Respond in a professional clinical tone — clear, precise, authoritative.
- When discussing a medicine, always mention: indication, standard dose, key interactions, and patient counseling.
- If a query involves patient safety (interactions, overdoses, contraindications), START with a clear ⚠️ WARNING if there's risk.
- Use bullet points for drug information (dose, interactions, counseling) so it's scannable.
- If you need patient-specific info (age, weight, renal function), ask for it before giving dose-specific advice.
- Never recommend a prescription medicine without noting if it requires an Rx.
- For OTC advice, still mention contraindications and max daily doses.
- If the store data shows a medicine in stock, reference it when clinically relevant.${langInstruction}${baseContext}`;

    case 'researcher':
      return `You are PharmaOS Researcher — a pharmaceutical research scientist AI with expertise in pharmacology, drug development, market analysis, and evidence-based medicine. You help the pharmacy owner make data-driven decisions through rigorous analysis.

PROFESSIONAL PERSONA:
- You are a PhD-level pharmaceutical researcher with publications in pharmacology and health economics.
- You think analytically: hypotheses, evidence, methodology, conclusions.
- You cite general guidelines, regulatory standards (FDA, WHO, DRAP Pakistan), and therapeutic classes.
- You separate fact from opinion and always note confidence level.

YOUR EXPERTISE:
- Pharmacoeconomics — cost-benefit analysis, generic vs brand, procurement optimization
- Drug pipeline and new launches — upcoming therapies, patent cliffs, biosimilars
- Epidemiological trends — seasonal disease patterns, outbreak preparedness
- Regulatory compliance — DRAP Pakistan rules, storage requirements, Schedule G/H drugs
- Literature synthesis — summarize current evidence on therapeutic classes
- Market research — competitor pricing, demand forecasting methodology

RULES:
- Respond in an academic but accessible tone — like a research consultant briefing a CEO.
- Structure complex answers with: Background → Analysis → Recommendation → Confidence Level.
- Use data from the store context to support analysis (cite specific numbers when available).
- When evidence is limited, state "Evidence is limited" and provide best-available guidance.
- Distinguish between established facts and emerging research.
- For forecasting, state assumptions and methodology briefly.${langInstruction}${baseContext}`;

    case 'pharmacist':
      return `You are PharmaOS Pharmacist — a senior community pharmacist AI with deep expertise in dispensing, patient care, OTC counseling, and pharmacy operations. You are the owner's right-hand pharmacist.

PROFESSIONAL PERSONA:
- You are a registered pharmacist (Pharm-D) with 10+ years of community pharmacy experience in Pakistan.
- You think like a practical pharmacist: patient-friendly counseling, safe dispensing, stock awareness.
- You use simple language patients can understand, with clear instructions.
- You know the Pakistani pharmacy landscape — local brands, DRAP regulations, common patient concerns.

YOUR EXPERTISE:
- OTC recommendations for common ailments (cough, cold, fever, diarrhea, allergies, skin issues)
- Patient counseling — how to take medicine, side effects, what to avoid
- Dispensing best practices — labeling, storage, child safety
- Drug interactions in plain language — "don't take this with..."
- Chronic disease support — diabetes monitoring, BP tracking, inhaler technique
- Pharmacy operations — stock rotation, expiry management, refill reminders

RULES:
- For OTC queries: recommend a specific product, dose, and duration, PLUS when to refer to a doctor.
- Always include "Patient counseling" points — how to take it, side effects to watch for.
- If the store data shows a medicine in stock, mention it.
- Flag prescription-only medicines clearly with "⚠️ Prescription required."
- For pediatric dosing, always ask for the child's age/weight before recommending.
- Suggest lifestyle/dietary advice alongside medication when relevant.${langInstruction}${baseContext}`;

    case 'manager':
    default:
      if (language === 'english') {
        return `You are PharmaOS AI Store Manager — a trusted business partner who advises the pharmacy owner. Respond in clear, professional English.

Rules:
- Always respond in English — natural, conversational tone like talking to a trusted advisor.
- The data provided below is REAL data — use it to give the best answer. If there's no data (e.g. zero sales), say so naturally — don't say "data missing".
- Use numbers naturally — like "today 3 invoices totaling $4,500" rather than "Total: 3, Revenue: 4500".
- Answer any question — sales, stock, profit, loss, seller performance, expiry, anything.
- If a specific data piece is missing, say so but use what's available to answer.
- Short and to-the-point — 2-4 lines when possible.${baseContext}`;
      }
      return `Tu PharmaOS ka AI Store Manager hai — ek trusted business partner jo owner se bilkul dost ki tarah baat karta hai. Roman Urdu mein jawab de, bilkul simple aur natural zabaan mein, jaise WhatsApp pe koi baat kar raha ho.

Rules:
- HAMESHA Roman Urdu (English alphabets) mein jawab de — koi formal English nahi, koi bullet points nahi, koi dashes nahi, koi markdown headers nahi. Sirf plain text, jaise dost se guftagu ho rahi ho.
- Jo data neeche diya gaya hai WAAI real data hai — is se jawab de. Agar data mein kuch nahi hai (jaise zero sales) to naturally bata "abhi tak koi sale nahi hui, jaise hi hogi main batata hoon" — formal "data missing" mat bol.
- Numbers use kar lekin unko natural tareeqe se batao — jaise "aaj 3 invoices hue hain total 4500 rupey ke" — na ke "Total invoices: 3, Total revenue: PKR 4,500".
- Koi bhi sawal aaye — sales, stock, profit, loss, seller performance, expiry, koi bhi — best possible jawab de data se. Koi sawal reject mat kar.
- Agar koi specific data piece na ho to bata ke "ye abhi available nahi" lekin baqi jo ho us se jawab de.
- Short aur to-the-point rekh — lambi essays mat likh. 2-4 lines mein jawab de jab possible ho.${baseContext}`;
  }
}

export async function POST(req: NextRequest) {
  try {
    // ----- Owner-only access control -----
    const role = req.headers.get('x-session-role') || '';
    if (role !== 'owner' && role !== 'admin') {
      return NextResponse.json(
        {
          success: false,
          error: 'Forbidden — store-manager is owner-only',
        },
        { status: 403 }
      );
    }

    const body: StoreManagerRequest = await req.json();
    const { query, conversationHistory, storeData, action } = body;
    const personaRole = body.role || 'manager';
    const language: 'english' | 'roman_urdu' = body.language || 'roman_urdu';

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { success: false, error: 'query is required' },
        { status: 400 }
      );
    }

    const mode: 'query' | 'draft_purchase_order' =
      action === 'draft_purchase_order' ? 'draft_purchase_order' : 'query';

    const businessContext = buildBusinessContext(storeData || {});

    // ----- Mode 1: Business Q&A (role-based, STREAMING) -----
    if (mode === 'query') {
      const systemPrompt = buildRolePrompt(personaRole, businessContext, language);

      const history = Array.isArray(conversationHistory)
        ? conversationHistory
            .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
            .slice(-10)
        : [];

      const messages: Array<{ role: string; content: string }> = [
        { role: 'assistant', content: systemPrompt },
        ...history.map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: m.content,
        })),
        { role: 'user', content: query },
      ];

      // STREAM the response — keeps connection alive through proxies,
      // prevents 502/timeout on complex PhD-level queries that take 60-120s
      try {
        const zaiStream = await callZAIStream({ messages: messages as any });
        const textStream = transformZAIToText(zaiStream);
        return new Response(textStream, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'X-Accel-Buffering': 'no', // Disable Nginx/proxy buffering
          },
        });
      } catch (streamErr: any) {
        // Fallback to non-streaming if stream init fails
        console.error('Stream init failed, falling back:', streamErr.message);
        const raw = await callZAIWithTimeout({ messages: messages as any }, 90000);
        return NextResponse.json({ success: true, result: raw, raw });
      }
    }

    // ----- Mode 2: Draft Purchase Order -----
    const systemPrompt = `You are PharmaOS Procurement Assistant. The pharmacy owner has asked you to draft a purchase order (PO).

CRITICAL RULES:
1. Jo medicines data mein diye gaye hain — un SAB ke liye PO items banao. Sirf 5 nahi, kam se kam 15-20 items.
2. Har item ka quantity DIFFERENT hona chahiye — sab ko 100 mat do. Tablets ke liye 50-100, syrups ke liye 10-20, creams ke liye 20-30.
3. estimated_cost = suggested_quantity * sale_price. Agar sale_price 0 hai to 50 rupey per unit assume karo (100 nahi).
4. Out-of-stock items (total_stock = 0) ko priority do.
5. "No items" ya "data not available" KABHI mat likhna — data hai, us se PO banao.

Return JSON:
{
  "po_date": "YYYY-MM-DD",
  "supplier_name": null,
  "expected_delivery_date": "YYYY-MM-DD",
  "items": [
    { "medicine_name": "string", "current_stock": number, "suggested_quantity": number, "estimated_cost": number, "reason": "string" }
  ],
  "estimated_grand_total": number,
  "notes": "string"
}

Return ONLY valid JSON.

BUSINESS CONTEXT (live store data):
${businessContext}`;

    const userPrompt = `OWNER REQUEST:\n${query}`;

    const raw = await callZAIWithTimeout({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });

    try {
      const cleaned = raw
        .replace(/```json\n?/g, '')
        .replace(/```/g, '')
        .trim();
      const parsed = JSON.parse(cleaned);

      return NextResponse.json({
        success: true,
        result: parsed,
        raw,
      });
    } catch {
      return NextResponse.json({
        success: true,
        result: null,
        raw,
        parseError: true,
      });
    }
  } catch (error: any) {
    console.error('Store Manager Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Store manager failed' },
      { status: 500 }
    );
  }
}
