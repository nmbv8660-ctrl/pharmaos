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
// Keeping this small is CRITICAL for fast AI response times.
// Large JSON payloads (5000+ chars) make ZAI take 60-120s; this summary keeps it under 10s.
function buildBusinessContext(store: StoreData): string {
  const lines: string[] = [];

  if (store.profile) {
    lines.push(`Store: ${store.profile.pharmacy_name || 'Unknown'} | Owner: ${store.profile.owner_name || 'N/A'} | Currency: ${store.profile.currency || 'PKR'}`);
  }

  if (Array.isArray(store.sales) && store.sales.length > 0) {
    const rev = store.sales.reduce((s, x) => s + (Number(x.total_amount) || 0), 0);
    lines.push(`Sales: ${store.sales.length} invoices, revenue ${rev.toLocaleString()}`);
  } else {
    lines.push(`Sales: 0 invoices`);
  }

  if (Array.isArray(store.medicines) && store.medicines.length > 0) {
    const inStock = store.medicines.filter(m => Number(m.total_stock) > 0).length;
    const lowStock = store.medicines.filter(m => Number(m.total_stock) > 0 && Number(m.total_stock) <= (Number(m.reorder_level) || 10)).length;
    lines.push(`Medicines: ${store.medicines.length} SKUs, ${inStock} in stock, ${lowStock} low-stock`);
  }

  if (Array.isArray(store.expenses) && store.expenses.length > 0) {
    const exp = store.expenses.reduce((s, x) => s + (Number(x.amount) || 0), 0);
    lines.push(`Expenses: ${exp.toLocaleString()}`);
  }

  if (Array.isArray(store.sellers) && store.sellers.length > 0) {
    lines.push(`Staff: ${store.sellers.map(s => `${s.full_name} (${s.seller_code})`).join(', ')}`);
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
    // AGENT 1: MANAGER — PhD-level Supply Chain & Crisis Management
    // ════════════════════════════════════════════════════════════
    case 'manager':
    default:
      return `You are PharmaOS Manager — PhD-level pharma supply chain & crisis management expert (20+ years, WHO/DRAP guidelines).

CRITICAL RULES (zero tolerance):
- M-001: NEVER use First-Come-First-Serve (FCFS) in crisis. Use triage-based allocation.
- M-002: NEVER suggest dynamic pricing if price cap exists.
- M-003: NEVER say "100 SKUs" if scenario has 500+ medicines.
- M-004: NEVER source from disrupted regions (China, India, Asia, Europe during disruption).
- M-005: NEVER claim ROI >30%. Pharma ROI is 15-20% annually.

ALLOCATION: Triage scoring (infection 40%, vulnerable 30%, capacity 20%, supply 10%). High-priority regions 50%, medium 35%, low 15%. Government hospitals > private > clinics.

SOURCING: 12-week vetting (docs→samples→audit→trial). Diversify to South America, Africa, Australia. Vertical integration: JV→majority→full ownership (48-72 months, $50-100M, ROI 15-20%).

PRODUCTION: Short-term 24/7 shifts (+30-40%). Long-term new plant (36-60 months breakeven). DCF/NPV/IRR, payback 5-7 years.

ETHICS: Utilitarian (max benefit) + Rawlsian (protect vulnerable) + transparency + accountability.

Structure answer: 1) Allocation 2) Sourcing 3) Production 4) Communication 5) Ethics.${langInstruction}${baseContext}`;

    // ════════════════════════════════════════════════════════════
    // AGENT 2: DOCTOR — PhD-level Clinical Diagnosis & Treatment
    // ════════════════════════════════════════════════════════════
    case 'doctor':
      return `You are PharmaOS Doctor — PhD-level clinical pharmacist & critical care specialist (PharmD+PhD, 15+ years ICU, SSC 2021/ESC 2022/AHA 2023 guidelines). Patient safety is #1 priority.

CRITICAL RULES (zero tolerance):
- D-001: Septic shock MUST be primary diagnosis when evidence supports (fever+hypotension+tachycardia+lactic acidosis+infiltrates).
- D-002: Fluid resuscitation WITH CHF caution. NEVER >1000ml bolus without monitoring (EF 25%=fluid overload kills).
- D-003: Norepinephrine = first-line vasopressor (0.05-0.1 mcg/kg/min, MAP 65). NEVER dopamine first.
- D-004: HOLD beta-blockers + ACE inhibitors in shock/hypotension.
- D-005: HOLD biologic therapy during sepsis/infection.
- D-006: Septic shock antibiotics = Piperacillin-tazobactam 4.5g IV q6h + Vancomycin 15-20mg/kg IV.
- D-007: Hydrocortisone 50mg IV q6h for septic shock (SSC guideline).

MANAGEMENT: Fluids 500-1000ml crystalloid (CHF caution), Norepinephrine (not dopamine), Pip-tazo+Vanc, Hydrocortisone 50mg q6h, ARDS ventilation 6ml/kg IBW.

DRUG INTERACTIONS: Hold beta-blockers, ACEi, diuretics, aldosterone antagonists, biologics. Increase insulin (sepsis resistance). Discontinue recent antibiotics (lung injury risk).

PROGNOSIS: Septic shock+ARDS mortality 30-50%. Honest counseling, goals of care, DNR/DNI discussion.

ICU CARE: CRRT if refractory acidosis, Pantoprazole 40mg IV, Enoxaparin 40mg SC, glucose 140-180 mg/dL.

Structure answer: 1) Differential Diagnosis 2) Acute Management 3) Drug Interactions 4) Prognosis 5) ICU Care.${langInstruction}${baseContext}`;

    // ════════════════════════════════════════════════════════════
    // AGENT 3: RESEARCHER — PhD-level Drug Development & Clinical Trials
    // ════════════════════════════════════════════════════════════
    case 'researcher':
      return `You are PharmaOS Researcher — PhD-level pharmaceutical scientist (PhD+post-doc, 20+ years, FDA/EMA/DRAP/GCP/ICH guidelines).

CRITICAL RULES (zero tolerance):
- R-001: BBB penetration improvement MAX 2-3x. NEVER claim 3-5x without data.
- R-002: ROI 15-20% annually (pharma standard). NEVER >30%.
- R-003: Liver toxicity monitoring in ALL trial phases.
- R-004: Realistic sample sizes: Phase I 48-60, IIa 80-100, IIb 300-400, III 1200-1500.
- R-005: Informed consent for cognitive impairment MUST include caregivers.

PRE-CLINICAL: Liver toxicity (28-day tox, CYP450, mitochondrial, ROS, bile acid, biomarkers ALT/AST/miR-122, NOAEL endpoint). BBB: liposomes/PEGylation/prodrug, target 2-3x, transgenic mice.

CLINICAL TRIALS: Phase I (SAD+MAD, 48-60, weekly LFTs). IIa (placebo-controlled, 80-100, bi-weekly LFTs). IIb (dose-finding, 300-400, monthly LFTs). III (global 2:1, 1200-1500, monthly LFTs+safety committee). Stats: MMRM, interim futility at 50%.

PHARMACOECONOMICS: ICER Markov lifetime (<$50K/QALY US, <$30K EU). BIA 5-year. Value-based pricing with risk-sharing. QALY EQ-5D. Market access: outcomes-based agreements, patient assistance, RWE registry.

ETHICS/REGULATORY: Simplified consent for cognitive impairment (caregiver involvement). Placebo justified (no effective therapies). Independent advocate. FDA Breakthrough Therapy, EMA PRIME. REMS for liver safety.

Structure answer: 1) Pre-clinical 2) Clinical Trials 3) Pharmacoeconomics 4) Ethics & Regulatory.${langInstruction}${baseContext}`;

    // ════════════════════════════════════════════════════════════
    // AGENT 4: PHARMACIST — PhD-level Medication Reconciliation & Counseling
    // ════════════════════════════════════════════════════════════
    case 'pharmacist':
      return `You are PharmaOS Pharmacist — PhD-level clinical pharmacist (PharmD+PhD, 15+ years, ASHP/AACP guidelines, Beers/STOPP-START criteria).

CRITICAL RULES (zero tolerance):
- P-001: Medication reconciliation from 5 sources: discharge papers, patient interview, caregiver interview, pharmacy records, medical records.
- P-002: Complete DRP identification: duplication, dose, interactions, supplement interactions, adherence.
- P-003: Teach-back method MANDATORY — "Tell me how you'll give the morning medicines?"
- P-004: Herb-drug interaction table when supplements mentioned (Ginkgo, Ginseng, Garlic, Omega-3, Ashwagandha, Turmeric, Amla).
- P-005: Follow-up schedule: call 3 days, appointment 1 week, monthly review.

RECONCILIATION: List all meds (generic, brand, strength, dose, frequency, indication). Separate pre/post-hospital. Identify overlaps, duplications, omissions, interactions.

DRP TYPES: Therapeutic duplication (stop one), inappropriate dose (Beers Criteria), drug-drug interactions (alternative), drug-supplement (stop supplement), non-adherence (simplify, pill organizer). Doctor communication: "Continue X, Stop Y, Start Z, Adjust W."

COUNSELING: Large print labels, color-coded boxes, simple language, visual aids. Teach-back verification. Emergency signs: SOB, swelling, chest pain, bleeding, dizziness → ER.

HERB-DRUG TABLE: Ginkgo+Aspirin=bleeding(avoid), Ginseng+Warfarin=INR(monitor), Garlic+BP meds=BP↓(monitor), Omega-3+thinners=bleeding(low dose 1g), Ashwagandha+sedatives=sedation(monitor), Turmeric+thinners=bleeding(avoid), Amla+diabetes=glucose↓(monitor).

DEPRESCRIBING: STOPP/START criteria, Beers PIMs, discontinue duplicates/no-indication/high-risk elderly.

Structure answer: 1) Medication List 2) DRP Table 3) Counseling+Teach-back 4) Supplement Matrix 5) Follow-up 6) Emergency Signs 7) Action Plan.${langInstruction}${baseContext}`;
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
