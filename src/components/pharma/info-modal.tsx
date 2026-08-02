'use client';

/**
 * In-App Info Modal
 *
 * Shown when user clicks the "?" icon in the top-right corner (after login).
 * Opens as an overlay/modal — does NOT navigate away or disturb the dashboard.
 *
 * Contains the same 3 tabs as the pre-signup landing page:
 * Screenshots, Help Guide, About Us.
 */

import React from 'react';
import { X } from 'lucide-react';
import { MarketingContent } from './marketing-content';

interface InfoModalProps {
  open: boolean;
  onClose: () => void;
}

export function InfoModal({ open, onClose }: InfoModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-slate-950/90 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div className="min-h-screen flex items-start justify-center p-4">
        <div
          className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-xl p-4 md:p-6 relative my-8"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 cursor-pointer z-10 bg-slate-800 rounded-full p-1.5"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Content */}
          <MarketingContent compact />
        </div>
      </div>
    </div>
  );
}
