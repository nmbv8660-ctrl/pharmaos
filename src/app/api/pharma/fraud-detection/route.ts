import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * Fraud Detection API
 *
 * Analyses seller statistics, recent sales, recent returns and the audit log
 * to surface potentially fraudulent activity (e.g. fake returns, discount
 * abuse, off-the-books sales, suspicious refund patterns).
 *
 * ============================================================
 * STRUCTURAL FIX — Code-level fraud detection (not AI-delegated)
 * ============================================================
 *
 * ROOT CAUSE of "extreme-discount sale not flagged" bug:
 * The previous version passed raw sales JSON to the AI with vague
 * instructions like "flag repeated discounts at seller's max allowed %".
 * There was NO code-level discount calculation and NO explicit threshold.
 * The AI was expected to "notice" suspicious discounts from raw JSON —
 * which it does not do reliably (especially across 200 sales).
 *
 * This is the same bug pattern as the pre-calculated financial figures
 * issue: the AI's role should be to EXPLAIN an already-flagged transaction,
 * not to DISCOVER it from raw numbers.
 *
 * FIX: Code-level detection now runs BEFORE the AI call. We:
 *   1. Calculate discount % for EVERY sale: discount_amount / subtotal * 100
 *   2. Flag any sale exceeding the DISCOUNT_ANOMALY_THRESHOLD (25%)
 *      - 25% is a reasonable business threshold: most pharmacies cap staff
 *        discounts at 5-15%. Anything above 25% is clearly abnormal and
 *        warrants review.
 *   3. Also flag sales where discount_amount > 0 but subtotal is 0/missing
 *      (data-integrity issue that could mask fraud)
 *   4. Build RiskAssessment objects with concrete evidence (invoice number,
 *      seller, exact discount %, calculated loss)
 *   5. Pass these CODE-FLAGGED findings to the AI for contextualization
 *   6. AI may ADD additional findings (return-rate patterns, etc.) but
 *      CANNOT remove the code-flagged ones
 *
 * This guarantees that extreme-discount sales are ALWAYS detected regardless
 * of AI reliability, while still leveraging the AI for pattern analysis
 * that's harder to code (return-rate anomalies, collusion, etc.).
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
 *   { success: true, result: RiskAssessment[], raw: string, codeFlaggedCount: number }
 */

interface FraudDetectionRequest {
  sellerStats?: any[];
  recentSales?: any[];
  recentReturns?: any[];
  auditLog?: any[];
}

// ============================================================
// CODE-LEVEL FRAUD DETECTION — explicit, deterministic, reliable
// ============================================================

/**
 * Discount percentage threshold above which a sale is flagged as suspicious.
 *
 * WHY 25%:
 * - Standard pharmacy staff discount limits: 5-15% (per Seller.discount_limit)
 * - Wholesale/special-order discounts: 10-20%
 * - Anything above 25% on a REGULAR sale is clearly abnormal and warrants
 *   investigation (potential sweetheart deals, theft disguised as discount,
 *   unauthorized price manipulation)
 * - 25% avoids false positives on legitimate bulk/volume discounts while
 *   catching genuinely extreme discounts
 *
 * This is a CODE-LEVEL constant — not configurable by the AI. The AI can
 * ADD context but cannot override this threshold.
 */
const DISCOUNT_ANOMALY_THRESHOLD_PERCENT = 25;

/**
 * Minimum absolute discount amount (in PKR) to flag.
 * Avoids flagging tiny rounding-discount sales (e.g., PKR 5 discount on a
 * PKR 15 sale = 33% but only PKR 5 — not worth investigating).
 */
const DISCOUNT_ANOMALY_MIN_AMOUNT = 50;

interface CodeFlaggedRisk {
  seller_id: string | null;
  seller_name: string | null;
  risk_type: 'discount_abuse' | 'price_manipulation';
  risk_level: 'medium' | 'high' | 'critical';
  risk_score: number;
  description: string;
  evidence: Array<{ type: 'sale'; ref: string; detail: string }>;
  estimated_loss: number;
  recommended_action: 'investigate' | 'interview_seller' | 'audit_trail_review' | 'escalate_owner';
  prevention_tip: string;
  // Extra fields for UI display
  invoice_number?: string;
  sale_date?: string;
  discount_percent?: number;
  discount_amount?: number;
  subtotal?: number;
}

/**
 * Run code-level discount-anomaly detection on every sale.
 * Returns an array of flagged risks — each with concrete evidence.
 *
 * This is DETERMINISTIC: the same input always produces the same flags.
 * The AI cannot miss or override these.
 */
