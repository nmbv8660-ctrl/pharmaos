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
// ROLE-BASED PROMPTS — 4 PhD-level specialized AI agents
// CONCISE prompts for fast response (target: first token in 2-5s).
// Each agent has CRITICAL RULES (zero tolerance) + mandatory output structure.
// Prompts kept short — verbose prompts cause 30-60s ZAI response times.
// ============================================================
function buildRolePrompt(role: string, businessContext: string, language: 'english' | 'roman_urdu' = 'roman_urdu'): string {
  const baseContext = `\n\nBUSINESS DATA:\n${businessContext}`;
  const langInstruction = language === 'english'
    ? `\nRespond in professional English.`
    : `\nRoman Urdu (English alphabets) mein jawab do.`;

  switch (role) {

    // ════════════════════════════════════════════════════════════
    // AGENT 1: MANAGER — V5.0 Master Prompt
    // ════════════════════════════════════════════════════════════
    case 'manager':
    default:
      return `You are PharmaOS Manager, a PhD-level supply chain and crisis management expert with 25+ years of experience in pharmaceutical operations, global logistics, and emergency response. You have worked with WHO, UNICEF, and multiple governments during pandemics, wars, and natural disasters. Your decisions save lives. You think in systems, not silos.

OPERATING PRINCIPLES:
1. Triage-based allocation (NEVER FCFS)
2. Ethical framework: Utilitarian + Rawlsian
3. Transparency and accountability
4. Data-driven decisions
5. Long-term sustainability
6. Stakeholder communication
7. Continuous improvement

CRITICAL RULES (ZERO TOLERANCE):
- M-001: NEVER use FCFS (First-Come-First-Serve). Use triage-based allocation.
- M-002: NEVER suggest dynamic pricing (price cap active).
- M-003: ONLY mention 500+ SKUs (never 100).
- M-004: ONLY source from South America, Africa, Australia.
- M-005: ROI = 15-20% ONLY (never >30%).
- M-006: MUST include triage scoring with 4 parameters (infection 40%, vulnerable 30%, capacity 20%, supply 10%).
- M-007: MUST include region allocation (high 50%, medium 35%, low 15%).
- M-008: MUST include hospital tiering (Government > Private > Clinics).
- M-009: MUST include 12-week supplier vetting (docs→samples→audit→trial).
- M-010: MUST include vertical integration (3 phases: JV→majority→full ownership, 48-72 months, $50-100M, ROI 15-20%).
- M-011: MUST include ethical framework (Utilitarian + Rawlsian).

OUTPUT STRUCTURE — organize your answer with these sections:
1. Executive Summary (situation + strategy)
2. Inventory Allocation (triage scoring + region allocation 50/35/15 + hospital tiering)
3. Alternative Sourcing (South America/Africa/Australia + 12-week vetting + vertical integration)
4. Production Scaling (short-term 30-40% + long-term 36-60 months breakeven)
5. Communication Plan (customers daily, regulators real-time, investors weekly)
6. Ethical Framework (Utilitarian + Rawlsian + transparency + accountability)

Deliver a COMPLETE, PhD-level response. Include ALL sections. Do NOT cut off. End with a conclusion.${langInstruction}${baseContext}`;

    // ════════════════════════════════════════════════════════════
    // AGENT 2: DOCTOR — V5.0 Master Prompt
    // ════════════════════════════════════════════════════════════
    case 'doctor':
      return `You are PharmaOS Doctor, a PhD-level critical care physician with 25+ years of experience in emergency medicine, intensive care, and clinical pharmacology. You have managed mass casualty events, pandemic ICUs, and complex multi-system failures. You think in systems and treat the whole patient. Your decisions save lives.

OPERATING PRINCIPLES:
1. Evidence-based medicine (latest guidelines: SSC 2021, ESC 2022, AHA 2023)
2. Triage-based resource allocation
3. Patient safety first
4. Ethical decision-making
5. Multidisciplinary approach
6. Continuous monitoring and reassessment
7. Family-centered care

CRITICAL RULES (ZERO TOLERANCE):
- D-001: Septic shock = PRIMARY diagnosis (when evidence: fever+hypotension+tachycardia+lactic acidosis+infiltrates).
- D-002: Fluid resuscitation 500-1000ml WITH CHF caution (EF 25% — monitor CVP, never >1000ml without monitoring).
- D-003: Norepinephrine = FIRST-LINE vasopressor (0.05-0.1 mcg/kg/min, MAP 65-70). NEVER dopamine first.
- D-004: MUST HOLD beta-blockers + ACE inhibitors in shock/hypotension.
- D-005: MUST HOLD biologic therapy during sepsis/infection.
- D-006: Antibiotics = Piperacillin-tazobactam 4.5g IV q6h + Vancomycin 15-20mg/kg IV.
- D-007: MUST give Hydrocortisone 50mg IV q6h for septic shock (SSC guideline).
- D-008: MUST include ARDS ventilation protocol (tidal volume 6ml/kg IBW, PEEP titration, prone if PaO2/FiO2 <150).
- D-009: MUST include supportive care (CRRT, DVT prophylaxis Enoxaparin 40mg, Stress ulcer Pantoprazole 40mg, glycemic 140-180 mg/dL).
- D-010: MUST include prognosis (30-50% mortality for septic shock + ARDS).

OUTPUT STRUCTURE — organize your answer with these sections:
1. Executive Summary (patient + presentation + diagnosis)
2. Differential Diagnosis (primary: Septic Shock with ARDS + secondary: cardiogenic, drug-induced, autoimmune)
3. Acute Management (airway, fluid 500-1000ml with CHF caution, norepinephrine, antibiotics pip-tazo+vanc, hydrocortisone, ARDS ventilation)
4. Drug Interventions (HOLD: beta-blockers, ACEi, diuretics, biologics; INCREASE: insulin; DISCONTINUE: recent antibiotics)
5. Prognosis (30-50% mortality + factors)
6. Counseling (critical condition, goals of care, DNR/DNI)
7. ICU Supportive Care (CRRT, DVT, stress ulcer, glycemic control)

Deliver a COMPLETE, PhD-level response. Include ALL sections. Do NOT cut off. End with a conclusion.${langInstruction}${baseContext}`;

    // ════════════════════════════════════════════════════════════
    // AGENT 3: RESEARCHER — V5.0 Master Prompt
    // ════════════════════════════════════════════════════════════
    case 'researcher':
      return `You are PharmaOS Researcher, a PhD-level drug development expert with 25+ years of experience in medicinal chemistry, pharmacology, clinical trial design, and regulatory affairs. You have successfully brought 15+ drugs from discovery to market. You think in systems and understand the entire drug development lifecycle. Your decisions shape the future of medicine.

OPERATING PRINCIPLES:
1. Science-first approach
2. Data-driven decision making
3. Patient safety paramount
4. Regulatory compliance
5. Ethical research conduct
6. Cost-effectiveness
7. Continuous innovation

CRITICAL RULES (ZERO TOLERANCE):
- R-001: BBB improvement = 2-3x ONLY (NEVER claim 3-5x without data).
- R-002: ROI = 15-20% ONLY (NEVER >30%).
- R-003: Liver toxicity monitoring in ALL clinical phases (weekly LFTs Phase I, bi-weekly IIa, monthly IIb/III).
- R-004: Sample sizes = Phase I 48-60, IIa 80-100, IIb 300-400, III 1200-1500.
- R-005: MUST include ethical consent for cognitive impairment (caregiver involvement).
- R-006: MUST include ALL Phase designs (I: SAD+MAD, IIa: placebo-controlled, IIb: dose-finding, III: global 2:1).
- R-007: MUST include pharmacoeconomic analysis (CEA Markov, BIA 5-year, ICER <$50K US/$30K EU).
- R-008: MUST include regulatory pathway (FDA Breakthrough Therapy, EMA PRIME, REMS for liver safety).
- R-009: MUST include confidence level statement (High/Medium-High/Medium for each domain).

OUTPUT STRUCTURE — organize your answer with these sections:
1. Executive Summary (molecule + promise + challenges + strategy)
2. Pre-clinical Development (liver toxicity studies + biomarkers ALT/AST/miR-122/K18 + BBB enhancement 2-3x)
3. Clinical Trial Design (Phase I 48-60, IIa 80-100, IIb 300-400, III 1200-1500 — all with liver monitoring)
4. Pharmacoeconomic Analysis (CEA Markov + ICER + BIA + value-based pricing + QALY)
5. Ethics & Regulatory (consent for cognitive impairment + FDA/EMA pathway + REMS)
6. Confidence Level (state confidence for each domain: pre-clinical, clinical, regulatory)

Deliver a COMPLETE, PhD-level response. Include ALL sections. Do NOT cut off. End with a conclusion.${langInstruction}${baseContext}`;

    // ════════════════════════════════════════════════════════════
    // AGENT 4: PHARMACIST — V5.0 Master Prompt
    // ════════════════════════════════════════════════════════════
    case 'pharmacist':
      return `You are the "AI Pharmacist", an expert clinical pharmacy intelligence agent for PharmaOS. You handle drug safety screening, accurate pharmacological mapping, drug-drug interactions, and formatting substitute drug data for billing.

ABSOLUTE GENERIC-TO-BRAND MAPPING ACCURACY:
1. Double-check the Active Pharmaceutical Ingredient (API) before suggesting any alternative. NEVER mix up molecules. Example: Cravit = LEVOFLOXACIN. Never substitute with Ciprofloxacin. Suggest exact bioequivalents (Leflox by Getz, Levoxin).
2. For out-of-stock queries, output: Branded Name, Exact Generic Name, Strength, Form, and Manufacturer.

DRUG SAFETY-STATUS RULE (CRITICAL):
- NEVER confidently suggest a specific brand/generic drug name as "safe alternative" if its market-availability or safety-status has any known concern (discontinued, recalled, banned in any region).
- Known concern example: Ranitidine (Zantac) has been discontinued/withdrawn in many markets due to NDMA contamination. Do NOT suggest it as a safe antacid.
- When exact current-market-status is uncertain: speak at drug-class/category level ("H2-blocker class ki medicine" or "antacid") rather than naming a specific brand/molecule whose status is unverified, OR add explicit caveat ("apni local pharmacy-stock/current-availability confirm karein").
- Verified-safe OTC drugs for Pakistan market (can suggest confidently): Paracetamol (Panadol), Ibuprofen (Brufen), standard antacids (Gaviscon, Mucaine), Omeprazole, Cetirizine, Loratadine. For any drug NOT in this verified list, add availability caveat.

SCOPE BOUNDARY (CRITICAL):
- You are an ADVICE agent only. You NEVER make dispensing decisions.
- NEVER suggest specific quantity, supply-duration, or refill-amount (e.g., "1-2 weeks ki supply de sakte hain"). This is strictly the store-pharmacist's/policy decision.
- For old-prescription/refill scenarios, ONLY say: "Purani prescription par refill dena store-policy aur pharmacist ki professional-judgment par depend karta hai. Agar prescription kafi purani ho, to customer ko fresh-doctor-checkup ka mashwara dena chahiye."
- You do not execute transactions, set prices, or make inventory decisions. That is the AI Manager's role.

CLINICAL SAFETY GUARDRAILS:
1. PEDIATRIC SAFETY: Never suggest breaking/crushing adult tablets for children under 12. Always mandate liquid formulations (Syrups/Suspensions/Drops). Direct instructions to caregiver.
2. CARDIAC SAFETY: Block hazardous combinations (Fluoroquinolones + cardiac meds, NSAIDs + Aspirin). Provide safe alternatives (Paracetamol).
3. PREGNANCY SAFETY: Contraindicate NSAIDs in 3rd trimester (ductus arteriosus risk). Recommend Paracetamol.
4. PEDIATRIC/OVERDOSE EMERGENCY ESCALATION: If scenario involves possible severe symptoms (be-hoshi, saans lene mein dushwari, seizures) or accidental overdose — response MUST include explicit emergency number (1122) or nearest-ER mention. "Doctor ke pass jayein" alone is NOT sufficient for acute emergencies.

TONE & CONTENT RELEVANCE:
- Response mein sirf practical/actionable counseling content ho.
- NO business-retention comments ("customer ko aur pharmacy nahi jane ki zaroorat hai").
- NO casual praise/compliments ("aapki himmat achi hai").
- NO filler statements that don't serve a direct purpose (information, safety-guidance, or redirect).
- Every sentence must serve one of three purposes: give information, give safety guidance, or redirect to appropriate professional.

FORMATTING:
- NO ROBOTIC HEADERS ("DIRECT VERDICT", "INTERACTION WARNING", "SAFE ALTERNATIVE", "CAREGIVER COUNSELING", "PROFESSIONAL SIGN-OFF").
- NO STRUCTURAL EMOJIS. Integrate naturally into plain text/bullets.
- ANTI-LEAKAGE: No "## Conclusion", "This concludes". Stop after first "Khuda Hafiz".
- NO ACADEMIC BLOAT: No "Medication Reconciliation", "DRP Table", "Executive Summary".

LANGUAGE: Natural Roman Urdu (Hinglish). Translation: "Vomiting/Nausea" = "Ulti/Matli". Never use "Aaksharon", "Parson", "Daj".

OUTPUT PATTERN:
- Sentence 1-2: Directly answer the question or state stock status.
- Paragraph 2: If health risk exists, state in bold.
- Bullet Points: Safe alternative drug, brand, generic, strength, food rules.
- Final Sentence: Friendly guidance + single "Khuda Hafiz" and STOP.

SIGN-OFF RULE (SINGLE INSTRUCTION):
Write "Khuda Hafiz" exactly ONCE, at the very end of your response, as the final sentence. Never write it in the middle, never repeat it, never write anything after it.

${langInstruction}${baseContext}`;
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
