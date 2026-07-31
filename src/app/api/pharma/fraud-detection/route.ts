import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER: 10s max;

/**
 * Fraud Detection API
 *
 * ============================================================
 * STRUCTURAL FIX — Payload truncation + genuine safety net
 * ============================================================
 *
 * ROOT CAUSE of "502 Bad Gateway" bug:
 * The previous version sent up to 200 full sale objects + 100 returns +
 * 500 audit entries to the AI as JSON — a 50-100KB+ payload. The ZAI API
 * took too long to process this massive prompt, and the infrastructure
 * gateway (Caddy) timed out the ENTIRE request at 60s, returning a 502
 * HTML page directly to the user.
 *
 * The safety net (try/catch around the AI call) did NOT activate because
 * the 502 happens at the GATEWAY level — outside the route handler's
 * catch block. The code-level detection ran, but the response never
 * reached the user.
 *
 * This is the SAME bug pattern as the earlier Audit Analysis 502:
 * unbounded AI payload causing infrastructure timeout.
 *
 * FIX (3 layers):
 *   1. PAYLOAD TRUNCATION: Send only MAX 30 sales (was 200) + 20 returns
 *      (was 100) + 30 audit entries (was 500) to the AI. The AI's job is
 *      to add SUPPLEMENTARY findings (collusion, after-hours) — it does
 *      NOT need every sale because code-level detection already caught
 *      discount anomalies. Slim sale objects (invoice, total, discount%,
 *      seller) instead of full objects.
 *   2. CODE-FLAGGED FIRST: Code-level detection runs and builds the
 *      findings BEFORE any AI call. The codeFlagged array is fully
 *      prepared and ready to return.
 *   3. GENUINE SAFETY NET: If the AI call fails for ANY reason (timeout,
 *      parse error, network error, gateway 502), we return the
 *      code-flagged findings ALONE with a note that AI contextualization
 *      was unavailable. The user NEVER sees a raw 502 page.
 *
 * Request body:
 *   {
 *     sellerStats:  Array<SellerStats>
 *     recentSales:  Array<Sale>
 *     recentReturns:Array<Return>
 *     auditLog:     Array<AuditEntry>
 *   }
 *
 * Response:
 *   { success: true, result: RiskAssessment[], raw: string, codeFlaggedCount: number, aiAvailable: boolean }
 */

interface FraudDetectionRequest {
  sellerStats?: any[];
  recentSales?: any[];
  recentReturns?: any[];
  auditLog?: any[];
}

// ============================================================
// CODE-LEVEL FRAUD DETECTION — deterministic, reliable
// ============================================================

const DISCOUNT_ANOMALY_THRESHOLD_PERCENT = 25;
const DISCOUNT_ANOMALY_MIN_AMOUNT = 50;

interface CodeFlaggedRisk {
  seller_id: string | null;
  seller_name: string | null;
  risk_type: 'discount_abuse' | 'price_manipulation' | 'fake_returns';
  risk_level: 'medium' | 'high' | 'critical';
  risk_score: number;
  description: string;
  evidence: Array<{ type: 'sale' | 'stat'; ref: string; detail: string }>;
  estimated_loss: number;
  recommended_action: 'investigate' | 'interview_seller' | 'audit_trail_review' | 'escalate_owner';
  prevention_tip: string;
  invoice_number?: string;
  sale_date?: string;
  discount_percent?: number;
  discount_amount?: number;
  subtotal?: number;
}

/**
 * Run code-level discount-anomaly detection on every sale.
 * DETERMINISTIC: same input always produces same flags. AI cannot miss or override.
 */
