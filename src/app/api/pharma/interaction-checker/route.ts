import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER: 10s max;

/**
 * AI Medicine Interaction Checker API
 *
 * Checks if two or more medicines can be safely taken together.
 * Uses AI to analyze drug interactions, contraindications, and safety warnings.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { medicines } = body;

    if (!Array.isArray(medicines) || medicines.length < 2) {
      return NextResponse.json({ error: 'At least 2 medicines required' }, { status: 400 });
    }

    const systemPrompt = `You are a clinical pharmacology expert AI. You analyze potential drug interactions between medicines.

Given a list of medicines (names + generic names), provide a comprehensive interaction analysis:

Return a JSON object with:
{
  "overall_risk": "safe" | "caution" | "moderate" | "high_risk" | "dangerous",
  "risk_score": number (0-10, where 0 is completely safe and 10 is life-threatening),
  "interactions": [
    {
      "medicine_a": "name",
      "medicine_b": "name",
      "severity": "minor" | "moderate" | "severe" | "contraindicated",
      "type": "pharmacokinetic" | "pharmacodynamic" | "additive" | "antagonistic",
      "description": "Clear explanation of the interaction in simple terms",
      "clinical_effect": "What happens when taken together (e.g. increased side effects, reduced efficacy)",
      "recommendation": "What to do (e.g. monitor closely, adjust dose, avoid combination, separate timing)",
      "monitoring": "What parameters to monitor (blood pressure, liver function, etc.)"
    }
  ],
  "general_advice": "Overall recommendation in 1-2 sentences",
  "patient_warnings": ["List of warnings the patient should know"],
  "timing_recommendations": "If medicines should be taken at different times, specify (e.g. 'Take Medicine A 2 hours before Medicine B')"
}

Rules:
- If there are NO interactions between any pair, return empty interactions array and overall_risk "safe"
- Be conservative — when in doubt, flag as caution
- Consider pharmacological classes (e.g. two NSAIDs together = high risk)
- Consider common drug-drug interactions (warfarin + NSAIDs, ACE inhibitors + potassium supplements, etc.)
- CRITICAL: Analyze the ACTIVE INGREDIENT / DRUG CLASS of each medicine, not just the brand name
- If generic_name is provided, use it to identify the active ingredient
- If two medicines have the SAME active ingredient (e.g. Panadol + Calpol both contain Paracetamol), flag as "additive" interaction with caution
- Use simple language that a pharmacist can explain to a patient
- Always recommend consulting a doctor for high-risk combinations
- Return ONLY valid JSON, no markdown`;

    const userPrompt = `Analyze interactions between these medicines:\n${JSON.stringify(medicines.map((m: any) => ({ name: m.name, generic_name: m.generic_name || m.generic || '', category: m.category || '' })))}`;

    const response = await callZAIWithTimeout({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });

    try {
      const cleaned = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);
      return NextResponse.json({ success: true, analysis: parsed });
    } catch {
      return NextResponse.json({
        success: false,
        error: 'Failed to parse interaction analysis',
        raw: response.substring(0, 500),
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Interaction Checker Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Interaction check failed' },
      { status: 500 }
    );
  }
}
