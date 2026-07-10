'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Check, X, CreditCard, Calendar, AlertTriangle } from 'lucide-react';
import { PricingView } from './pricing-view';
import { PlanTier, BillingCycle, purchasePlan, getAccountPlan, addExtraAICredits } from '@/lib/pharma/pricing';

interface TrialExpiryOverlayProps {
  /** Called when user successfully purchases a plan */
  onPlanPurchased?: (tier: PlanTier, billingCycle: BillingCycle) => void;
  /** Called when user clicks "Contact Sales" */
  onContactSales?: () => void;
  /** If true, overlay is for trial expiry. If false, for plan expiry / read-only mode */
  reason?: 'trial_expired' | 'plan_expired' | 'ai_limit_reached';
}

export function TrialExpiryOverlay({
  onPlanPurchased,
  onContactSales,
  reason = 'trial_expired',
}: TrialExpiryOverlayProps) {
  const [selectedTier, setSelectedTier] = useState<PlanTier | null>(null);
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>('monthly');
  const [showCheckout, setShowCheckout] = useState(false);
  const [showExtraCredits, setShowExtraCredits] = useState(false);

  const handleSelectPlan = (tier: PlanTier, billingCycle: BillingCycle) => {
    setSelectedTier(tier);
    setSelectedCycle(billingCycle);
    setShowCheckout(true);
  };

  const handleConfirmPurchase = () => {
    if (!selectedTier) return;
    purchasePlan(selectedTier, selectedCycle);
    onPlanPurchased?.(selectedTier, selectedCycle);
    setShowCheckout(false);
  };

  const handleAddExtraCredits = () => {
    addExtraAICredits(100); // Rs. 800 per 100 calls
    setShowExtraCredits(false);
    onPlanPurchased?.('pro', 'monthly'); // refresh
  };

  const title = reason === 'trial_expired'
    ? 'Aapka 3-din free trial khatam ho gaya hai'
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

            {/* Pricing table */}
            <PricingView
              onSelectPlan={handleSelectPlan}
              onContactSales={() => onContactSales?.()}
              showCurrentPlan
              compact
            />

            {/* Easypaisa Payment Option */}
            <div className="immersive-card rounded-xl p-4 border-brand/40">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-brand">💳 Easypaisa se Pay Karein</h3>
                  <p className="text-xs text-slate-400 mt-1">Easypaisa se payment karein, Transaction ID + screenshot upload karein. Admin verify karega.</p>
                </div>
                <button
                  onClick={() => {
                    // Close overlay and navigate to renew-plan
                    window.location.hash = '#renew-plan';
                    window.location.reload();
                  }}
                  className="bg-brand hover:bg-brand/90 text-[#050a15] font-bold text-xs px-4 py-2 rounded-lg cursor-pointer transition-colors"
                >
                  Pay via Easypaisa →
                </button>
              </div>
            </div>

            {/* Data safety note */}
            <div className="text-center text-xs text-slate-500">
              <Check className="inline h-3 w-3 text-emerald-400 mr-1" />
              Aapka data bilkul safe hai — koi data delete nahi hua. Plan select karte hi phir se access mil jayega.
            </div>
          </div>
        </div>

        {/* Checkout modal */}
        <AnimatePresence>
          {showCheckout && selectedTier && (
            <CheckoutModal
              tier={selectedTier}
              billingCycle={selectedCycle}
              onConfirm={handleConfirmPurchase}
              onCancel={() => setShowCheckout(false)}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}

// ============================================================
// CHECKOUT MODAL
// ============================================================

function CheckoutModal({
  tier,
  billingCycle,
  onConfirm,
  onCancel,
}: {
  tier: PlanTier;
  billingCycle: BillingCycle;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const plans = {
    starter: { name: 'Starter', monthly: 2000, yearly: 20000, setup: 12000 },
    pro: { name: 'Pro', monthly: 5500, yearly: 55000, setup: 24000 },
    enterprise: { name: 'Enterprise', monthly: 5000, yearly: 50000, setup: 60000 },
  };
  const plan = plans[tier];
  const isEnterprise = tier === 'enterprise';
  const recurringPrice = billingCycle === 'monthly' ? plan.monthly : plan.yearly;
  const recurringLabel = isEnterprise ? `${recurringPrice.toLocaleString()}/branch/${billingCycle === 'monthly' ? 'month' : 'year'}` : `${recurringPrice.toLocaleString()}/${billingCycle === 'monthly' ? 'month' : 'year'}`;
  const today = new Date().toISOString().slice(0, 10);
  const endDate = new Date(Date.now() + (billingCycle === 'yearly' ? 365 : 30) * 86400000).toISOString().slice(0, 10);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[110] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-slate-900 border border-slate-700 rounded-xl p-6 max-w-md w-full space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-brand" />
            Checkout — {plan.name}
          </h3>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-200 cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Breakdown */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-slate-300">
            <span>Plan</span>
            <span className="font-medium">{plan.name}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Billing Cycle</span>
            <span className="font-medium capitalize">{billingCycle}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Setup Fee (one-time)</span>
            <span className="font-medium">Rs. {plan.setup.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Recurring ({billingCycle === 'monthly' ? 'monthly' : 'yearly'})</span>
            <span className="font-medium">Rs. {recurringLabel}</span>
          </div>
          {billingCycle === 'yearly' && !isEnterprise && (
            <div className="flex justify-between text-emerald-400 text-xs">
              <span>Savings (2 months free)</span>
              <span>Rs. {(plan.monthly * 12 - plan.yearly).toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-400 text-xs pt-2 border-t border-slate-800">
            <span>Start Date</span>
            <span>{today}</span>
          </div>
          <div className="flex justify-between text-slate-400 text-xs">
            <span>Renewal Date</span>
            <span>{endDate}</span>
          </div>
        </div>

        {/* Total today */}
        <div className="bg-brand/10 border border-brand/30 rounded-lg p-3 flex justify-between items-center">
          <span className="text-sm font-semibold text-brand">Total Aaj Payable</span>
          <span className="text-lg font-bold text-brand">Rs. {(plan.setup + recurringPrice).toLocaleString()}</span>
        </div>

        {/* Payment note */}
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 flex-shrink-0" />
          <p className="text-[11px] text-amber-300">
            Payment details baad mein add honge. Abhi sirf plan selection confirm ho raha hai — koi actual charge nahi hoga. Hamari team aapse payment ke liye contact karegi.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-lg text-sm font-bold glow-btn cursor-pointer"
          >
            Confirm & Activate
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
