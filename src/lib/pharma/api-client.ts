'use client';

import { getAuthHeader } from './security';

// AI requests can take a while, but should never exceed 50 seconds.
// If they do, the ZAI API is likely stuck and we should abort + show a clear message.
const AI_REQUEST_TIMEOUT_MS = 50000;

export async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const headers = new Headers(options.headers);
  const authHeader = getAuthHeader();
  if (authHeader) {
    headers.set('Authorization', authHeader);
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // AbortController — aborts the request after AI_REQUEST_TIMEOUT_MS
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), AI_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { ...options, headers, signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (err: any) {
    clearTimeout(timeoutId);
    // Distinguish abort (timeout) from other network errors
    if (err.name === 'AbortError') {
      throw new Error(`Request timed out after ${AI_REQUEST_TIMEOUT_MS / 1000}s. AI service slow hai, please try again.`);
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
