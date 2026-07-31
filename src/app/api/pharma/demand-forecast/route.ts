import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER: 10s max;

/**
 * Demand Forecast API
 *
 * Uses historical sales data plus the current medicine catalog to predict
 * the demand for the next 30 days for each medicine.
 *
 * Request body:
 *   {
 *     salesHistory: Array<{ medicine_id, medicine_name, date, quantity }>
 *     medicines:    Array<{ id, name, category, total_stock, reorder_level }>
 *     currentMonth: string  (e.g. "2024-11")
 *   }
 *
 * Response:
 *   { success: true, result: Forecast[], raw: string }
 */

interface DemandForecastRequest {
  salesHistory?: any[];
  medicines?: any[];
  currentMonth?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body: DemandForecastRequest = await req.json();
    const { salesHistory, medicines, currentMonth } = body;

    if (!Array.isArray(salesHistory) || !Array.isArray(medicines)) {
      return NextResponse.json(
        {
          success: false,
          error: 'salesHistory and medicines arrays are required',
        },
        { status: 400 }
      );
    }

    const systemPrompt = `You are a pharmacy demand forecasting AI. Given historical sales data and the current medicine catalog, predict the demand for the NEXT 30 DAYS for each medicine.

For each medicine in the catalog, return:
- "medicine_id": The medicine id from the input
- "medicine_name": The medicine name
- "predicted_quantity": Estimated units (integer) that will be sold in the next 30 days
- "confidence": "high" | "medium" | "low" (based on amount of historical data)
- "trend": "increasing" | "decreasing" | "stable"
- "seasonality_note": Brief note if a seasonal pattern is detected (e.g. "Flu season — expect higher demand", "Winter — cough syrups trending up"), otherwise ""
- "recommended_restock_qty": Suggested reorder quantity to bring stock to a safe level (predicted demand * 1.2 minus current stock, min 0)
- "stockout_risk": "high" | "medium" | "low" — risk of running out within 30 days given current stock
- "rationale": One-line explanation of the forecast

Forecasting rules:
- Use moving averages, recent trend, and known seasonal patterns for Pakistani pharmacies.
- Account for weekends, month-end salary cycles, and seasonal disease patterns (flu, dengue, malaria, gastro).
- If a medicine has no sales history, base the estimate on its category average and a conservative default.
- Be conservative — better to slightly over-forecast for essential medicines (antibiotics, insulin) than to under-forecast.
- Return ONLY a valid JSON array, no markdown, no explanation. Array length must equal the input medicines array length.`;

    const userPrompt = `CURRENT MONTH: ${currentMonth || 'N/A'}\n\nSALES HISTORY:\n${JSON.stringify(
      salesHistory.slice(0, 100),
      null,
      2
    )}\n\nMEDICINES TO FORECAST:\n${JSON.stringify(medicines, null, 2)}`;

    const raw = await callZAIWithTimeout({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }, 8000);  // 8s — Vercel free tier

    try {
      const cleaned = raw
        .replace(/```json\n?/g, '')
        .replace(/```/g, '')
        .trim();
      const parsed = JSON.parse(cleaned);

      const forecasts = Array.isArray(parsed) ? parsed : [];

      return NextResponse.json({
        success: true,
        result: forecasts,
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
    // ISSUE E FIX: Code-level fallback when AI times out.
    // Instead of returning a scary error, compute a simple forecast
    // from the sales history data.
    console.warn('[Demand Forecast] AI timeout — using code-level fallback');

    // Compute simple forecast: for each medicine, count units sold in the
    // provided sales history and project for 30 days.
    const medSalesMap = new Map<string, { name: string; totalQty: number; days: number }>();

    // Determine the date range of sales history
    let minDate = Date.now();
    let maxDate = 0;
    for (const sale of (salesHistory || [])) {
      const d = new Date(sale.date || sale.sale_date || Date.now()).getTime();
      if (d < minDate) minDate = d;
      if (d > maxDate) maxDate = d;
      const key = sale.medicine_id || sale.medicine_name;
      if (!medSalesMap.has(key)) {
        medSalesMap.set(key, { name: sale.medicine_name || key, totalQty: 0, days: 0 });
      }
      medSalesMap.get(key)!.totalQty += Number(sale.quantity) || 0;
    }
    const historyDays = maxDate > minDate ? Math.max(1, Math.ceil((maxDate - minDate) / 86400000)) : 1;

    // Project to 30 days
    const fallbackForecasts = (medicines || []).slice(0, 50).map((med: any) => {
      const key = med.id || med.name;
      const salesData = medSalesMap.get(key);
      const historicalQty = salesData?.totalQty || 0;
      const dailyRate = historicalQty / historyDays;
      const predicted30 = Math.ceil(dailyRate * 30);
      return {
        medicine_id: med.id,
        medicine_name: med.name,
        predicted_quantity: predicted30,
        confidence: historicalQty > 0 ? 'medium' : 'low',
        reasoning: historicalQty > 0
          ? `Based on ${historicalQty} units sold in ${historyDays} days (code-level fallback — AI was unavailable)`
          : 'No sales history available (code-level fallback — AI was unavailable)',
      };
    });

    return NextResponse.json({
      success: true,
      result: fallbackForecasts,
      fallback: true,
      message: 'AI service unavailable — showing code-level forecast based on sales history',
    });
  }
}
