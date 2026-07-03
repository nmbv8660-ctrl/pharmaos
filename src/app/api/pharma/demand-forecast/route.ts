import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export const runtime = 'nodejs';
export const maxDuration = 60;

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

    const zai = await ZAI.create();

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
      salesHistory.slice(0, 500),
      null,
      2
    )}\n\nMEDICINES TO FORECAST:\n${JSON.stringify(medicines, null, 2)}`;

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
    console.error('Demand Forecast Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Demand forecast failed' },
      { status: 500 }
    );
  }
}
