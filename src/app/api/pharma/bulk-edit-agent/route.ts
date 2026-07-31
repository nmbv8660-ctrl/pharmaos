import { NextRequest, NextResponse } from 'next/server';
import { callZAIWithTimeout } from '@/lib/pharma/zai-helpers';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER: 10s max;

/**
 * Bulk Edit Agent API (Owner-only)
 *
 * A conversational AI agent that helps users make corrections to medicines
 * in a recently-uploaded bulk batch, using natural Roman Urdu language.
 *
 * The agent is STRICTLY SCOPED to the medicines in the provided batch.
 * It parses the user's natural language request, identifies which medicine
 * and which field (price/stock/expiry) to change, and returns a structured
 * "pending change" that the frontend confirms with the user before applying.
 *
 * CRITICAL SAFETY: The agent NEVER applies changes directly. It returns a
 * proposed change, and the frontend calls applySessionChange() only after
 * the user explicitly confirms.
 *
 * Request body:
 *   {
 *     message: string,           // User's natural language message
 *     batchMedicines: Array<{    // Medicines in this session batch
 *       medicine_id: string,
 *       medicine_name: string,
 *       post_save: { price, stock, expiry }
 *     }>,
 *     conversationHistory?: Array<{ role: 'user'|'assistant', content: string }>
 *   }
 *
 * Response:
 *   {
 *     type: 'propose_change' | 'clarify' | 'out_of_batch' | 'info',
 *     medicine_id?: string,      // For propose_change
 *     medicine_name?: string,
 *     field?: 'price'|'stock'|'expiry',
 *     old_value?: string,
 *     new_value?: string,
 *     message: string,           // Agent's response in Roman Urdu
 *     candidates?: Array<{...}>  // For clarify — multiple matches
 *   }
 */

interface BatchMedicine {
  medicine_id: string;
  medicine_name: string;
  post_save: { price: number; stock: number; expiry: string };
}

interface BulkEditRequest {
  message: string;
  batchMedicines: BatchMedicine[];
  conversationHistory?: Array<{ role: string; content: string }>;
  sessionStatus?: {
    savedCount: number;
    updatedCount: number;
    changesApplied: number;
    batchMedicineNames: string[];
  };
}

interface BulkEditResponse {
  type: 'propose_change' | 'clarify' | 'out_of_batch' | 'info';
  medicine_id?: string;
  medicine_name?: string;
  field?: 'price' | 'stock' | 'expiry';
  old_value?: string;
  new_value?: string;
  message: string;
  candidates?: Array<{ medicine_id: string; medicine_name: string }>;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
    const body: BulkEditRequest = await req.json();
    const { message, batchMedicines, conversationHistory, sessionStatus } = body;

    if (!message || !batchMedicines || batchMedicines.length === 0) {
      return NextResponse.json(
        { error: 'message and batchMedicines are required' },
        { status: 400 }
      );
    }

    // Build the system prompt
    // Truncate batch list if too large (prevents AI timeout on 300+ item batches)
    // For large batches, only list first 50 medicines + note the total count
    const maxBatchListSize = 50;
    const batchListItems = batchMedicines.slice(0, maxBatchListSize).map(m =>
      `- ID: ${m.medicine_id} | Name: "${m.medicine_name}" | Price: Rs.${m.post_save.price} | Stock: ${m.post_save.stock} | Expiry: ${m.post_save.expiry}`
    );
    if (batchMedicines.length > maxBatchListSize) {
      batchListItems.push(`... and ${batchMedicines.length - maxBatchListSize} more medicines (use SESSION STATUS for full list)`);
    }
    const batchList = batchListItems.join('\n');

    // Session status info — so agent can answer "what was approved" accurately
    // Truncate medicine names list to prevent AI timeout on large batches
    const maxNamesInStatus = 30;
    const allNames = sessionStatus?.batchMedicineNames || batchMedicines.map(m => m.medicine_name);
    const displayNames = allNames.length > maxNamesInStatus
      ? allNames.slice(0, maxNamesInStatus).join(', ') + `, ... and ${allNames.length - maxNamesInStatus} more`
      : allNames.join(', ');
    const statusInfo = `
SESSION STATUS (CURRENT — use this to answer questions about what was approved/saved):
- Total medicines in this batch: ${allNames.length}
- Already saved to inventory: ${sessionStatus?.savedCount || 0} new + ${sessionStatus?.updatedCount || 0} updated
- Changes applied via chat so far: ${sessionStatus?.changesApplied || 0}
- Batch medicine names (first ${maxNamesInStatus}): ${displayNames}

CRITICAL: These medicines have ALREADY BEEN SAVED to inventory. They are NOT "pending."
If the user asks "what was approved" or "kaunse products approve hue hain", tell them ${allNames.length} medicines were saved (${sessionStatus?.savedCount || 0} new + ${sessionStatus?.updatedCount || 0} updated), and list the first few names from above.
Do NOT say items are "pending" or "need approval" — they are already saved.`;

