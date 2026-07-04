'use client';

import { getAuthHeader } from './security';

export async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const headers = new Headers(options.headers);
  const authHeader = getAuthHeader();
  if (authHeader) {
    headers.set('Authorization', authHeader);
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(url, { ...options, headers });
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
