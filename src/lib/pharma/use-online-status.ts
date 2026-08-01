'use client';

/**
 * useOnlineStatus — React hook for tracking browser online/offline state.
 *
 * UI-LAYER ONLY — this hook does NOT touch any business logic, data stores,
 * or API calls. It simply tracks `navigator.onLine` and re-renders the
 * component when the state changes (online/offline events).
 *
 * Usage:
 *   const isOnline = useOnlineStatus();
 *   if (!isOnline) { /* show offline UI *\/ }
 *
 * NOTE: This hook is safe for SSR — returns `true` on the server (default).
 */

import { useState, useEffect } from 'react';

export function useOnlineStatus(): boolean {
  // Default to `true` — optimistic assumption. If the browser is actually
  // offline, the effect below will correct it on mount. This prevents a
  // flash of "offline" UI during SSR + hydration.
  const [isOnline, setIsOnline] = useState<boolean>(true);

  useEffect(() => {
    // Use a microtask deferral to avoid the "setState synchronously within an
    // effect" lint error (cascading renders). The deferral is imperceptible
    // to the user (<1ms) but satisfies React's effect-rendering rules.
    const sync = () => setIsOnline(navigator.onLine);
    // Set the real value on mount (deferred)
    Promise.resolve().then(sync);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

/**
 * ONLINE_ONLY_ROUTES — routes that REQUIRE an active internet connection.
 *
 * These routes make AI API calls (Z.AI) or Railway backend calls that cannot
 * be fulfilled from localStorage. When offline, the sidebar buttons for these
 * routes are disabled and show an "Internet required" tooltip.
 *
 * Routes NOT in this list are offline-capable (they work entirely from
 * localStorage / IndexedDB data).
 *
 * CRITICAL: Do NOT add routes here unless they genuinely need internet.
 * Adding an offline-capable route here would incorrectly disable it when
 * offline, breaking the user's workflow.
 */
export const ONLINE_ONLY_ROUTES: Set<string> = new Set([
  'ai-agents',           // AI Agents Hub — Invoice Parser, Stock Advisor (Z.AI)
  'ai-features',         // AI Features Hub — Oracle, Demand Forecast, etc. (Z.AI)
  'store-manager',       // AI Store Manager — 4 roles (Z.AI)
  'interaction-checker', // Interaction Checker (Z.AI)
  'migration-wizard',    // Migration Wizard — AI column mapping (Z.AI)
  'payment-requests',    // Payment Requests — Railway backend
  'fbr-settings',        // FBR Settings — FBR API
  'inventory-financing', // Inventory Financing — external API
]);

/**
 * Check if a route requires internet (is in ONLINE_ONLY_ROUTES).
 */
export function isRouteOnlineOnly(route: string): boolean {
  return ONLINE_ONLY_ROUTES.has(route);
}
