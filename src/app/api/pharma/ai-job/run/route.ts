import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { callZAIVisionWithTimeout } from '@/lib/pharma/zai-helpers';

export const runtime = 'nodejs';
export const maxDuration = 10; // VERCEL FREE TIER: 10s max

/**
 * POST /api/pharma/ai-job/run
 *
 * Picks up the oldest "pending" AI job and processes it.
 * This is a SEPARATE function call with its own 10s budget.
 *
 * The client triggers this by calling /run after /start returns job_id.
 * If the AI call doesn't complete within 8s, the job stays "processing"
 * and the client's next /status poll will show "processing".
 * The client can call /run again to retry (the job will resume).
 *
 * Body: { job_id } (optional — if omitted, picks oldest pending job for this account)
 */
export async function POST(req: NextRequest) {
  try {
    const accountId = req.headers.get('x-session-account-id') || '';
    if (!accountId) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const jobId = body.job_id;

    // Find the job to process
    let job;
    if (jobId) {
      job = await db.aiJob.findUnique({ where: { id: jobId } });
    } else {
      // Pick oldest pending job for this account
      job = await db.aiJob.findFirst({
        where: { account_id: accountId, status: 'pending' },
        orderBy: { created_at: 'asc' },
      });
    }

    if (!job || job.account_id !== accountId) {
      return NextResponse.json({ success: false, error: 'No pending job found' }, { status: 404 });
    }

    // Check if already being processed or completed
    if (job.status === 'completed') {
      return NextResponse.json({
        success: true,
        status: 'completed',
        message: 'Job already completed',
        result: job.result_data ? JSON.parse(job.result_data) : null,
      });
    }

    if (job.status === 'failed') {
      return NextResponse.json({
        success: false,
        status: 'failed',
        error: job.error_message || 'Job previously failed',
      });
    }

    // Mark as processing
    await db.aiJob.update({
      where: { id: job.id },
      data: { status: 'processing' },
    });

    const inputData = JSON.parse(job.input_data);

    try {
      let result;

      if (job.job_type === 'prescription-ocr') {
        result = await processPrescriptionOCR(inputData);
      } else if (job.job_type === 'delivery-scan-image') {
        result = await processDeliveryScanImage(inputData);
      } else {
        throw new Error(`Unknown job type: ${job.job_type}`);
      }

      // Save result to DB
      await db.aiJob.update({
        where: { id: job.id },
        data: {
          status: 'completed',
          result_data: JSON.stringify(result),
        },
      });

      return NextResponse.json({
        success: true,
        status: 'completed',
        result,
      });
    } catch (aiError: any) {
      // AI failed — check if it's a timeout (job can be retried)
      const isTimeout = aiError.message?.includes('timed out') || aiError.message?.includes('timeout');

      if (isTimeout) {
        // Timeout — set back to "pending" so client can retry
        await db.aiJob.update({
          where: { id: job.id },
          data: { status: 'pending', error_message: `AI timeout: ${aiError.message}` },
        });
        return NextResponse.json({
          success: false,
          status: 'pending',
          error: 'AI processing timed out. Retrying... (poll again in 2s)',
          retryable: true,
        });
      }

      // Non-timeout error — mark as failed
      await db.aiJob.update({
        where: { id: job.id },
        data: { status: 'failed', error_message: aiError.message },
      });
      return NextResponse.json({
        success: false,
        status: 'failed',
        error: `AI processing failed: ${aiError.message}`,
      });
    }
  } catch (error: any) {
    console.error('AI Job Run Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process AI job' },
      { status: 500 }
    );
  }
}

/**
 * Process prescription OCR — uses vision model to read prescription image
 */
async function processPrescriptionOCR(inputData: any): Promise<any> {
  const { imageData, patientInfo } = inputData;

  if (!imageData) throw new Error('No image data provided');

  const systemPrompt = `You are a prescription OCR expert. Read the prescription image and extract all medicines.

For each medicine, extract:
- "medicine_name": The medicine name exactly as written (include strength if shown)
- "dosage_instructions": How to take it (e.g., "1 tablet twice daily")
- "quantity_prescribed": Number of units/tablets prescribed (integer, 0 if not specified)
- "confidence": "high" | "medium" | "low"

Also extract:
- "doctor_name": Doctor's name if visible
- "patient_name": Patient name if visible
- "date": Prescription date if visible (YYYY-MM-DD format)

Return ONLY valid JSON:
{
  "doctor_name": "string or empty",
  "patient_name": "string or empty",
  "date": "YYYY-MM-DD or empty",
  "medicines": [
    { "medicine_name": "string", "dosage_instructions": "string", "quantity_prescribed": number, "confidence": "high|medium|low" }
  ]
}`;

  const userPrompt = `Please read this prescription image and extract all medicines.${patientInfo ? `\nPatient context: ${patientInfo}` : ''}`;

  const responseText = await callZAIVisionWithTimeout({
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: systemPrompt },
          { type: 'text', text: userPrompt },
          { type: 'image_url', image_url: { url: imageData } },
        ],
      },
    ],
    thinking: { type: 'disabled' },
    model: process.env.ZAI_VISION_MODEL || 'glm-4v-flash',
  }, 8000); // 8s timeout

  // Parse response
  const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const parsed = JSON.parse(cleaned);

  return {
    success: true,
    doctor_name: parsed.doctor_name || '',
    patient_name: parsed.patient_name || '',
    date: parsed.date || '',
    medicines: (parsed.medicines || []).map((m: any) => ({
      medicine_name: m.medicine_name || 'Unknown',
      dosage_instructions: m.dosage_instructions || '',
      quantity_prescribed: Math.max(0, parseInt(m.quantity_prescribed) || 0),
      confidence: ['high', 'medium', 'low'].includes(m.confidence) ? m.confidence : 'medium',
    })),
    total_medicines: (parsed.medicines || []).length,
  };
}

