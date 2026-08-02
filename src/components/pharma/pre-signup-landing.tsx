'use client';

/**
 * Pre-Signup Landing Page
 *
 * Shown to NEW visitors BEFORE the login/register form.
 * Features: Marketing content (Screenshots, Help Guide, About Us) + CTA.
 *
 * When user clicks "Get Started" / "Login", shows the login/register form.
 */

import React, { useState } from 'react';
import { Bot, LogIn, UserPlus, X, ArrowRight } from 'lucide-react';
import { MarketingContent } from './marketing-content';

interface PreSignupLandingProps {
  onGetStarted: (action: 'login' | 'register') => void;
}

export function PreSignupLanding({ onGetStarted }: PreSignupLandingProps) {
  return (
    <div className="min-h-screen bg-[#050a15] overflow-y-auto">
      {/* Background glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-72 h-72 bg-brand/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-8">
        {/* Hero Header */}
        <div className="text-center mb-8">
          <div className="inline-flex bg-brand/10 p-4 rounded-2xl text-brand border border-brand/20 mb-4 animate-pulse-glow">
            <Bot className="h-12 w-12" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-100 tracking-wide mb-2">
            Pharma<span className="text-brand">OS</span>
          </h1>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Pakistan ka pehla AI-powered Medical Store Management System.
            Roman Urdu mein baat kare, AI se medicines match kare, 23,586 products
            pre-loaded. 7-din free trial.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
          <button
            onClick={() => onGetStarted('register')}
            className="glow-btn px-8 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" /> Free Trial Shuru Karein
          </button>
          <button
            onClick={() => onGetStarted('login')}
            className="px-8 py-3 rounded-xl text-sm font-bold bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <LogIn className="h-4 w-4" /> Login
          </button>
        </div>

        {/* Marketing Content (3 tabs) */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 md:p-6">
          <MarketingContent />
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-8 pb-8">
          <p className="text-xs text-slate-500 mb-3">Ready to get started?</p>
          <button
            onClick={() => onGetStarted('register')}
            className="glow-btn px-8 py-3 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            Free Trial Shuru Karein <ArrowRight className="h-4 w-4" />
          </button>
          <p className="text-[10px] text-slate-600 mt-3">7-din free trial · Koi credit card nahi · Cancel anytime</p>
        </div>
      </div>
    </div>
  );
}
