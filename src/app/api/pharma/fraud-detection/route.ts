import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * Fraud Detection API
 *
 * Analyses seller statistics, recent sales, recent returns and the audit log
 * to surface potentially fraudulent activity (e.g. fake returns, discount
 * abuse, off-the-books sales, suspicious refund patterns).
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
 *   { success: true, result: RiskAssessment[], raw: string }
 */

interface FraudDetectionRequest {
  sellerStats?: any[];
  recentSales?: any[];
  recentReturns?: any[];
  auditLog?: any[];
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

    const zai = await ZAI.create();

    const systemPrompt = `You are a pharmacy fraud detection and forensic audit AI. You analyse seller activity, sales, returns, and the audit log to surface suspicious patterns that may indicate fraud, theft, collusion, or policy abuse.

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

Detection rules:
- Flag sellers whose return-rate or refund-amount is significantly above the store average.
- Flag repeated discounts at the seller's maximum allowed percentage.
- Flag sales of controlled substances without CNIC or prescription reference.
- Flag manual stock adjustments that decrease stock (potential theft).
- Flag returns processed without an original invoice.
- Flag sellers active outside their assigned shift hours.
- Flag unusually large gaps between total sales and total commissionable revenue.
- If NO suspicious activity is detected, return an empty array.
- Do not invent evidence. Every finding must reference real input data.
- Return ONLY a valid JSON array, no markdown, no explanation.`;

    const userPrompt = `SELLER STATISTICS:\n${JSON.stringify(
      sellerStats,
      null,
      2
    )}\n\nRECENT SALES:\n${JSON.stringify(
      (recentSales || []).slice(0, 300),
      null,
      2
    )}\n\nRECENT RETURNS:\n${JSON.stringify(
      (recentReturns || []).slice(0, 300),
      null,
      2
    )}\n\nAUDIT LOG:\n${JSON.stringify(
      (auditLog || []).slice(0, 500),
      null,
      2
    )}`;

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

      const risk_assessment = Array.isArray(parsed) ? parsed : [];

      return NextResponse.json({
        success: true,
        result: risk_assessment,
        raw,
      });
    } catch {
      return NextResponse.json({
        success: true,
        result: [],
        raw,
        parseError: true,
      });
    }
  } catch (error: any) {
    console.error('Fraud Detection Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Fraud detection failed' },
      { status: 500 }
    );
  }
}
