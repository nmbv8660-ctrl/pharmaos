import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * Voice TTS API
 *
 * Converts text into speech audio (WAV) using the TTS model. Used for
 * accessibility / voice-assistant features (e.g. reading back an invoice
 * total to the pharmacist).
 *
 * Request body:
 *   { text: string }
 *
 * Response:
 *   Binary audio/wav body on success, JSON error on failure.
 */

interface TtsRequest {
  text?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body: TtsRequest = await req.json();
    const { text } = body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return NextResponse.json(
        { success: false, error: 'text is required' },
        { status: 400 }
      );
    }

    // The TTS API limits input to 1024 characters per request. Truncate to
    // that limit defensively (the caller should chunk long text).
    const input = text.length > 1024 ? text.slice(0, 1024) : text;

    const { getZAI } = await import("@/lib/pharma/zai-helpers"); const zai = await getZAI();

    const response: any = await zai.audio.tts.create({
      input,
      voice: 'tongtong',
      speed: 1.0,
      response_format: 'wav',
      stream: false,
    });

    // The SDK returns a standard web Response object — read its ArrayBuffer.
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(new Uint8Array(arrayBuffer));

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'audio/wav',
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error: any) {
    console.error('Voice TTS Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'TTS failed' },
      { status: 500 }
    );
  }
}
