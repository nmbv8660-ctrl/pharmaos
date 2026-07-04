'use client';

import { useEffect } from 'react';

/**
 * PWARegister — registers the PharmaOS service worker (`/sw.js`) on mount.
 *
 * The service worker pre-caches the app shell so the application is loadable
 * while offline (letting the in-app offline sync queue keep working). It is
 * registered only in production-like browsers that support service workers,
 * and only after the page has fully loaded so it never competes with initial
 * render for bandwidth/CPU.
 *
 * Rendered once near the root of the app (see `src/app/layout.tsx`); renders
 * nothing to the DOM.
 */
export function PWARegister() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('serviceWorker' in navigator)) return;

    const register = () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then(() => {
          // When a new service worker takes over (after an update), reload
          // once so the user immediately gets the latest app shell.
          let refreshing = false;
          navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (refreshing) return;
            refreshing = true;
            window.location.reload();
          });
        })
        .catch((err) => {
          // Non-fatal — PWA installability is a progressive enhancement.
          console.warn('[pwa] service worker registration failed:', err);
        });
    };

    if (document.readyState === 'complete') {
      register();
      return;
    }

    window.addEventListener('load', register);
    return () => window.removeEventListener('load', register);
  }, []);

  return null;
}
