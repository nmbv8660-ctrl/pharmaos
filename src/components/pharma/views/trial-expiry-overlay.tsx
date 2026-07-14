'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Check, X, CreditCard, Calendar, AlertTriangle, ArrowLeft } from 'lucide-react';
import { PricingView } from './pricing-view';
import { PaymentRequestView } from './payment-request-view';
import { PlanTier, BillingCycle, getAccountPlan, addExtraAICredits } from '@/lib/pharma/pricing';

interface TrialExpiryOverlayProps {
  /** Called when user successfully purchases a plan (after admin approval — not used directly) */
  onPlanPurchased?: (tier: PlanTier, billingCycle: BillingCycle) => void;
  /** Called when user clicks "Contact Sales" */
  onContactSales?: () => void;
  /** If true, overlay is for trial expiry. If false, for plan expiry / read-only mode */
  reason?: 'trial_expired' | 'plan_expired' | 'ai_limit_reached';
  /** Account ID for payment submission */
  accountId?: string;
}

export function TrialExpiryOverlay({
  onPlanPurchased,
  onContactSales,
  reason = 'trial_expired',
  accountId,
}: TrialExpiryOverlayProps) {
  const [selectedTier, setSelectedTier] = useState<PlanTier | null>(null);
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('monthly');
  // When true, show PaymentRequestView instead of PricingView (plan was selected)
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [showExtraCredits, setShowExtraCredits] = useState(false);
  // After payment submission, show "pending verification" state
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);

  const handleSelectPlan = (tier: PlanTier, billingCycle: BillingCycle) => {
    setSelectedTier(tier);
    setSelectedCycle(billingCycle);
    // CRITICAL FIX: Do NOT call purchasePlan() — redirect to payment form.
    // Plan only activates when admin approves the payment request.
    setShowPaymentForm(true);
  };

  const handlePaymentSubmitted = () => {
    setPaymentSubmitted(true);
    setShowPaymentForm(false);
  };

  const handleAddExtraCredits = () => {
    addExtraAICredits(100); // Rs. 800 per 100 calls
    setShowExtraCredits(false);
    onPlanPurchased?.('pro', 'monthly'); // refresh
  };

  const title = reason === 'trial_expired'
    ? 'Aapka 14-din free trial khatam ho gaya hai'
    : reason === 'plan_expired'
    ? 'Aapka plan expire ho gaya hai'
    : 'AI Usage Limit Poori Ho Chuki Hai';

  const subtitle = reason === 'ai_limit_reached'
    ? 'Aapki is mahine ki AI calls poori ho chuki hain. Extra credits add karein ya plan upgrade karein.'
    : 'Apna plan select karein taake aap phir se pharmacy operations continue kar sakein. Aapka data safe hai — sirf access pause hua hai.';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md overflow-y-auto"
      >
        <div className="min-h-screen flex items-start justify-center p-4 md:p-8">
          <div className="w-full max-w-5xl space-y-6">
            {/* Header */}
            <div className="text-center space-y-3">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500/40 mb-2">
                <Lock className="h-8 w-8 text-amber-400" />
              </div>
              <h1 className="text-2xl font-bold text-slate-100">{title}</h1>
              <p className="text-sm text-slate-400 max-w-2xl mx-auto">{subtitle}</p>
            </div>

            {/* AI Limit special case — extra credits option */}
            {reason === 'ai_limit_reached' && (
              <div className="immersive-card rounded-xl p-4 border-amber-500/40">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-amber-400">Quick Option: Extra AI Credits</h3>
                    <p className="text-xs text-slate-400 mt-1">Rs. 800 per 100 extra AI calls. Turant add karein, agle mahine tak valid.</p>
                  </div>
                  <button
                    onClick={handleAddExtraCredits}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold text-xs px-4 py-2 rounded-lg cursor-pointer transition-colors"
                  >
                    Add 100 Credits (Rs. 800)
                  </button>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* Conditional rendering: 3 states                              */}
            {/*   1. paymentSubmitted → "Pending Verification" confirmation  */}
            {/*   2. showPaymentForm → Easypaisa payment form (plan selected) */}
            {/*   3. default → Pricing table                                 */}
            {/* ============================================================ */}
            {paymentSubmitted ? (
              <div className="immersive-card rounded-xl p-8 text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-500/20 border border-amber-500/40 mb-2">
                  <Calendar className="h-8 w-8 text-amber-400" />
                </div>
                <h2 className="text-xl font-bold text-slate-100">Payment Request Submit Ho Gai Hai</h2>
                <p className="text-sm text-slate-400 max-w-md mx-auto">
                  Aapki payment request "Pending Verification" status mein save ho gayi hai. Admin 24 ghante ke andar verify karega. Approval ke baad aapka account automatically activate ho jayega.
                </p>
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-xs text-amber-300 max-w-md mx-auto">
                  ⏳ Status: <strong>Pending Verification</strong><br/>
                  💡 Aap is page ko band kar sakte hain. Admin approve karte hi aapko access mil jayega.
                </div>
                <button
                  onClick={() => {
                    if (typeof window !== 'undefined') window.location.reload();
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-6 py-2 rounded-lg text-sm font-bold cursor-pointer"
                >
                  OK, Samajh Gaya
                </button>
              </div>
            ) : showPaymentForm && accountId ? (
              <div className="space-y-4">
                <button
                  onClick={() => setShowPaymentForm(false)}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-brand cursor-pointer"
                >
                  <ArrowLeft className="h-3 w-3" /> Back to Plans
                </button>
                <PaymentRequestView
                  accountId={accountId}
                  initialTier={selectedTier || undefined}
                  initialBillingCycle={selectedCycle}
                  hidePlanSelector
                  onPaymentSubmitted={handlePaymentSubmitted}
                />
              </div>
            ) : (
              <>
                <PricingView
                  onSelectPlan={handleSelectPlan}
                  onContactSales={() => onContactSales?.()}
                  showCurrentPlan
                  compact
                />
                <div className="text-center text-xs text-slate-500">
                  <Check className="inline h-3 w-3 text-emerald-400 mr-1" />
                  Aapka data bilkul safe hai — koi data delete nahi hua. Payment verify hote hi access mil jayega.
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