function detectDiscountAnomalies(sales: any[]): CodeFlaggedRisk[] {
  const flagged: CodeFlaggedRisk[] = [];

  for (const sale of sales) {
    // Skip sales with no discount
    const discountAmount = Number(sale.discount_amount) || 0;
    if (discountAmount <= 0) continue;

    const subtotal = Number(sale.subtotal) || 0;
    // Data-integrity flag: discount > 0 but subtotal is 0 or missing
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

    // Calculate discount percentage — CODE-LEVEL, not AI-estimated
    const discountPercent = (discountAmount / subtotal) * 100;

    // Flag if exceeds threshold AND minimum absolute amount
    if (discountPercent >= DISCOUNT_ANOMALY_THRESHOLD_PERCENT && discountAmount >= DISCOUNT_ANOMALY_MIN_AMOUNT) {
      // Risk level escalates with discount percentage
      let riskLevel: 'medium' | 'high' | 'critical' = 'medium';
      let riskScore = 50;
      if (discountPercent >= 50) {
        riskLevel = 'critical';
        riskScore = 95;
      } else if (discountPercent >= 40) {
        riskLevel = 'high';
        riskScore = 85;
      } else if (discountPercent >= 30) {
        riskLevel = 'high';
        riskScore = 75;
      } else {
        riskLevel = 'medium';
        riskScore = 60;
      }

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
 * Returns > 20% of sales OR refund amount > 15% of revenue = suspicious.
 */
function detectReturnAnomalies(
  sellerStats: any[],
  recentReturns: any[]
): CodeFlaggedRisk[] {
  const flagged: CodeFlaggedRisk[] = [];
  if (!Array.isArray(sellerStats)) return flagged;

  for (const stat of sellerStats) {
    const totalSales = Number(stat.total_sales || stat.sales_count || 0);
    const totalReturns = Number(stat.total_returns || stat.returns_count || 0);
    const totalRevenue = Number(stat.total_revenue || stat.total_sales_amount || 0);
    const totalRefundAmount = Number(stat.total_refund_amount || stat.total_returns_amount || 0);

    if (totalSales === 0) continue; // New seller, no baseline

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
    // STEP 1: CODE-LEVEL FRAUD DETECTION (deterministic, reliable)
    // ============================================================
    // These flags are computed in CODE, not by the AI. The AI cannot
    // miss or override them. This guarantees extreme-discount sales
    // are ALWAYS detected regardless of AI reliability.
    const sales = Array.isArray(recentSales) ? recentSales : [];
    const returns = Array.isArray(recentReturns) ? recentReturns : [];

    const codeFlaggedDiscounts = detectDiscountAnomalies(sales);
    const codeFlaggedReturns = detectReturnAnomalies(sellerStats, returns);
    const codeFlagged: CodeFlaggedRisk[] = [...codeFlaggedDiscounts, ...codeFlaggedReturns];

    // ============================================================
    // STEP 2: AI CONTEXTUALIZATION (adds patterns code can't catch)
    // ============================================================
    // The AI receives the CODE-FLAGGED findings and is instructed to:
    //   - NOT remove or downgrade any code-flagged finding
    //   - ADD any additional findings it detects (collusion, after-hours, etc.)
    //   - Provide narrative context for the code-flagged findings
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

Return a JSON array of risk assessments. For each suspicious finding, return:
- "seller_id": The seller id involved (null if store-wide)
- "seller_name": The seller name (null if store-wide)
- "risk_type": One of: "fake_returns", "discount_abuse", "off_books_sales", "refund_fraud", "stock_manipulation", "collusion", "price_manipulation", "after_hours_activity", "cnic_bypass", "unusual_volume", "other"
- "risk_level": "low" | "medium" | "high" | "critical"
- "risk_score": number 0-100 (higher = more suspicious)
- "description": Clear explanation of what was detected
- "evidence": Array of evidence objects: { "type": "sale"|"return"|"audit"|"stat", "ref": id or timestamp, "detail": string }
- "estimated_loss": Estimated monetary loss to the pharmacy in PKR (number, 0 if unknown)
- "recommended_action": One of: "investigate", "audit_trail_review", "interview_seller", "freeze_account", "escalate_owner", "monitor_closely", "no_action"
- "prevention_tip": Brief recommendation to prevent recurrence

Return ONLY a valid JSON array, no markdown, no explanation.`;

    const userPrompt = `PRE-FLAGGED FINDINGS (from code-level detection — MUST be included in your response verbatim):
${JSON.stringify(codeFlagged, null, 2)}

SELLER STATISTICS:
${JSON.stringify(sellerStats, null, 2)}

RECENT SALES (for additional pattern analysis):
${JSON.stringify(sales.slice(0, 200), null, 2)}

RECENT RETURNS:
${JSON.stringify(returns.slice(0, 100), null, 2)}

AUDIT LOG:
${JSON.stringify((auditLog || []).slice(0, 500), null, 2)}`;

    let aiAdditionalFindings: any[] = [];
    let raw = '';
    try {
      raw = await callZAIWithTimeout({
        messages: [
          { role: 'assistant', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      });

      const cleaned = raw
        .replace(/```json\n?/g, '')
        .replace(/```/g, '')
        .trim();
      const parsed = JSON.parse(cleaned);
      aiAdditionalFindings = Array.isArray(parsed) ? parsed : [];
    } catch {
      // AI failed or parse error — return code-flagged findings only
      // This is the SAFETY NET: even if the AI completely fails, the
      // code-level findings are still returned to the user.
      aiAdditionalFindings = [];
    }

    // ============================================================
    // STEP 3: MERGE — code-flagged first, then AI additional findings
    // ============================================================
    // Code-flagged findings ALWAYS come first and are NEVER removed.
    // AI additional findings are appended (de-duplicated by description
    // to avoid the AI restating a code-flagged finding).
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
    });
  } catch (error: any) {
    console.error('Fraud Detection Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Fraud detection failed' },
      { status: 500 }
    );
  }
}
