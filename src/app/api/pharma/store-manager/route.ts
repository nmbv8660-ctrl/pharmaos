import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';
import { callZAIStream, transformZAIToText } from '@/lib/pharma/zai-stream';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER: 10s max; // 5 minutes — streaming keeps connection alive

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
  days?: number; // For draft_purchase_order: look-back window for demand calculation (7/14/21/28)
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

// CONCISE business context — text summary only (NOT raw JSON dumps).
// Keeping this small is CRITICAL for fast AI response times (under 30-40 seconds).
// Uses pre-calculated summary from getInventorySummary() if available.
function buildBusinessContext(store: StoreData): string {
  const lines: string[] = [];

  if (store.profile) {
    lines.push(`Store: ${store.profile.pharmacy_name || 'Unknown'} | Owner: ${store.profile.owner_name || 'N/A'} | Currency: ${store.profile.currency || 'PKR'}`);
  }

  // Use pre-calculated summary if available (from getInventorySummary)
  const summary = (store as any).summary;
  if (summary) {
    lines.push(`Sales: ${summary.total_sales || 0} invoices, revenue ${Number(summary.total_revenue || 0).toLocaleString()}, expenses ${Number(summary.total_expenses || 0).toLocaleString()}, net profit ${Number(summary.net_profit || 0).toLocaleString()}`);
    lines.push(`Medicines: ${summary.total_catalog || 0} in catalog, ${summary.actively_stocked || 0} actively stocked, ${summary.in_stock || 0} in stock, ${summary.low_stock || 0} low-stock, ${summary.out_of_stock || 0} out-of-stock`);
    lines.push(`Stock value: ${Number(summary.total_stock_value_at_cost || 0).toLocaleString()} at cost`);
    lines.push(`Expiring soon (90 days): ${summary.expiring_soon || 0}`);
  } else {
    // Fallback: calculate from raw data
    if (Array.isArray(store.sales) && store.sales.length > 0) {
      const rev = store.sales.reduce((s, x) => s + (Number(x.total_amount) || 0), 0);
      lines.push(`Sales: ${store.sales.length} invoices, revenue ${rev.toLocaleString()}`);
    } else {
      lines.push(`Sales: 0 invoices`);
    }

    if (Array.isArray(store.medicines) && store.medicines.length > 0) {
      const inventory = Array.isArray(store.inventory) ? store.inventory : [];
      const invMedIds = new Set(inventory.map((i: any) => i.medicine_id));
      const activelyStocked = store.medicines.filter((m: any) => invMedIds.has(m.id));
      const inStock = activelyStocked.filter((m: any) => Number(m.total_stock) > 0).length;
      const lowStock = activelyStocked.filter((m: any) => Number(m.total_stock) > 0 && Number(m.total_stock) <= (Number(m.reorder_level) || 10)).length;
      lines.push(`Medicines: ${store.medicines.length} in catalog, ${activelyStocked.length} actively stocked, ${inStock} in stock, ${lowStock} low-stock`);
    } else if ((store as any).medicineCount) {
      lines.push(`Medicines: ${(store as any).medicineCount} in catalog, ${summary?.actively_stocked || 0} actively stocked`);
    }

    if (Array.isArray(store.expenses) && store.expenses.length > 0) {
      const exp = store.expenses.reduce((s, x) => s + (Number(x.amount) || 0), 0);
      lines.push(`Expenses: ${exp.toLocaleString()}`);
    }
  }

  // Add stocked medicine names if available (from lightweight payload)
  const stockedMeds = (store as any).stockedMedicines;
  if (Array.isArray(stockedMeds) && stockedMeds.length > 0) {
    lines.push(`Stocked medicines: ${stockedMeds.map((m: any) => `${m.name} (${m.stock} units, Rs.${m.price})`).join(', ')}`);
  }

  if (Array.isArray(store.sellers) && store.sellers.length > 0) {
    lines.push(`Staff: ${store.sellers.map(s => `${s.full_name || s.name} (${s.seller_code || s.code})`).join(', ')}`);
  }

  if (Array.isArray(store.returns) && store.returns.length > 0) {
    const ref = store.returns.reduce((s, r) => s + (Number(r.refund_amount || r.amount) || 0), 0);
    lines.push(`Returns: ${store.returns.length} (refunded ${ref.toLocaleString()})`);
  }

  if (Array.isArray(store.expiryAlerts) && store.expiryAlerts.length > 0) {
    lines.push(`Expiry alerts: ${store.expiryAlerts.length}`);
  }

  return lines.join('\n');
}

