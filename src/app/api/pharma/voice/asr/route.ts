import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * Voice ASR API
 *
 * Converts a base64-encoded audio clip (recorded in the browser, e.g. via the
 * MediaRecorder API) into text using the ASR model.
 *
 * Request body:
 *   { audio: string }  (base64-encoded audio — WAV, MP3, etc.)
 *
 * Response:
 *   { success: true, text: string }
 */

interface AsrRequest {
  audio?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body: AsrRequest = await req.json();
    const { audio } = body;

    if (!audio || typeof audio !== 'string') {
      return NextResponse.json(
        { success: false, error: 'audio (base64) is required' },
        { status: 400 }
      );
    }

    // Strip optional data-URI prefix so we hand the SDK pure base64.
    const base64 = audio.startsWith('data:')
      ? audio.split(',')[1] || ''
      : audio;

    if (!base64) {
      return NextResponse.json(
        { success: false, error: 'audio payload is empty' },
        { status: 400 }
      );
    }

    const { getZAI } = await import("@/lib/pharma/zai-helpers"); const zai = await getZAI();

    const response: any = await zai.audio.asr.create({
      file_base64: base64,
    });

    const text: string =
      (response && (response.text as string)) ||
      (typeof response === 'string' ? response : '') ||
      '';

    return NextResponse.json({ success: true, text });
  } catch (error: any) {
    console.error('Voice ASR Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'ASR failed' },
      { status: 500 }
    );
  }
}