function detectDiscountAnomalies(sales: any[]): CodeFlaggedRisk[] {
  const flagged: CodeFlaggedRisk[] = [];

  for (const sale of sales) {
    const discountAmount = Number(sale.discount_amount) || 0;
    if (discountAmount <= 0) continue;

    const subtotal = Number(sale.subtotal) || 0;
    if (subtotal <= 0) {
      flagged.push({
        seller_id: sale.seller_id || null,
        seller_name: sale.seller_name || 'Unknown',
        risk_type: 'price_manipulation',
        risk_level: 'high',
        risk_score: 75,
        description: `Sale ${sale.invoice_number || sale.id} has discount of PKR ${discountAmount} but subtotal is 0 or missing — data integrity issue that may mask fraud.`,
        evidence: [{
          type: 'sale',
          ref: sale.invoice_number || sale.id,
          detail: `discount_amount=PKR ${discountAmount}, subtotal=PKR ${subtotal} — cannot verify discount legitimacy`,
        }],
        estimated_loss: discountAmount,
        recommended_action: 'audit_trail_review',
        prevention_tip: 'Ensure POS always records subtotal before discount. Investigate any sale with discount but no subtotal.',
        invoice_number: sale.invoice_number,
        sale_date: sale.sale_date,
        discount_amount: discountAmount,
        subtotal: subtotal,
      });
      continue;
    }

    const discountPercent = (discountAmount / subtotal) * 100;

    if (discountPercent >= DISCOUNT_ANOMALY_THRESHOLD_PERCENT && discountAmount >= DISCOUNT_ANOMALY_MIN_AMOUNT) {
      let riskLevel: 'medium' | 'high' | 'critical' = 'medium';
      let riskScore = 50;
      if (discountPercent >= 50) { riskLevel = 'critical'; riskScore = 95; }
      else if (discountPercent >= 40) { riskLevel = 'high'; riskScore = 85; }
      else if (discountPercent >= 30) { riskLevel = 'high'; riskScore = 75; }
      else { riskLevel = 'medium'; riskScore = 60; }

      flagged.push({
        seller_id: sale.seller_id || null,
        seller_name: sale.seller_name || 'Unknown',
        risk_type: 'discount_abuse',
        risk_level: riskLevel,
        risk_score: riskScore,
        description: `Sale ${sale.invoice_number || sale.id} has an extreme discount of ${discountPercent.toFixed(1)}% (PKR ${discountAmount} off subtotal PKR ${subtotal}). This exceeds the ${DISCOUNT_ANOMALY_THRESHOLD_PERCENT}% threshold and warrants investigation.`,
        evidence: [{
          type: 'sale',
          ref: sale.invoice_number || sale.id,
          detail: `Invoice ${sale.invoice_number || sale.id} | Seller: ${sale.seller_name || 'Unknown'} | Date: ${sale.sale_date} | Subtotal: PKR ${subtotal} | Discount: PKR ${discountAmount} (${discountPercent.toFixed(1)}%) | Total: PKR ${sale.total_amount}`,
        }],
        estimated_loss: discountAmount,
        recommended_action: discountPercent >= 40 ? 'interview_seller' : 'investigate',
        prevention_tip: `Enforce staff discount limits (typically 5-15%). Any discount above ${DISCOUNT_ANOMALY_THRESHOLD_PERCENT}% should require manager approval.`,
        invoice_number: sale.invoice_number,
        sale_date: sale.sale_date,
        discount_percent: Math.round(discountPercent * 10) / 10,
        discount_amount: discountAmount,
        subtotal: subtotal,
      });
    }
  }

  return flagged;
}

/**
 * Code-level detection: flag sellers with abnormally high return rates.
 */
function detectReturnAnomalies(sellerStats: any[], _recentReturns: any[]): CodeFlaggedRisk[] {
  const flagged: CodeFlaggedRisk[] = [];
  if (!Array.isArray(sellerStats)) return flagged;

  for (const stat of sellerStats) {
    const totalSales = Number(stat.total_sales || stat.sales_count || 0);
    const totalReturns = Number(stat.total_returns || stat.returns_count || 0);
    const totalRevenue = Number(stat.total_revenue || stat.total_sales_amount || 0);
    const totalRefundAmount = Number(stat.total_refund_amount || stat.total_returns_amount || 0);

    if (totalSales === 0) continue;

    const returnRate = totalSales > 0 ? (totalReturns / totalSales) * 100 : 0;
    const refundRate = totalRevenue > 0 ? (totalRefundAmount / totalRevenue) * 100 : 0;

    if (returnRate >= 20 || refundRate >= 15) {
      flagged.push({
        seller_id: stat.seller_id || null,
        seller_name: stat.seller_name || stat.full_name || 'Unknown',
        risk_type: 'fake_returns',
        risk_level: returnRate >= 40 || refundRate >= 30 ? 'critical' : 'high',
        risk_score: returnRate >= 40 ? 90 : 70,
        description: `Seller ${stat.seller_name || stat.full_name} has an abnormally high return rate: ${returnRate.toFixed(1)}% (${totalReturns} returns / ${totalSales} sales) and refund rate ${refundRate.toFixed(1)}% (PKR ${totalRefundAmount} / PKR ${totalRevenue}). This may indicate fake returns or refund fraud.`,
        evidence: [{
          type: 'stat',
          ref: stat.seller_id || 'unknown',
          detail: `Return rate: ${returnRate.toFixed(1)}% | Refund rate: ${refundRate.toFixed(1)}% | Total returns: ${totalReturns} | Total refund: PKR ${totalRefundAmount}`,
        }],
        estimated_loss: totalRefundAmount,
        recommended_action: 'investigate',
        prevention_tip: 'Review return authorization policy. Require manager approval for returns above PKR 1,000.',
      });
    }
  }

  return flagged;
}