/**
 * Process delivery scan image — uses vision model to read supplier invoice
 */
async function processDeliveryScanImage(inputData: any): Promise<any> {
  const { imageData, catalog } = inputData;

  if (!imageData) throw new Error('No image data provided');

  const systemPrompt = `You are a pharmaceutical invoice OCR expert. Read the supplier invoice image and extract ALL medicine line items.

For each medicine item:
- "medicine_name": Name exactly as on invoice (include strength)
- "batch_number": Batch/lot number or "BN-UNKNOWN"
- "expiry_date": YYYY-MM-DD format or empty string
- "quantity": Units/packs received (integer)
- "pack_unit": Strip|Bottle|Vial|Tube|Box|Sachet|Ampoule
- "purchase_price": Purchase price per unit (number)
- "mrp": MRP if mentioned (number, 0 if not)
- "confidence": high|medium|low

Also: "supplier_name", "invoice_number", "invoice_date" (YYYY-MM-DD)

Return ONLY valid JSON:
{
  "supplier_name": "string",
  "invoice_number": "string",
  "invoice_date": "YYYY-MM-DD",
  "items": [ { ...fields above } ]
}`;

  const userPrompt = `Please read this supplier invoice image and extract all medicine line items. Be thorough.`;

  const responseText = await callZAIVisionWithTimeout({
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: systemPrompt },
          { type: 'text', text: userPrompt },
          { type: 'image_url', image_url: { url: imageData } },
        ],
      },
    ],
    thinking: { type: 'disabled' },
    model: process.env.ZAI_VISION_MODEL || 'glm-4v-flash',
  }, 8000);

  const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const parsed = JSON.parse(cleaned);

  // Server-side catalog matching (same as delivery-scan-image route)
  const validUnits = ['Strip', 'Bottle', 'Vial', 'Tube', 'Box', 'Sachet', 'Ampoule'];
  const catalogLines = (catalog || '').split('\n').map((line: string) => {
    const parts = line.split('|').map((p: string) => p.trim());
    return { id: parts[0], name: parts[1] };
  }).filter((c: any) => c.id && c.name);

  const items = (parsed.items || []).map((item: any) => {
    let matchedId: string | null = null;
    let matchedName: string | null = null;
    const itemNameLower = (item.medicine_name || '').toLowerCase();

    for (const cat of catalogLines) {
      const catNameLower = cat.name.toLowerCase();
      if (itemNameLower.includes(catNameLower) || catNameLower.includes(itemNameLower)) {
        matchedId = cat.id;
        matchedName = cat.name;
        break;
      }
    }

    return {
      matched_medicine_id: matchedId,
      medicine_name: item.medicine_name || 'Unknown',
      matched_catalog_name: matchedName,
      batch_number: item.batch_number || 'BN-UNKNOWN',
      expiry_date: item.expiry_date || '',
      quantity: Math.max(0, parseInt(item.quantity) || 0),
      pack_unit: validUnits.includes(item.pack_unit) ? item.pack_unit : 'Strip',
      purchase_price: Math.max(0, Number(item.purchase_price) || 0),
      mrp: Math.max(0, Number(item.mrp) || 0),
      confidence: ['high', 'medium', 'low'].includes(item.confidence) ? item.confidence : 'medium',
      notes: '',
    };
  });

  return {
    success: true,
    supplier_name: parsed.supplier_name || '',
    invoice_number: parsed.invoice_number || '',
    invoice_date: parsed.invoice_date || '',
    items,
    total_extracted: items.length,
    matched_count: items.filter(i => i.matched_medicine_id).length,
    unmatched_count: items.filter(i => !i.matched_medicine_id).length,
  };
}
