'use client';

/**
 * PWA Install Hook
 *
 * Captures the beforeinstallprompt event and provides a programmatic
 * install trigger that works across all browsers:
 *
 * - Chrome/Edge: triggers native install prompt
 * - Safari/Firefox/Older browsers: returns 'instructions' so the app
 *   can show manual install steps
 *
 * Returns:
 *   canInstall  — boolean, true if browser fired beforeinstallprompt
 *   isInstalled — boolean, true if app is running in standalone mode
 *   promptInstall() — call this to trigger install. Returns:
 *     'installed'    — user accepted the install
 *     'dismissed'    — user dismissed the prompt
 *     'instructions' — browser doesn't support in-app prompt; show manual steps
 */

import { useState, useEffect, useCallback } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;

export function usePWAInstall() {
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if already running as installed PWA (standalone mode)
    const checkInstalled = () => {
      if (typeof window === 'undefined') return false;
      return (
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true
      );
    };

    Promise.resolve().then(() => {
      setIsInstalled(checkInstalled());
    });

    const handler = (e: Event) => {
      e.preventDefault();
      deferredPrompt = e as BeforeInstallPromptEvent;
      setCanInstall(true);
    };

    const installedHandler = () => {
      setIsInstalled(true);
      setCanInstall(false);
      deferredPrompt = null;
    };

    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', installedHandler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<'installed' | 'dismissed' | 'instructions'> => {
    // If we have a deferred prompt (Chrome/Edge), use it
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setIsInstalled(true);
          setCanInstall(false);
          deferredPrompt = null;
          return 'installed';
        }
        return 'dismissed';
      } catch {
        return 'instructions';
      }
    }

    // No deferred prompt — Safari, Firefox, or older browsers
    // The caller should show manual instructions
    return 'instructions';
  }, []);

  return { canInstall, isInstalled, promptInstall };
}