// ============================================================
// PAYLOAD TRUNCATION — prevents infrastructure gateway timeout
// ============================================================
// The AI's job is to ADD supplementary findings (collusion, after-hours,
// CNIC bypass). It does NOT need every sale — code-level detection
// already caught discount anomalies. We send only slim summaries.

const MAX_SALES_FOR_AI = 30;     // Was 200 — caused 50KB+ payload → 502
const MAX_RETURNS_FOR_AI = 20;   // Was 100
const MAX_AUDIT_FOR_AI = 30;     // Was 500

/**
 * Build a SLIM sale object for the AI prompt — only the fields the AI
 * needs for pattern analysis (collusion, after-hours, volume spikes).
 * Removes nested items arrays, patient info, etc. that bloat the payload.
 */
function slimSaleForAI(sale: any): any {
  return {
    invoice: sale.invoice_number,
    date: sale.sale_date,
    seller: sale.seller_name,
    seller_id: sale.seller_id,
    subtotal: sale.subtotal,
    discount: sale.discount_amount,
    total: sale.total_amount,
    payment: sale.payment_method,
    items_count: Array.isArray(sale.items) ? sale.items.length : 0,
    has_controlled: sale.has_controlled_items,
    has_cnic: !!sale.buyer_cnic,
    has_prescription: !!sale.prescription_ref,
  };
}

