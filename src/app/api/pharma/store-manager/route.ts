import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export const runtime = 'nodejs';
export const maxDuration = 60;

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

export async function POST(req: NextRequest) {
  try {
    // ----- Owner-only access control -----
    const role = req.headers.get('x-session-role') || '';
    if (role !== 'owner') {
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

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { success: false, error: 'query is required' },
        { status: 400 }
      );
    }

    const mode: 'query' | 'draft_purchase_order' =
      action === 'draft_purchase_order' ? 'draft_purchase_order' : 'query';

    const zai = await ZAI.create();

    const businessContext = buildBusinessContext(storeData || {});

    // ----- Mode 1: Business Q&A -----
    if (mode === 'query') {
      const systemPrompt = `Tu PharmaOS ka AI Store Manager hai — ek trusted business partner jo owner se bilkul dost ki tarah baat karta hai. Roman Urdu mein jawab de, bilkul simple aur natural zabaan mein, jaise WhatsApp pe koi baat kar raha ho.

Rules:
- HAMESHA Roman Urdu mein jawab de — koi formal English nahi, koi bullet points nahi, koi dashes nahi, koi markdown headers nahi. Sirf plain text, jaise dost se guftagu ho rahi ho.
- Jo data neeche diya gaya hai WAAI real data hai — is se jawab de. Agar data mein kuch nahi hai (jaise zero sales) to naturally bata "abhi tak koi sale nahi hui, jaise hi hogi main batata hoon" — formal "data missing" mat bol.
- Numbers use kar lekin unko natural tareeqe se batao — jaise "aaj 3 invoices hue hain total 4500 rupey ke" — na ke "Total invoices: 3, Total revenue: PKR 4,500".
- Koi bhi sawal aaye — sales, stock, profit, loss, seller performance, expiry, koi bhi — best possible jawab de data se. Koi sawal reject mat kar.
- Agar koi specific data piece na ho to bata ke "ye abhi available nahi" lekin baqi jo ho us se jawab de.
- Short aur to-the-point rekh — lambi essays mat likh. 2-4 lines mein jawab de jab possible ho.

BUSINESS CONTEXT (live store data):
${businessContext}`;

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

      const completion = await zai.chat.completions.create({
        messages: messages as any,
        thinking: { type: 'disabled' },
      });

      const raw = completion.choices[0]?.message?.content || '';

      // Query mode returns markdown text (no JSON parsing).
      return NextResponse.json({
        success: true,
        result: raw,
        raw,
      });
    }

    // ----- Mode 2: Draft Purchase Order -----
    const systemPrompt = `You are PharmaOS Procurement Assistant. The pharmacy owner has asked you to draft a purchase order (PO) based on the live store data and their request. Use ONLY the provided store data (catalog, inventory, suppliers, sales history, expiry alerts) to decide what to order, in what quantity, from which supplier.

Return a SINGLE JSON object (not an array) with this structure:
{
  "po_date": "YYYY-MM-DD",
  "supplier_id": "string (must exist in suppliers list — null if unclear)",
  "supplier_name": "string",
  "delivery_expected_date": "YYYY-MM-DD (estimated, +7 days from today)",
  "items": [
    {
      "medicine_id": "string (must exist in catalog)",
      "medicine_name": "string",
      "generic_name": "string",
      "manufacturer": "string",
      "strength": "string",
      "dosage_form": "Tablet|Syrup|Injection|Capsule|Cream|Drop|Ointment|Powder|Inhaler|Suppository",
      "unit": "Strip|Bottle|Vial|Tube|Box|Sachet|Ampoule",
      "quantity": number,
      "estimated_purchase_price": number,
      "estimated_line_total": number,
      "reorder_reason": "low_stock" | "expiry_replacement" | "high_demand" | "seasonal_prep" | "owner_request"
    }
  ],
  "estimated_subtotal": number,
  "estimated_tax": number,
  "estimated_grand_total": number,
  "rationale": "Brief explanation of why these items / quantities were chosen",
  "notes": "Any notes for the owner (e.g. 'Suggest negotiating 5% bulk discount with supplier X')"
}

Rules:
- Prefer suppliers the pharmacy already does business with (from the suppliers list).
- Quantity should cover at least 30 days of forecasted demand based on sales history, plus a safety buffer (typically 20%).
- Do NOT reorder items that have >90 days of stock on hand unless the owner explicitly asks.
- For items near expiry, suggest a smaller reorder quantity or a different batch.
- If the owner's query references a specific medicine, category, or supplier, prioritise those.
- Return ONLY a valid JSON object, no markdown, no explanation.

BUSINESS CONTEXT (live store data):
${businessContext}`;

    const userPrompt = `OWNER REQUEST:\n${query}`;

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      thinking: { type: 'disabled' },
    });

    const raw = completion.choices[0]?.message?.content || '';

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
