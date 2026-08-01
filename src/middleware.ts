import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * PharmaOS API Protection Middleware
 *
 * Validates Bearer token for all `/api/pharma/*` routes. The token is a
 * base64-encoded JSON payload containing:
 *   - account_id: string  (the store account identifier)
 *   - role:       string  (e.g. 'owner' | 'admin' | 'manager' | 'seller')
 *   - expires_at: number  (unix epoch milliseconds)
 *
 * On success the middleware attaches two request headers that downstream
 * route handlers can read:
 *   - x-session-account-id
 *   - x-session-role
 *
 * Requests without a valid, unexpired token receive a 401 response.
 */

export const runtime = 'nodejs';

interface SessionPayload {
  account_id?: string;
  role?: string;
  expires_at?: number;
  // optional fields allowed by the client-side token (seller_id, seller_name, issued_at)
  [key: string]: unknown;
}

function unauthorized(message: string) {
  return NextResponse.json(
    { success: false, error: message },
    { status: 401 }
  );
}

function decodeSessionToken(raw: string): SessionPayload | null {
  // Strip optional "Bearer " prefix
  const token = raw.startsWith('Bearer ') ? raw.slice(7).trim() : raw.trim();
  if (!token) return null;

  try {
    // base64 decode → JSON
    const json =
      typeof Buffer !== 'undefined'
        ? Buffer.from(token, 'base64').toString('utf-8')
        : atob(token);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as SessionPayload;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow CORS preflight to pass through (no auth header on OPTIONS)
  if (request.method === 'OPTIONS') {
    return NextResponse.next();
  }

  // ============================================================
  // PUBLIC PAYMENT ROUTES — exempt from session auth
  // ============================================================
  // These routes use account_id as a body/query parameter (not session
  // token) because they are called:
  //   - During registration (before login → no session token exists)
  //   - During trial init on first dashboard mount
  //   - To check plan status across devices
  // They have their own input validation (account_id required).
  // ============================================================
  const PUBLIC_PAYMENT_ROUTES = [
    '/api/payments/plan-status',   // GET — reads account_id from query
    '/api/payments/sync-plan',     // POST — reads account_id from body
    '/api/payments/sync-account',  // POST — reads account_id from body (registration)
  ];
  if (PUBLIC_PAYMENT_ROUTES.some(r => pathname.startsWith(r))) {
    return NextResponse.next();
  }

  // ============================================================
  // MIGRATION ENDPOINT — exempt from session auth
  // Protected by its own simple secret key (see route handler)
  // ============================================================
  if (pathname === '/api/pharma/migrate') {
    return NextResponse.next();
  }

  const authHeader =
    request.headers.get('authorization') ||
    request.headers.get('Authorization') ||
    '';

  if (!authHeader) {
    return unauthorized('Missing Authorization header');
  }

  const session = decodeSessionToken(authHeader);
  if (!session) {
    return unauthorized('Invalid session token');
  }

  const { account_id, role, expires_at } = session;
  if (!account_id || !role || typeof expires_at !== 'number') {
    return unauthorized('Malformed session payload');
  }

  if (Date.now() >= expires_at) {
    return unauthorized('Session expired');
  }

  // Inject session context as request headers for downstream route handlers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-session-account-id', String(account_id));
  requestHeaders.set('x-session-role', String(role));

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  // STEP 2 FIX: Expanded matcher to also cover /api/payments/:path*
  // This ensures approve/reject/sync-license-key routes are protected
  // by session token validation (not just client-sent account_id).
  matcher: ['/api/pharma/:path*', '/api/payments/:path*'],
};