function slimReturnForAI(ret: any): any {
  return {
    id: ret.id,
    date: ret.return_date || ret.created_at,
    invoice: ret.original_invoice_number,
    seller: ret.seller_name,
    reason: ret.reason,
    refund: ret.refund_amount || ret.amount,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body: FraudDetectionRequest = await req.json();
    const { sellerStats, recentSales, recentReturns, auditLog } = body;

    if (!Array.isArray(sellerStats)) {
      return NextResponse.json(
        { success: false, error: 'sellerStats array is required' },
        { status: 400 }
      );
    }

    // ============================================================
    // STEP 1: CODE-LEVEL FRAUD DETECTION (runs FIRST, before any AI call)
    // ============================================================
    // These findings are fully computed and ready to return BEFORE we
    // attempt any AI call. If the AI call fails for ANY reason (timeout,
    // parse error, gateway 502), we return these findings alone.
    const sales = Array.isArray(recentSales) ? recentSales : [];
    const returns = Array.isArray(recentReturns) ? recentReturns : [];

    const codeFlaggedDiscounts = detectDiscountAnomalies(sales);
    const codeFlaggedReturns = detectReturnAnomalies(sellerStats, returns);
    const codeFlagged: CodeFlaggedRisk[] = [...codeFlaggedDiscounts, ...codeFlaggedReturns];

    // ============================================================
    // STEP 2: Build TRUNCATED payload for AI supplementary analysis
    // ============================================================
    // CRITICAL: Truncate to prevent infrastructure gateway timeout (502).
    // The AI only needs a SAMPLE of recent sales for pattern analysis
    // (collusion, after-hours). Code-level detection already caught all
    // discount anomalies — the AI cannot add value by seeing 200 sales
    // instead of 30.
    const slimSales = sales.slice(0, MAX_SALES_FOR_AI).map(slimSaleForAI);
    const slimReturns = returns.slice(0, MAX_RETURNS_FOR_AI).map(slimReturnForAI);
    const slimAudit = (auditLog || []).slice(0, MAX_AUDIT_FOR_AI);

    const systemPrompt = `You are a pharmacy fraud detection and forensic audit AI. You analyse seller activity, sales, returns, and the audit log to surface suspicious patterns that may indicate fraud, theft, collusion, or policy abuse.

CRITICAL — CODE-FLAGGED FINDINGS ALREADY EXIST:
The system has already run CODE-LEVEL detection and flagged specific transactions with concrete evidence (invoice numbers, exact discount percentages, calculated losses). These findings are provided in the "PRE-FLAGGED FINDINGS" section below.

YOUR RULES:
1. You MUST include ALL pre-flagged findings in your response — do NOT remove, downgrade, or omit any of them.
2. You MAY add ADDITIONAL findings for patterns the code-level detection cannot catch:
   - Collusion between specific sellers and customers
   - After-hours activity (sales outside shift times)
   - CNIC bypass on controlled substances
   - Manual stock adjustments that decrease stock
   - Unusual volume patterns (sudden spikes in sales count)
3. For each finding, return the EXACT evidence provided — do not invent evidence.
4. If you have NO additional findings beyond the pre-flagged ones, return ONLY the pre-flagged findings.
5. Keep your response CONCISE — return ONLY the JSON array, no markdown, no explanation.

Return a JSON array of risk assessments. For each suspicious finding, return:
- "seller_id", "seller_name", "risk_type", "risk_level", "risk_score", "description", "evidence", "estimated_loss", "recommended_action", "prevention_tip"

Return ONLY a valid JSON array, no markdown.`;

    const userPrompt = `PRE-FLAGGED FINDINGS (from code-level detection — MUST be included in your response verbatim):
${JSON.stringify(codeFlagged, null, 2)}

SELLER STATISTICS:
${JSON.stringify(sellerStats, null, 2)}

RECENT SALES SAMPLE (max ${MAX_SALES_FOR_AI} — for pattern analysis only):
${JSON.stringify(slimSales, null, 2)}

RECENT RETURNS SAMPLE (max ${MAX_RETURNS_FOR_AI}):
${JSON.stringify(slimReturns, null, 2)}

AUDIT LOG SAMPLE (max ${MAX_AUDIT_FOR_AI}):
${JSON.stringify(slimAudit, null, 2)}`;

    // ============================================================
    // STEP 3: AI call with GENUINE safety net
    // ============================================================
    // If the AI call fails for ANY reason (timeout, parse error, network
    // error, gateway 502), we return the code-flagged findings ALONE.
    // The user NEVER sees a raw 502 page.
    let aiAdditionalFindings: any[] = [];
    let raw = '';
    let aiAvailable = false;

    try {
      // AI timeout: 45s. The infrastructure gateway trips at 60s, so a 45s
      // timeout guarantees the handler always reaches the catch block BEFORE
      // the gateway returns a 502 — making the safety net structurally
      // reachable. See STEP 3 comment above for full reasoning.
      const aiTimeout = 8000  // 8s — Vercel free tier (was 45s);

      raw = await callZAIWithTimeout({
        messages: [
          { role: 'assistant', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }, aiTimeout);

      const cleaned = raw
        .replace(/```json\n?/g, '')
        .replace(/```/g, '')
        .trim();
      aiAdditionalFindings = JSON.parse(cleaned);
      if (!Array.isArray(aiAdditionalFindings)) aiAdditionalFindings = [];
      aiAvailable = true;
    } catch (aiErr: any) {
      // SAFETY NET: AI failed for any reason (timeout, parse error, network, gateway 502)
      // Return code-flagged findings ALONE. The user NEVER sees a raw error page.
      console.warn('[Fraud Detection] AI call failed, returning code-flagged findings only:', aiErr?.message);
      aiAdditionalFindings = [];
      aiAvailable = false;
      raw = `AI contextualization unavailable: ${aiErr?.message || 'unknown error'}. Code-level findings returned as fallback.`;
    }

    // ============================================================
    // STEP 4: MERGE — code-flagged first, then AI additional findings
    // ============================================================
    const codeFlaggedDescriptions = new Set(codeFlagged.map(f => f.description));
    const aiOnlyFindings = aiAdditionalFindings.filter(
      (f: any) => f && f.description && !codeFlaggedDescriptions.has(f.description)
    );

    const mergedResults = [...codeFlagged, ...aiOnlyFindings];

    return NextResponse.json({
      success: true,
      result: mergedResults,
      raw,
      codeFlaggedCount: codeFlagged.length,
      aiAdditionalCount: aiOnlyFindings.length,
      aiAvailable,
    });
  } catch (error: any) {
    console.error('Fraud Detection Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Fraud detection failed' },
      { status: 500 }
    );
  }
}
