'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check, X, Sparkles, Crown, Building2, Info, ChevronDown, ChevronUp,
  Zap, Users, Bot, Upload, Shield, Calendar, TrendingUp
} from 'lucide-react';
import {
  PRICING_PLANS, PricingPlan, PlanTier, BillingCycle,
  purchasePlan, getAccountPlan, setAccountPlan, initTrial,
  LIFETIME_PLAN_PUBLIC_PRICE
} from '@/lib/pharma/pricing';

interface PricingViewProps {
  /** Called when user selects a plan (for checkout flow) */
  onSelectPlan?: (tier: PlanTier, billingCycle: BillingCycle) => void;
  /** Called when user clicks "Contact Sales" for Enterprise */
  onContactSales?: () => void;
  /** If true, shows "Current Plan" badge on the active tier */
  showCurrentPlan?: boolean;
  /** Compact mode for inline embedding (e.g., trial-expiry overlay) */
  compact?: boolean;
}

export function PricingView({ onSelectPlan, onContactSales, showCurrentPlan, compact }: PricingViewProps) {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [showLimitations, setShowLimitations] = useState(false);
  const [showAITooltip, setShowAITooltip] = useState(false);
  const [showBulkTooltip, setShowBulkTooltip] = useState(false);

  const currentPlan = showCurrentPlan ? getAccountPlan() : null;

  const handleChoose = (tier: PlanTier) => {
    if (tier === 'enterprise' || tier === 'lifetime') {
      onContactSales?.();
      return;
    }
    onSelectPlan?.(tier, billingCycle);
  };

  return (
    <div className={`space-y-6 ${compact ? '' : 'max-w-7xl mx-auto'}`}>
      {/* Header */}
      {!compact && (
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-bold text-slate-100">PharmaOS Pricing</h1>
          <p className="text-sm text-slate-400 max-w-2xl mx-auto">
            Aapke pharmacy ke liye behtareen plan choose karein. 7-din free trial har plan par available hai.
          </p>
        </div>
      )}

      {/* Billing cycle toggle */}
      <div className="flex items-center justify-center gap-4">
        <span className={`text-sm font-medium ${billingCycle === 'monthly' ? 'text-brand' : 'text-slate-400'}`}>
          Monthly
        </span>
        <button
          onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
          className="relative w-14 h-7 rounded-full bg-slate-800 border border-slate-700 transition-colors cursor-pointer"
        >
          <motion.div
            className="absolute top-0.5 w-6 h-6 rounded-full bg-brand"
            animate={{ left: billingCycle === 'monthly' ? '2px' : '32px' }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          />
        </button>
        <span className={`text-sm font-medium ${billingCycle === 'yearly' ? 'text-brand' : 'text-slate-400'}`}>
          Yearly
        </span>
        {billingCycle === 'yearly' && (
          <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-2 py-1 rounded-full border border-emerald-500/40">
            2 Mahine FREE
          </span>
        )}
      </div>

      {/* Pricing cards */}
      <div className={`grid gap-4 ${compact ? 'md:grid-cols-2' : 'md:grid-cols-4'} items-stretch`}>
        {PRICING_PLANS.map((plan) => (
          <PricingCard
            key={plan.tier}
            plan={plan}
            billingCycle={billingCycle}
            isCurrentPlan={currentPlan?.tier === plan.tier}
            onChoose={() => handleChoose(plan.tier)}
            compact={compact}
          />
        ))}
      </div>

      {/* Feature comparison table */}
      <div className="immersive-card rounded-xl p-5 overflow-x-auto">
        <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-brand" />
          Detailed Feature Comparison
        </h3>
        <div className="overflow-x-auto">
        <table className="w-full text-xs min-w-[500px]">
          <thead>
            <tr className="border-b-2 border-slate-700">
              <th className="text-left py-3 pr-4 text-slate-400 font-mono uppercase text-[10px] tracking-wider">Feature</th>
              <th className="text-center py-3 px-2 text-slate-300 font-bold text-[11px]">Starter</th>
              <th className="text-center py-3 px-2 text-brand font-bold text-[11px] bg-brand/5 rounded-t">Pro</th>
              <th className="text-center py-3 px-2 text-amber-400 font-bold text-[11px]">Enterprise</th>
            </tr>
          </thead>
          <tbody>
            {/* Core Features (All Tiers) */}
            <tr className="bg-slate-900/30"><td colSpan={4} className="py-1.5 px-2 text-[9px] text-slate-500 font-mono uppercase tracking-wider">Core Features (All Plans)</td></tr>
            <FeatureRow label="POS Billing + Inventory + Formulary" values={[true, true, true]} />
            <FeatureRow label="Batch/Price/Expiry Dual-Tracking" values={[true, true, true]} />
            <FeatureRow label="Per-Unit / Per-Pack Selling" values={[true, true, true]} />
            <FeatureRow label="Expiry Alerts (4-Window)" values={[true, true, true]} />
            <FeatureRow label="Barcode Scanning" values={[true, true, true]} />
            <FeatureRow label="Udhaar (Customer Credit)" values={[true, true, true]} />
            <FeatureRow label="Refill Reminders" values={[true, true, true]} />
            <FeatureRow label="Sellers & Stats + Fraud Prevention" values={[true, true, true]} />
            <FeatureRow label="Supplier Payments, Branches, Audit Log" values={[true, true, true]} />
            <FeatureRow label="Substitute Switcher (Find Alternatives)" values={[true, true, true]} />
            <FeatureRow label="Purchase Orders + Tracking" values={[true, true, true]} />

            {/* Pro+ Features */}
            <tr className="bg-slate-900/30"><td colSpan={4} className="py-1.5 px-2 text-[9px] text-brand font-mono uppercase tracking-wider">Pro & Enterprise Features</td></tr>
            <FeatureRow label="Bulk Medicine Processor" values={[false, true, true]} />
            <FeatureRow label="AI Agents Hub (Invoice/Bulk/Stock)" values={[false, true, true]} />
            <FeatureRow label="AI Features Hub (OCR, Forecast, etc.)" values={[false, true, true]} />
            <FeatureRow label="AI Store Manager (4 Personas)" values={[false, true, true]} />
            <FeatureRow label="Smart Reorder Automation" values={[false, true, true]} />
            <FeatureRow label="Daily Owner Report" values={[false, true, true]} />
            <FeatureRow label="Expiry-to-Discount Automation" values={[false, true, true]} />
            <FeatureRow label="FBR Integration" values={[false, true, true]} />
            <FeatureRow label="Inventory Financing" values={[false, true, true]} />
            {/* AI Usage Limit row with tooltip */}
            <tr className="hover:bg-slate-900/30">
              <td className="py-2 pr-4 text-slate-300 flex items-center gap-1">
                AI Usage Limit
                <button
                  onMouseEnter={() => setShowAITooltip(true)}
                  onMouseLeave={() => setShowAITooltip(false)}
                  className="text-slate-500 hover:text-brand cursor-help relative"
                >
                  <Info className="h-3 w-3" />
                  {showAITooltip && (
                    <div className="absolute bottom-full left-0 mb-2 w-64 bg-slate-900 border border-slate-700 rounded-lg p-3 text-[10px] text-slate-300 z-50 shadow-xl">
                      <p className="font-semibold text-slate-100 mb-1">AI Call kya hoti hai?</p>
                      <p>Har Oracle message, har bulk batch run, har OCR scan, har fraud detection run = 1 AI call. Pro plan mein 300/month, Enterprise mein 1000/branch/month.</p>
                    </div>
                  )}
                </button>
              </td>
              <td className="text-center py-2 px-2 text-slate-500">—</td>
              <td className="text-center py-2 px-2 text-brand font-medium">300/month</td>
              <td className="text-center py-2 px-2 text-slate-300">1000/branch/month</td>
            </tr>
            {/* Bulk Upload Limit row with tooltip */}
            <tr className="hover:bg-slate-900/30">
              <td className="py-2 pr-4 text-slate-300 flex items-center gap-1">
                Bulk Upload Limit
                <button
                  onMouseEnter={() => setShowBulkTooltip(true)}
                  onMouseLeave={() => setShowBulkTooltip(false)}
                  className="text-slate-500 hover:text-brand cursor-help relative"
                >
                  <Info className="h-3 w-3" />
                  {showBulkTooltip && (
                    <div className="absolute bottom-full left-0 mb-2 w-64 bg-slate-900 border border-slate-700 rounded-lg p-3 text-[10px] text-slate-300 z-50 shadow-xl">
                      <p className="font-semibold text-slate-100 mb-1">Bulk Upload limits</p>
                      <p>Pro: 50 items per upload, 20 uploads/month. Enterprise: 100 items per upload, unlimited uploads.</p>
                    </div>
                  )}
                </button>
              </td>
              <td className="text-center py-2 px-2 text-slate-500">—</td>
              <td className="text-center py-2 px-2 text-brand font-medium">50/upload, 20/mo</td>
              <td className="text-center py-2 px-2 text-slate-300">100/upload, unlimited</td>
            </tr>
            <FeatureRow label="Sellers/Managers Included" values={['2+1', '5+2', 'Unlimited']} custom />
            <FeatureRow label="Extra Seller/Manager" values={['Rs.500/mo', 'Rs.500/mo', 'Included']} custom />
            <FeatureRow label="Branches Included" values={['1', '1', '2+ (min 2)']} custom />
            <FeatureRow label="Devices per Branch" values={['3', '5', '5']} custom />
            <FeatureRow label="Support" values={['Email/WA', 'Priority WA', 'Dedicated + Phone']} custom />
            <FeatureRow label="AMC (yearly)" values={['Rs.6,000', 'Rs.15,000', 'Rs.15,000/branch']} custom />

            {/* Enterprise Only */}
            <tr className="bg-slate-900/30"><td colSpan={4} className="py-1.5 px-2 text-[9px] text-amber-400 font-mono uppercase tracking-wider">Enterprise Only</td></tr>
            <FeatureRow label="Multi-Branch Management (LIVE)" values={[false, false, true]} />
            <FeatureRow label="Consolidated Reports" values={[false, false, true]} />
            <FeatureRow label="Dedicated Support" values={[false, false, true]} />
          </tbody>
        </table>
        </div>
        {!compact && (
          <div className="text-center mt-4 p-3 bg-amber-500/5 border border-amber-500/20 rounded-lg">
            <p className="text-xs text-amber-300">
              <Crown className="h-3 w-3 inline mr-1" />
              <strong>Lifetime Plan</strong> — Rs. 150,000 (one-time). Sab Enterprise features + unlimited branches/sellers/devices. 
              <strong> Contact Sales</strong> se hi available hai — online self-purchase nahi.
            </p>
          </div>
        )}
      </div>

      {/* Zaroori Limitations — collapsible */}
      <div className="immersive-card rounded-xl overflow-hidden">
        <button
          onClick={() => setShowLimitations(!showLimitations)}
          className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-900/30 transition-colors cursor-pointer"
        >
          <span className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Shield className="h-4 w-4 text-amber-400" />
            Zaroori Limitations
          </span>
          {showLimitations ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
        </button>
        {showLimitations && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="px-4 pb-4 space-y-2 text-xs text-slate-400 border-t border-slate-800"
          >
            <div className="pt-3 space-y-2">
              <LimitationItem>
                <strong className="text-amber-400">Starter mein koi bhi AI feature access nahi hoga</strong> — sirf billing/inventory/reports
              </LimitationItem>
              <LimitationItem>
                <strong className="text-amber-400">AI usage cap cross hone ke baad:</strong> ya to agla month wait karein, ya extra credits khareedein (Rs. 800 per 100 extra AI-calls)
              </LimitationItem>
              <LimitationItem>
                <strong className="text-amber-400">Enterprise minimum 2 branches</strong> — agar future mein sirf 1 branch reh jaye to Pro tier hi rahega
              </LimitationItem>
              <LimitationItem>
                <strong className="text-amber-400">Setup fee non-refundable hai</strong> (data migration, training, configuration cover karti hai)
              </LimitationItem>
              <LimitationItem>
                <strong className="text-amber-400">Yearly plan cancel karne par refund nahi</strong>, sirf remaining months ka credit agle saal ke liye
              </LimitationItem>
              <LimitationItem>
                <strong className="text-amber-400">5 computers/devices per store ki hard limit</strong> — 6th device login block hoga
              </LimitationItem>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// PRICING CARD COMPONENT
// ============================================================

function PricingCard({
  plan,
  billingCycle,
  isCurrentPlan,
  onChoose,
  compact,
}: {
  plan: PricingPlan;
  billingCycle: BillingCycle;
  isCurrentPlan?: boolean;
  onChoose: () => void;
  compact?: boolean;
}) {
  const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice;
  const priceLabel = plan.tier === 'enterprise'
    ? `Rs. ${price.toLocaleString()}/branch`
    : plan.tier === 'lifetime'
    ? `Rs. ${LIFETIME_PLAN_PUBLIC_PRICE.toLocaleString()}`
    : `Rs. ${price.toLocaleString()}`;
  const period = plan.tier === 'lifetime' ? '/lifetime' : billingCycle === 'monthly' ? '/month' : '/year';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative rounded-xl border-2 p-5 flex flex-col ${
        plan.tier === 'lifetime'
          ? 'border-amber-500 bg-gradient-to-b from-amber-500/10 to-slate-950/50 shadow-[0_0_30px_rgba(245,158,11,0.15)]'
          : plan.popular
          ? 'border-brand bg-gradient-to-b from-brand/10 to-slate-950/50 md:scale-105 shadow-[0_0_30px_rgba(2,195,154,0.15)]'
          : 'border-slate-800 bg-slate-950/50'
      }`}
    >
      {plan.popular && plan.tier !== 'lifetime' && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="bg-brand text-[#050a15] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide whitespace-nowrap">
            Most Popular
          </span>
        </div>
      )}
      {plan.tier === 'lifetime' && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="bg-amber-500 text-slate-950 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wide whitespace-nowrap">
            Best Value
          </span>
        </div>
      )}
      {isCurrentPlan && (
        <div className="absolute -top-3 right-3">
          <span className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">
            Current Plan
          </span>
        </div>
      )}

      {/* Plan header */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          {plan.tier === 'starter' && <Sparkles className="h-5 w-5 text-slate-400" />}
          {plan.tier === 'pro' && <Zap className="h-5 w-5 text-brand" />}
          {plan.tier === 'enterprise' && <Building2 className="h-5 w-5 text-purple-400" />}
          {plan.tier === 'lifetime' && <Crown className="h-5 w-5 text-amber-400" />}
          <h3 className="text-lg font-bold text-slate-100">{plan.name}</h3>
        </div>
        <p className="text-[11px] text-slate-400 leading-snug">{plan.tagline}</p>
      </div>

      {/* Price */}
      <div className="mb-4">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-slate-100">{priceLabel}</span>
          <span className="text-xs text-slate-400">{period}</span>
        </div>
        {plan.tier === 'lifetime' ? (
          <p className="text-[10px] text-amber-400/80 mt-1">
            One-time payment · No recurring fees
          </p>
        ) : (
          <>
            <p className="text-[10px] text-slate-500 mt-1">
              Setup: Rs. {plan.setupFee.toLocaleString()} (one-time)
            </p>
            {billingCycle === 'yearly' && plan.tier !== 'enterprise' && (
              <p className="text-[10px] text-emerald-400 mt-0.5">
                2 mahine free! (Rs. {(plan.monthlyPrice * 12).toLocaleString()} ki jagah Rs. {plan.yearlyPrice.toLocaleString()})
              </p>
            )}
          </>
        )}
      </div>

      {/* CTA button */}
      <button
        onClick={onChoose}
        disabled={isCurrentPlan}
        className={`w-full py-2.5 rounded-lg text-sm font-bold mb-4 transition-all cursor-pointer ${
          isCurrentPlan
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
            : plan.tier === 'lifetime'
            ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 border border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.25)]'
            : plan.popular
            ? 'glow-btn text-[#050a15]'
            : 'bg-slate-800 text-slate-100 hover:bg-slate-700 border border-slate-700'
        }`}
      >
        {isCurrentPlan
          ? 'Current Plan'
          : plan.tier === 'enterprise' || plan.tier === 'lifetime'
          ? 'Contact Sales'
          : `Choose ${plan.name}`}
      </button>

      {/* Key features */}
      <div className="space-y-2 flex-1">
        <PlanFeature included={plan.features.posBilling} label="POS Billing + Inventory" />
        <PlanFeature included={plan.features.bulkProcessor} label="Bulk Medicine Processor" />
        <PlanFeature included={plan.features.aiAgentsHub} label="AI Agents Hub (Oracle, Audit, Stock, Expiry)" />
        <PlanFeature included={plan.features.aiFeaturesHub} label="AI Features Hub (OCR, Voice, Fraud, Forecast)" />
        <PlanFeature included={plan.features.aiStoreManager} label="AI Store Manager (4 roles)" />
        <div className="text-[10px] text-slate-500 pt-2 space-y-1">
          <p>Sellers: {plan.sellersIncluded === -1 ? 'Unlimited' : plan.sellersIncluded}</p>
          <p>AI Calls: {plan.aiCallsPerMonth === 0 ? 'None' : plan.aiCallsPerMonth === -1 ? 'Unlimited' : `${plan.aiCallsPerMonth}/month`}</p>
          <p>Devices: {plan.devicesPerBranch}/branch</p>
        </div>
      </div>
    </motion.div>
  );
}

function PlanFeature({ included, label }: { included: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      {included ? (
        <Check className="h-4 w-4 text-brand flex-shrink-0" />
      ) : (
        <X className="h-4 w-4 text-slate-600 flex-shrink-0" />
      )}
      <span className={included ? 'text-slate-200' : 'text-slate-600 line-through'}>{label}</span>
    </div>
  );
}

function FeatureRow({ label, values, custom }: { label: string; values: (boolean | string)[]; custom?: boolean }) {
  return (
    <tr className="hover:bg-slate-900/40 transition-colors border-b border-slate-800/30">
      <td className="py-2.5 pr-4 text-slate-300 text-[11px]">{label}</td>
      {values.map((v, i) => (
        <td key={i} className="text-center py-2.5 px-2">
          {custom ? (
            <span className={`text-[11px] font-medium ${i === 1 ? 'text-brand' : i === 2 ? 'text-amber-400' : 'text-slate-400'}`}>{v as string}</span>
          ) : v ? (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-brand/15">
              <Check className="h-3 w-3 text-brand" />
            </span>
          ) : (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-800/50">
              <X className="h-3 w-3 text-slate-600" />
            </span>
          )}
        </td>
      ))}
    </tr>
  );
}

function LimitationItem({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-amber-400 mt-0.5 flex-shrink-0">•</span>
      <span>{children}</span>
    </div>
  );
}