    const systemPrompt = `You are a pharmacy bulk-edit assistant. The user just uploaded a batch of medicines and has a 30-minute edit window to make corrections via natural language.
${statusInfo}

CRITICAL RULES:
1. You can ONLY edit medicines that are in THIS batch. If the user mentions a medicine NOT in the batch, respond: type="out_of_batch" and explain they must edit via inventory page.
2. You MUST identify the EXACT medicine from the batch. If multiple medicines match the user's description, respond: type="clarify" and list the candidates.
3. You MUST extract the field to change (price, stock, or expiry) and the new value.
4. You MUST NEVER apply the change yourself — return a "propose_change" with the details, and the user will confirm.
5. Respond in Roman Urdu (Hindi/Urdu in Roman script).
6. If the user asks about what was approved/saved, use the SESSION STATUS above to answer accurately. Do NOT contradict the UI by saying items are "pending" when they are already saved.

BATCH MEDICINES (only these can be edited):
${batchList}

INSTRUCTIONS:
- If the user asks "kaunse products approve hue hain" or "what was approved", respond with type="info" and list the batch medicine names from SESSION STATUS.
- Parse the user's message to identify: which medicine, which field, what new value.
- If the user says "Panadol ka price Rs.500 kar do" → medicine=Panadol, field=price, new_value=500
- If the user says "Gravinate ki expiry 2028-06-25 kar do" → medicine=Gravinate, field=expiry, new_value=2028-06-25
- If the user says "Joint X ka stock 200 kar do" → medicine=Joint X, field=stock, new_value=200

RESPONSE FORMAT (return ONLY valid JSON, no markdown):
- For a clear single match: {"type":"propose_change","medicine_id":"...","medicine_name":"...","field":"price|stock|expiry","old_value":"...","new_value":"...","message":"Roman Urdu confirmation request"}
- For multiple matches: {"type":"clarify","message":"Roman Urdu asking which one","candidates":[{"medicine_id":"...","medicine_name":"..."}]}
- For out-of-batch: {"type":"out_of_batch","message":"Roman Urdu explaining medicine not in this batch"}
- For general info (including what was approved): {"type":"info","message":"Roman Urdu response with accurate info from SESSION STATUS"}

Return ONLY the JSON object, no other text.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...(conversationHistory || []).map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: message },
    ];

    const raw = await callZAIWithTimeout({ messages: messages as any }, 8000);  // 8s — Vercel free tier (was 45s);

    // Parse the JSON response
    let response: BulkEditResponse;
    try {
      // Try to extract JSON from the response (in case AI wraps it in markdown)
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? jsonMatch[0] : raw;
      response = JSON.parse(jsonStr);
    } catch {
      // If JSON parsing fails, return as info message
      response = {
        type: 'info',
        message: raw || 'Maaf kijiye, samajh nahi aaya. Dobara try karein.',
      };
    }

    // Validate the response type
    if (!['propose_change', 'clarify', 'out_of_batch', 'info'].includes(response.type)) {
      response = {
        type: 'info',
        message: response.message || 'Maaf kijiye, samajh nahi aaya. Dobara try karein.',
      };
    }

    // For propose_change, verify the medicine_id is actually in the batch
    if (response.type === 'propose_change' && response.medicine_id) {
      const med = batchMedicines.find(m => m.medicine_id === response.medicine_id);
      if (!med) {
        response = {
          type: 'out_of_batch',
          message: 'Yeh medicine current upload session mein shamil nahi hai. Inventory page se directly edit karein.',
        };
      } else {
        // Fill in old_value if not provided
        if (!response.old_value) {
          if (response.field === 'price') response.old_value = String(med.post_save.price);
          else if (response.field === 'stock') response.old_value = String(med.post_save.stock);
          else if (response.field === 'expiry') response.old_value = med.post_save.expiry;
        }
        response.medicine_name = med.medicine_name;
      }
    }

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Bulk edit agent error:', error);
    return NextResponse.json(
      {
        type: 'info',
        message: `Error: ${error.message || 'AI service unavailable. Dobara try karein.'}`,
      } as BulkEditResponse,
      { status: 500 }
    );
  }
}