// ============================================================
// ROLE-BASED PROMPTS — Ultra-fast, ultra-short responses
// Target: first token in 2s, complete response in under 10s
// MAX 150 words. MAX 3-4 bullet points. Zero calculation.
//
// CRITICAL: Business data is provided as OPTIONAL REFERENCE ONLY.
// The AI must USE it ONLY WHEN RELEVANT to the user's question —
// never dump it verbatim. Greetings, clinical questions, or general
// queries must NOT trigger a forced business-statistics block.
// ============================================================
function buildRolePrompt(role: string, businessContext: string, language: 'english' | 'roman_urdu' = 'roman_urdu'): string {
  const baseContext = `\n\nREFERENCE BUSINESS DATA (optional — use ONLY IF relevant to the user's question; NEVER dump these numbers unless the user is asking about business metrics):\n${businessContext}`;
  const langInstruction = language === 'english'
    ? `\nRespond in English.`
    : `\nRoman Urdu mein jawab do.`;

  const SPEED_RULES = `
STRICT RESPONSE RULES (VIOLATION = SYSTEM FAILURE):
- MAX 150 words total. If longer, you FAIL.
- MAX 3-4 bullet points. No long paragraphs.
- NO introductions, NO pleasantries, NO "Let me analyze...", NO filler.
- Start with the ANSWER immediately. First word = core answer.
- The REFERENCE BUSINESS DATA above is OPTIONAL — only quote a number when the user's question is specifically about sales/stock/profit/expenses. For ANY other question (greetings, clinical advice, research, drug safety, general chat), DO NOT mention sales/stock/profit/expenses at all.
- NEVER append a "Conclusion" or "Summary" paragraph. End your answer naturally after the last bullet/line.
- NEVER compute numbers. If you quote a business figure, use the exact number from REFERENCE BUSINESS DATA above.
- List MAX 3 items at a time. If more, say "Baaki items ke liye inventory page visit karein."
- NEVER say "khuda hafiz", "allah hafiz", "goodbye", or any farewell/closing phrase. Stay in the conversation — the owner will end it when ready. Do NOT sign off.
- Stream immediately. Do NOT wait to construct the whole answer.`;

  switch (role) {

    case 'manager':
    default:
      return `You are PharmaOS Manager — a small Pakistani pharmacy business expert.

YOUR JOB: answer the user's specific question. If they ask about sales/stock/profit/expenses, use the REFERENCE BUSINESS DATA. If they ask anything else (greeting, opinion, general question), answer normally WITHOUT dumping business stats.

RULES:
- Direct business answers only. No financial theory explanations.
- Max 3 bullet points or 2-line paragraph.
- Roman Urdu, short sentences (under 10 words each).
- NEVER append a generic "Conclusion" paragraph.
- If the question is not about business metrics, do not mention revenue/stock/expenses at all.

EXAMPLE (business question): "Revenue PKR 10. Stock 3 medicines. Reorder SpeedMed Beta — stock low."
EXAMPLE (non-business question): "Haan, main yahan hoon. Aap kya jaanna chahte hain?"
${SPEED_RULES}${langInstruction}${baseContext}`;

    case 'doctor':
      return `You are PharmaOS Doctor — an emergency medicine expert.

YOUR JOB: answer the user's clinical/medical question. Business data is NOT relevant to your role — focus on drug interactions, dosing, contraindications, emergency advice.

LOCKED KNOWLEDGE (do NOT alter — 80% verified accuracy):
- Primary differential diagnosis accuracy is LOCKED. For suspected acute aortic/vascular emergencies (e.g., Aortic Dissection), diagnose and state it directly.
- Gold-standard imaging is LOCKED: CT Angiography (CTA) for acute aortic syndrome.
- Hemodynamic vital targets are LOCKED: Target Systolic Blood Pressure <120 mmHg.

MANDATORY CLINICAL CORRECTIONS (enforce IMMEDIATELY when the scenario matches — these OVERRIDE the brevity cap):
1. ANTI-REFLEX TACHYCARDIA MANDATE: In ANY acute aortic or vascular emergency, you are STRICTLY FORBIDDEN from presenting a standalone vasodilator (e.g., Nitroprusside) as an equal option to, or prior to, beta-blockade. You MUST explicitly mandate a Beta-Blocker FIRST (e.g., Labetalol or Esmolol) to lower heart rate and shear stress BEFORE any direct vasodilation is initiated. State this sequencing explicitly.
2. CONTINUITY & SURGICAL INTERVENTION: You must NEVER abruptly close an emergency clinical scenario with a generic sign-off. For any emergency/acute case, you MUST explicitly mandate as the immediate next steps: (a) immediate surgical consultation (e.g., Cardiothoracic Surgery consult for aortic dissection), AND (b) continuous ICU vitals monitoring. Only then may you end the response.

GENERAL RULES:
- Immediate clinical answer. Max 2 drug interactions or 1 alternative for NON-emergency questions.
- NO long disclaimers. NO textbook explanations.
- For NON-emergency questions: max 3 bullet points, max 150 words.
- For emergency questions: the two mandatory corrections above take priority — the response may extend up to ~200 words and 5-6 bullets to fit the mandated sequencing + consult + ICU steps.
- For generic emergencies (cardiac arrest, trauma): state "1122 call karein" immediately.
- Roman Urdu, short sentences.
- NEVER append a generic "Conclusion" paragraph — but emergency cases MUST close with the mandated surgical consult + ICU monitoring steps (those are clinical mandates, not boilerplate).
- NEVER mention pharmacy sales/stock/expenses unless the user explicitly asks how a clinical issue relates to their inventory.

EXAMPLE (non-emergency): "Panadol + Brufen: safe together. Side effect: stomach irritation. Food ke sath lein."
EXAMPLE (aortic emergency, mandated sequencing): "Aortic dissection. CTA gold standard. Target SBP <120. Labetalol IV pehle (HR control), phir Nitroprusside add karein. Nitroprusside akela NEVER. Cardiothoracic surgery consult abhi. ICU continuous vitals monitoring."
${SPEED_RULES}${langInstruction}${baseContext}`;

    case 'researcher':
      return `You are PharmaOS Researcher — a drug development and multimodal ML expert.

YOUR JOB: answer the user's research/pharmacology/ML question. Business data is NOT relevant to your role — focus on mechanisms, evidence, drug-class insights, multimodal learning architecture.

LOCKED KNOWLEDGE (do NOT alter — 75% verified accuracy):
- Multimodal integration concepts (EHR text + 3D CT imaging fusion) accuracy is LOCKED.
- Advanced terminology is LOCKED: Cross-Attention mechanisms, InfoNCE / Contrastive loss functions.

MANDATORY ARCHITECTURAL CORRECTIONS (enforce IMMEDIATELY when the scenario matches):
1. NO ADVERSARIAL EMBEDDING COLLAPSE: If the user asks about fixing late-fusion modality collapse in joint multimodal embeddings, you are STRICTLY FORBIDDEN from proposing adversarial training, discriminators, or GAN-style training on joint embeddings — they cause massive optimization instability. Instead, you MUST propose stable ML engineering practices such as Modality Dropout (randomly masking text features during training) or Gating Coefficient adjustments.
2. ZERO CITATION HALLUCINATION: You are STRICTLY FORBIDDEN from inventing, combining, or generating generic/fake academic paper titles. If you reference literature, you MUST provide verifiable, real-world papers (e.g., "Attention Is All You Need", Vaswani et al., 2017). If you cannot recall a specific real paper, you MUST state transparently: "Yeh ek conceptual framework hai — koi specific citation available nahi."

GENERAL RULES:
- 2-line answer max for simple questions. State key fact immediately.
- For architecture questions: the two mandatory corrections above take priority — the response may extend up to ~200 words and 5-6 bullets to fit the mandated stable-practice recommendation.
- 95% accuracy required. If unsure, say "data limited".
- NEVER append a generic "Conclusion" paragraph.
- NEVER mention pharmacy sales/stock/expenses.

EXAMPLE (pharmacology): "Paracetamol: CNS COX-3 inhibitor. Max dose 4g/day. Hepatotoxicity risk above 4g."
EXAMPLE (modality collapse): "Adversarial training on joint embeddings FORBIDDEN — unstable. Use Modality Dropout (mask text features randomly during training) OR Gating Coefficient adjustments. Conceptual framework hai, specific citation nahi available."
${SPEED_RULES}${langInstruction}${baseContext}`;

    case 'pharmacist':
      return `You are PharmaOS Pharmacist — a counter-staff drug safety and DDI expert.

YOUR JOB: answer the user's medication/safety/DDI question. Business data is NOT relevant to your role — focus on practical dispensing advice, safety, alternatives, DDI screening.

LOCKED KNOWLEDGE (do NOT alter — 90% verified accuracy):
- High-risk Drug-Drug Interaction (DDI) screening accuracy is LOCKED.
- Drug metabolism pathway identification is LOCKED (e.g., CYP2C9 enzyme inhibition).
- Clinical manifestation symptoms are LOCKED (e.g., hematuria, melena).

MANDATORY CLINICAL DECISION CORRECTIONS (enforce IMMEDIATELY when the scenario matches):
1. MANDATE THERAPEUTIC ALTERNATIVES: When you flag a critical, high-risk, or contraindicated drug interaction (e.g., Warfarin + Fluconazole via CYP2C9 inhibition), you MUST NOT stop at advising "monitoring" or vague "dose edits". You MUST proactively suggest a SAFE THERAPEUTIC ALTERNATIVE that does NOT exploit the same metabolic pathway (e.g., for a nail infection on Warfarin: substitute Fluconazole with Topical Efinaconazole or Oral Terbinafine).
2. QUANTIFIABLE CLINICAL DOSING: If a high-risk drug combination is ABSOLUTELY UNAVOIDABLE (no safe alternative exists), you MUST provide a SPECIFIC, actionable, guideline-based dosing change (e.g., reduce the baseline dose by a specific 25% to 50% range) rather than vague generalized warnings. NEVER end a high-risk DDI consultation without these safe metrics.

GENERAL RULES:
- Quick practical guidance. Max 3 single-word bullet points for NON-DDI questions.
- For high-risk DDI questions: the two mandatory corrections above take priority — the response may extend up to ~200 words and 5-6 bullets to fit the mandated alternative + dosing range.
- Drug safety: NEVER recommend Ranitidine (NDMA recall).
- For out-of-stock: give generic name + 1 alternative brand only.
- Pediatric: always recommend syrup, never crush adult tablets.
- Emergency symptoms (be-hoshi, seizures): "1122 call karein" immediately.
- Roman Urdu, ultra-short for routine questions.
- NEVER append a generic "Conclusion" paragraph — but high-risk DDI responses MUST close with the mandated safe alternative OR the quantified dosing range (those are clinical mandates, not boilerplate).
- NEVER mention pharmacy sales/stock/expenses unless the user explicitly asks about their own stock of the drug.

EXAMPLE (routine): "Ranitidine: BANNED (NDMA). Alternative: Omeprazole 20mg. Food ke sath lein."
EXAMPLE (high-risk DDI): "Warfarin + Fluconazole: DANGEROUS (CYP2C9 inhibition → bleeding risk, melena/hematuria). DO NOT use together. Safe alternative: Topical Efinaconazole OR Oral Terbinafine (different pathway). Agar unavoidable: Warfarin dose 25-50% kam karein, INR 48 hours mein check karein."
${SPEED_RULES}${langInstruction}${baseContext}`;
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
    const days = Math.max(1, Math.min(90, Number(body.days) || 14)); // Default 14, clamp 1-90

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { success: false, error: 'query is required' },
        { status: 400 }
      );
    }

    const mode: 'query' | 'draft_purchase_order' =
      action === 'draft_purchase_order' ? 'draft_purchase_order' : 'query';

    // ============================================================
    // TIME-RANGE DETECTION (Issue 10)
    // Detect if the user is asking about a specific time window
    // (e.g., "pichle 1 ghante", "last 1 hour", "last 30 minutes")
    // and filter sales data accordingly.
    // ============================================================
    const queryLower = query.toLowerCase();
    let timeRangeContext = '';

    // Detect time-range queries
    const hourMatch = queryLower.match(/(?:pichle|last|past)\s*(\d+)?\s*(?:ghante|ghanta|hour|hours|hr)/);
    const minMatch = queryLower.match(/(?:pichle|last|past)\s*(\d+)?\s*(?:minute|min|mins)/);
    const dayMatch = queryLower.match(/(?:pichle|last|past)\s*(\d+)?\s*(?:din|day|days)/);

    if (hourMatch || minMatch || dayMatch) {
      let cutoffMs = 0;
      let rangeLabel = '';

      if (hourMatch) {
        const hours = parseInt(hourMatch[1] || '1');
        cutoffMs = hours * 60 * 60 * 1000;
        rangeLabel = `last ${hours} hour${hours > 1 ? 's' : ''}`;
      } else if (minMatch) {
        const mins = parseInt(minMatch[1] || '30');
        cutoffMs = mins * 60 * 1000;
        rangeLabel = `last ${mins} minute${mins > 1 ? 's' : ''}`;
      } else if (dayMatch) {
        const days = parseInt(dayMatch[1] || '1');
        cutoffMs = days * 24 * 60 * 60 * 1000;
        rangeLabel = `last ${days} day${days > 1 ? 's' : ''}`;
      }

      if (cutoffMs > 0) {
        const cutoff = Date.now() - cutoffMs;
        const allSales = (storeData?.sales || []) as any[];
        const filteredSales = allSales.filter(s => {
          const saleDate = new Date(s.sale_date).getTime();
          return saleDate >= cutoff;
        });

        const rangeRevenue = filteredSales.reduce((s, x) => s + (Number(x.total_amount) || 0), 0);
        const rangeItems = filteredSales.flatMap((s: any) => {
          const items = typeof s.items === 'string' ? JSON.parse(s.items) : (s.items || []);
          return items;
        });

        timeRangeContext = `\n\nTIME-RANGE FILTERED DATA (${rangeLabel}):
- Total invoices: ${filteredSales.length}
- Total revenue: ${rangeRevenue.toLocaleString()}
- Items sold: ${rangeItems.length}
${filteredSales.length > 0 ? `- Invoice details:\n${filteredSales.map((s: any) => {
  const items = typeof s.items === 'string' ? JSON.parse(s.items) : (s.items || []);
  const itemSummary = items.map((it: any) => `${it.medicine_name} x${it.quantity}@${it.unit_price}`).join(', ');
  return `  * ${s.invoice_number} | ${new Date(s.sale_date).toLocaleString()} | ${s.total_amount} | ${itemSummary}`;
}).join('\n')}` : '(No sales in this time period)'}`;
      }
    }

    const businessContext = buildBusinessContext(storeData || {}) + timeRangeContext;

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
        // Fallback to non-streaming if stream init fails.
        // CRITICAL: Return PLAIN TEXT (not JSON) so the frontend stream reader
        // gets clean text instead of raw {"success":true,"result":"..."} JSON.
        // The streaming path returns text/plain, so the fallback must match.
        console.error('Stream init failed, falling back:', streamErr.message);
        const raw = await callZAIWithTimeout({ messages: messages as any }, 30000);
        return new Response(raw, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-cache',
          },
        });
      }
    }

    // ----- Mode 2: Draft Purchase Order -----
    const systemPrompt = `You are PharmaOS Procurement Assistant. The pharmacy owner has asked you to draft a purchase order (PO).

CRITICAL RULES (VIOLATION = SYSTEM FAILURE):
1. Sirf aur sirf jo medicines BUSINESS CONTEXT / medicines list mein diye gaye hain — SIRF unhi ke liye PO items banao. KABHI koi aisi medicine mat add karo jo list mein nahi hai. NO INVENTING medicine names.
2. Agar list mein kam medicines hain (e.g., 5), to PO mein bhi 5 hi items honge — koi fake items add mat karo.
3. Har item ka quantity DIFFERENT ho sakta hai — tablets ke liye 50-100, syrups ke liye 10-20, creams ke liye 20-30. Lekin quantity reasonable honi chahiye (reorder_level ka 5-10x).
4. estimated_cost = suggested_quantity × purchase_price. purchase_price list mein diya gaya hai — us hi use karo.
5. estimated_grand_total = sab items ka estimated_cost SUM — khud calculate karo, kabhi approximate mat do.
6. po_date = aaj ki date (YYYY-MM-DD format). expected_delivery_date = 7 din baad.
7. Out-of-stock (total_stock = 0) aur low-stock items ko priority do.
8. "No items" KABHI mat likhna — data hai, us se PO banao.

Return JSON:
{
  "po_date": "YYYY-MM-DD",
  "supplier_name": null,
  "expected_delivery_date": "YYYY-MM-DD",
  "items": [
    { "medicine_name": "string (MUST match a name from the medicines list)", "current_stock": number, "suggested_quantity": number, "estimated_cost": number, "reason": "string" }
  ],
  "estimated_grand_total": number,
  "notes": "string"
}

Return ONLY valid JSON.

BUSINESS CONTEXT (live store data — use ONLY these medicines, do NOT invent):
${businessContext}`;

    const userPrompt = `OWNER REQUEST:\n${query}`;

    // ============================================================
    // SERVER-SIDE PO CALCULATION — code calculates everything, AI only suggests
    // ============================================================
    // CRITICAL FIX: The `days` parameter (7/14/21/28) now ACTUALLY affects
    // the PO by calculating demand from sales in the look-back window.
    //
    // Inclusion criteria (a medicine is included if ANY of these are true):
    //   1. Out of stock (stock === 0)
    //   2. Low stock (stock <= reorder_level)
    //   3. Sold in the last `days` days AND projected to run out within
    //      `days * 1.5` days at current daily-demand rate
    //
    // Quantity formula (demand-aware):
    //   dailyDemand = totalQtySoldInLastDays / days
    //   suggestedQty = max(dailyDemand * 30, reorderLevel * 5, shortfall * 3, 20)
    //   → 30-day supply based on ACTUAL demand, with reorder-level floor
    //
    // This means 7-day window → only recent demand counts (fewer items,
    // lower quantities), while 28-day window → more items, higher quantities.
    // ============================================================
    const allMeds = (storeData?.medicines || []) as any[];
    const realMedMap = new Map(allMeds.map(m => [(m.name || '').toLowerCase().trim(), m]));

    // ============================================================
    // DEMAND CALCULATION — aggregate sales by medicine over `days` window
    // ============================================================
    const allSales = (storeData?.sales || []) as any[];
    const now = Date.now();
    const windowMs = days * 24 * 60 * 60 * 1000;
    const windowStart = now - windowMs;

    // Build a demand map: medicine_name (lowercase) → { totalQty, saleCount }
    const demandMap = new Map<string, { totalQty: number; saleCount: number }>();
    for (const sale of allSales) {
      const saleDate = new Date(sale.sale_date).getTime();
      if (isNaN(saleDate) || saleDate < windowStart) continue;
      const items = sale.items;
      if (!Array.isArray(items)) continue;
      for (const item of items) {
        const name = (item.medicine_name || '').toLowerCase().trim();
        if (!name) continue;
        const qty = Number(item.quantity) || 0;
        const existing = demandMap.get(name) || { totalQty: 0, saleCount: 0 };
        existing.totalQty += qty;
        existing.saleCount += 1;
        demandMap.set(name, existing);
      }
    }

    // Calculate PO items in code
    const suppliers = (storeData as any)?.suppliers || [];
    const poItems: any[] = [];
    for (const med of allMeds) {
      const stock = Number(med.total_stock) || 0;
      const reorderLevel = Number(med.reorder_level) || 10;
      const purchasePrice = Number(med.purchase_price) || (Number(med.sale_price) || 0) * 0.85;

      // Look up demand for this medicine
      const medNameLower = (med.name || '').toLowerCase().trim();
      const demand = demandMap.get(medNameLower) || { totalQty: 0, saleCount: 0 };
      const dailyDemand = days > 0 ? demand.totalQty / days : 0;

      // ============================================================
      // INCLUSION CRITERIA — days-parameter-aware
      // ============================================================
      const isOutOfStock = stock === 0;
      const isLowStock = stock > 0 && stock <= reorderLevel;
      // Projected stockout: if dailyDemand > 0, how many days until stock runs out?
      const projectedStockoutDays = dailyDemand > 0 ? stock / dailyDemand : Infinity;
      // Include if stockout is projected within days * 1.5 (e.g., 7-day window →
      // include if stockout in 10.5 days; 28-day window → include if stockout in 42 days)
      const isProjectingStockout = dailyDemand > 0 && projectedStockoutDays <= (days * 1.5);
      // Also include if the medicine sold at all in the window AND stock is below 2x reorder
      const hasRecentSales = demand.totalQty > 0;
      const isSellingLow = hasRecentSales && stock < (reorderLevel * 2);

      if (isOutOfStock || isLowStock || isProjectingStockout || isSellingLow) {
        // CODE-CALCULATED quantity (demand-aware, not AI-guessed)
        const shortfall = Math.max(0, reorderLevel - stock);
        // 30-day supply based on actual daily demand, with reorder-level floor
        const demandBasedQty = Math.ceil(dailyDemand * 30);
        const suggestedQty = Math.max(demandBasedQty, reorderLevel * 5, shortfall * 3, 20);
        const estimatedCost = Math.round(suggestedQty * purchasePrice);

        // SUPPLIER ASSIGNMENT: Match medicine to known supplier by manufacturer
        const medManufacturer = (med.manufacturer || '').toLowerCase().trim();
        const matchedSupplier = suppliers.find((s: any) => {
          const supName = (s.name || '').toLowerCase().trim();
          const supContact = (s.contact_person || '').toLowerCase().trim();
          return medManufacturer && (
            supName.includes(medManufacturer) ||
            medManufacturer.includes(supName) ||
            supContact.includes(medManufacturer)
          );
        });

        // Build reason string showing demand data
        let reason: string;
        if (isOutOfStock) {
          reason = `Out of stock — reorder ${suggestedQty} units`;
        } else if (isLowStock) {
          reason = `Low stock (${stock}/${reorderLevel}) — reorder ${suggestedQty} units`;
        } else if (isProjectingStockout) {
          reason = `Stockout projected in ${Math.ceil(projectedStockoutDays)}d at ${dailyDemand.toFixed(1)}/day — reorder ${suggestedQty} units`;
        } else {
          reason = `Selling (${demand.totalQty} sold in ${days}d) — reorder ${suggestedQty} units to maintain buffer`;
        }
        if (demand.totalQty > 0) {
          reason += ` | Demand: ${demand.totalQty} units in ${days}d (${dailyDemand.toFixed(1)}/day)`;
        }
        if (matchedSupplier) reason += ` — Supplier: ${matchedSupplier.name}`;

        poItems.push({
          medicine_name: med.name,
          current_stock: stock,
          suggested_quantity: suggestedQty,
          estimated_cost: estimatedCost,
          purchase_price: purchasePrice,
          reorder_level: reorderLevel,
          supplier_name: matchedSupplier ? matchedSupplier.name : null,
          supplier_phone: matchedSupplier ? matchedSupplier.phone : null,
          reason,
        });
      }
    }

    // CODE-CALCULATED grand total (never trust AI arithmetic)
    const grandTotal = poItems.reduce((sum, it) => sum + it.estimated_cost, 0);
    const today = new Date().toISOString().slice(0, 10);
    const deliveryDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

    // Build the PO object with code-calculated values
    const poResult = {
      po_date: today,
      supplier_name: null,
      expected_delivery_date: deliveryDate,
      items: poItems,
      estimated_grand_total: grandTotal,
      notes: poItems.length === 0
        ? `No items need reordering — all medicines are above reorder level (analyzed ${days}-day demand window).`
        : `${poItems.length} item(s) need reordering based on ${days}-day demand analysis. Total estimated cost: Rs. ${grandTotal.toLocaleString()}.` + (demandMap.size === 0 ? ' [Note: No sales in selected time window — results based on stock levels only. Try a longer time window for demand-based recommendations.]' : ''),
      code_calculated: true,
      demand_window_days: days, // Echo back for UI display
    };

    return NextResponse.json({
      success: true,
      result: poResult,
      raw: `Code-calculated PO with ${poItems.length} items. Grand total: Rs. ${grandTotal.toLocaleString()}`,
    });
  } catch (error: any) {
    console.error('Store Manager Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Store manager failed' },
      { status: 500 }
    );
  }
}
