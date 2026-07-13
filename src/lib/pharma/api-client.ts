'use client';

import { getAuthHeader } from './security';

// Default timeout for text-based AI requests (chat agents, forecasts, etc.).
// 50s is plenty for text generation which typically completes in 5-20s.
const AI_REQUEST_TIMEOUT_MS = 50000;

// Extended timeout for image-based AI requests (OCR, vision analysis).
// VLMs are inherently slower than text LLMs — complex handwritten prescriptions
// can legitimately take 60-80s to process. We give 120s so the client doesn't
// abort while the server is still working. The server still has its own
// internal ZAI timeout to prevent infinite hangs.
const AI_IMAGE_REQUEST_TIMEOUT_MS = 120000;

function getTimeoutForUrl(url: string): number {
  // Image/vision endpoints get the extended timeout.
  // BUG 1 FIX: Added 'delivery-scan-image' to the list of image endpoints —
  // this endpoint uses the VLM (glm-4v-flash) to OCR invoice images, which
  // can legitimately take 60-80s. Without this, it was falling back to the
  // 50s text timeout, causing premature abort before the VLM finished.
  if (url.includes('prescription-ocr') || url.includes('vision') || url.includes('ocr') || url.includes('delivery-scan-image') || url.includes('scan-image')) {
    return AI_IMAGE_REQUEST_TIMEOUT_MS;
  }
  return AI_REQUEST_TIMEOUT_MS;
}

export async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const headers = new Headers(options.headers);
  const authHeader = getAuthHeader();
  if (authHeader) {
    headers.set('Authorization', authHeader);
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // AbortController — aborts the request after the appropriate timeout
  const timeoutMs = getTimeoutForUrl(url);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { ...options, headers, signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (err: any) {
    clearTimeout(timeoutId);
    // Distinguish abort (timeout) from other network errors
    if (err.name === 'AbortError') {
      const isImage = url.includes('prescription-ocr') || url.includes('vision') || url.includes('ocr') || url.includes('delivery-scan-image') || url.includes('scan-image');
      if (isImage) {
        throw new Error(`Image processing ${timeoutMs / 1000}s mein complete nahi hui. AI Vision service slow hai. Auto-retry ho raha hai...`);
      }
      throw new Error(`Request timed out after ${timeoutMs / 1000}s. AI service slow hai, please try again.`);
    }
    // "Failed to fetch" (TypeError) — server unreachable or connection reset
    if (err instanceof TypeError && err.message.includes('fetch')) {
      throw new Error('Network error — server unreachable. Please check your connection and try again.');
    }
    throw err;
  }
}

/**
 * Streaming fetch — same as authFetch but WITHOUT a timeout.
 * Used for streaming AI responses where chunks arrive over 60-120+ seconds.
 * The stream itself keeps the connection alive; no artificial timeout needed.
 */
export async function authFetchStream(url: string, options: RequestInit = {}): Promise<Response> {
  const headers = new Headers(options.headers);
  const authHeader = getAuthHeader();
  if (authHeader) {
    headers.set('Authorization', authHeader);
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  try {
    const response = await fetch(url, { ...options, headers });
    return response;
  } catch (err: any) {
    if (err instanceof TypeError && err.message.includes('fetch')) {
      throw new Error('Network error — server unreachable. Please check your connection and try again.');
    }
    throw err;
  }
}

export function checkAIFeature(feature: 'ai_oracle' | 'ai_forecast' | 'ai_bulk_import' | 'ai_ocr'): { available: boolean; error?: string } {
  if (typeof window === 'undefined') return { available: true };
  try {
    const licenseRaw = window.localStorage.getItem('po_license_info');
    if (!licenseRaw) {
      return { available: false, error: 'No license found. AI features require an active subscription.' };
    }
    const license = JSON.parse(licenseRaw);
    if (new Date(license.amc_expires_at).getTime() < Date.now()) {
      return { available: false, error: 'AMC (Annual Maintenance) expired. AI features are locked. Please renew your subscription.' };
    }
    return { available: true };
  } catch {
    return { available: true };
  }
}
