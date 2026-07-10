'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CreditCard, Upload, Check, X, Info, AlertTriangle, Loader2,
  Smartphone, FileText, Clock, ShieldCheck
} from 'lucide-react';
import { PRICING_PLANS, getPlan, PlanTier, BillingCycle, getAccountPlan } from '@/lib/pharma/pricing';

interface PaymentRequestViewProps {
  accountId: string;
  onPaymentSubmitted?: () => void;
  /** Pre-selected plan tier (from Pricing page "Choose [Plan]" button) */
  initialTier?: PlanTier;
  /** Pre-selected billing cycle (from Pricing page Monthly/Yearly toggle) */
  initialBillingCycle?: BillingCycle;
  /** When true, hides the plan selector (plan was chosen on Pricing page) */
  hidePlanSelector?: boolean;
}

export function PaymentRequestView({ accountId, onPaymentSubmitted, initialTier, initialBillingCycle, hidePlanSelector }: PaymentRequestViewProps) {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(initialBillingCycle || 'monthly');
  const [selectedTier, setSelectedTier] = useState<PlanTier>(initialTier || 'pro');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [screenshotData, setScreenshotData] = useState<string | null>(null);
  const [screenshotName, setScreenshotName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; requestId?: string } | null>(null);

  const plan = getPlan(selectedTier);
  const amount = billingCycle === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
  const totalAmount = amount + plan.setupFee;

  // Pre-fill customer name from account
  useEffect(() => {
    const acctPlan = getAccountPlan();
    if (acctPlan) {
      // Try to get owner name from localStorage
      try {
        const accounts = JSON.parse(localStorage.getItem('po_store_accounts') || '[]');
        const current = accounts.find((a: any) => a.id === accountId);
        if (current) {
          setCustomerName(current.owner_name || '');
          setCustomerEmail(current.owner_email || '');
          setCustomerPhone(current.owner_phone || '');
        }
      } catch {
        // ignore
      }
    }
  }, [accountId]);

  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setScreenshotData(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!customerName.trim()) {
      setResult({ success: false, message: 'Customer name is required' });
      return;
    }
    if (!transactionId.trim()) {
      setResult({ success: false, message: 'Transaction ID is required' });
      return;
    }
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch('/api/payments/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          account_id: accountId,
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          plan_tier: selectedTier,
          billing_cycle: billingCycle,
          easypaisa_account: '0300-1234567',
          transaction_id: transactionId,
          screenshot_data: screenshotData,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setResult({
          success: true,
          message: `Payment request submitted successfully! Amount: Rs. ${json.amount.toLocaleString()}. Admin will verify within 24 hours.`,
          requestId: json.request_id,
        });
        onPaymentSubmitted?.();
      } else {
        setResult({ success: false, message: json.error || 'Submission failed' });
      }
    } catch (err: any) {
      setResult({ success: false, message: err.message || 'Network error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold text-slate-100 flex items-center justify-center gap-2">
          <CreditCard className="h-6 w-6 text-brand" />
          Renew Plan — Easypaisa Payment
        </h1>
        <p className="text-sm text-slate-400">
          Easypaisa se payment karein, Transaction ID + screenshot upload karein, admin verify karega.
        </p>
      </div>

      {/* Step 1: Easypaisa Account Info */}
      <div className="immersive-card rounded-xl p-5 border-brand/30">
        <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
          <Smartphone className="h-4 w-4 text-brand" />
          Step 1: Easypaisa Payment
        </h3>
        <div className="bg-brand/10 border border-brand/30 rounded-lg p-4 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400">Easypaisa Account:</span>
            <span className="text-lg font-bold text-brand font-mono">0300-1234567</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400">Account Title:</span>
            <span className="text-sm text-slate-200">PharmaOS Official</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400">Amount to Send:</span>
            <span className="text-lg font-bold text-amber-400">Rs. {totalAmount.toLocaleString()}</span>
          </div>
        </div>
        <p className="text-[10px] text-slate-500 mt-2">
          ⚠️ Easypaisa app se exact amount bhejein. Transaction ID screenshot save karein.
        </p>
      </div>

      {/* Step 2: Select Plan (hidden when plan was pre-selected from Pricing page) */}
      {!hidePlanSelector && (
      <div className="immersive-card rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
          <FileText className="h-4 w-4 text-brand" />
          Step 2: Select Plan
        </h3>
        {/* Billing cycle toggle */}
        <div className="flex items-center justify-center gap-4 mb-4">
          <span className={`text-xs ${billingCycle === 'monthly' ? 'text-brand font-bold' : 'text-slate-400'}`}>Monthly</span>
          <button
            onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
            className="relative w-12 h-6 rounded-full bg-slate-800 border border-slate-700 cursor-pointer"
          >
            <motion.div
              className="absolute top-0.5 w-5 h-5 rounded-full bg-brand"
              animate={{ left: billingCycle === 'monthly' ? '2px' : '28px' }}
            />
          </button>
          <span className={`text-xs ${billingCycle === 'yearly' ? 'text-brand font-bold' : 'text-slate-400'}`}>Yearly (2 months free)</span>
        </div>
        {/* Plan selector */}
        <div className="grid grid-cols-3 gap-2">
          {PRICING_PLANS.map(p => (
            <button
              key={p.tier}
              onClick={() => setSelectedTier(p.tier)}
              className={`rounded-lg border-2 p-3 text-center transition-all cursor-pointer ${
                selectedTier === p.tier
                  ? 'border-brand bg-brand/10'
                  : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
              }`}
            >
              <div className="text-sm font-bold text-slate-100">{p.name}</div>
              <div className="text-xs text-brand font-mono mt-1">
                Rs. {(billingCycle === 'yearly' ? p.yearlyPrice : p.monthlyPrice).toLocaleString()}
              </div>
              {p.popular && <div className="text-[9px] text-amber-400 mt-1">Most Popular</div>}
            </button>
          ))}
        </div>
        {/* Amount breakdown */}
        <div className="mt-4 bg-slate-950/60 rounded-lg p-3 space-y-1 text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Plan ({billingCycle})</span>
            <span>Rs. {amount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Setup Fee (one-time)</span>
            <span>Rs. {plan.setupFee.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-brand font-bold pt-1 border-t border-slate-800">
            <span>Total Payable</span>
            <span>Rs. {totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>
      )}

      {/* When plan was pre-selected from Pricing page, show a summary banner */}
      {hidePlanSelector && (
        <div className="immersive-card rounded-xl p-4 border-brand/40 bg-brand/5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="text-xs text-slate-400">Selected Plan:</span>
              <span className="ml-2 text-sm font-bold text-brand uppercase">{selectedTier}</span>
              <span className="ml-2 text-xs text-slate-400">({billingCycle})</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400">Total:</span>
              <span className="ml-2 text-sm font-bold text-amber-400">Rs. {totalAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Customer Info + Transaction Details */}
      <div className="immersive-card rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-brand" />
          Step 3: Payment Details
        </h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-slate-400 uppercase font-mono">Customer Name *</label>
              <input
                type="text"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                placeholder="Your name"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 uppercase font-mono">Phone</label>
              <input
                type="text"
                value={customerPhone}
                onChange={e => setCustomerPhone(e.target.value)}
                placeholder="0300-XXXXXXX"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-mono">Email</label>
            <input
              type="email"
              value={customerEmail}
              onChange={e => setCustomerEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-mono">Easypaisa Transaction ID *</label>
            <input
              type="text"
              value={transactionId}
              onChange={e => setTransactionId(e.target.value)}
              placeholder="e.g. EP123456789"
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2.5 rounded-lg text-sm focus:outline-none focus:border-brand font-mono"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Easypaisa SMS se Transaction ID copy karein
            </p>
          </div>
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-mono">Payment Screenshot</label>
            <div className="flex items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={handleScreenshotUpload}
                className="hidden"
                id="screenshot-upload"
              />
              <button
                onClick={() => document.getElementById('screenshot-upload')?.click()}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" /> Upload Screenshot
              </button>
              {screenshotName && (
                <span className="text-xs text-brand flex items-center gap-1">
                  <Check className="h-3 w-3" /> {screenshotName}
                </span>
              )}
            </div>
            {screenshotData && (
              <img src={screenshotData} alt="Payment screenshot" className="mt-2 max-h-32 rounded-lg border border-slate-800" />
            )}
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="w-full glow-btn py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
          </>
        ) : (
          <>
            <Check className="h-4 w-4" /> Submit Payment Request (Rs. {totalAmount.toLocaleString()})
          </>
        )}
      </button>

      {/* Result */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-lg p-4 border ${
            result.success
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
              : 'bg-red-500/10 border-red-500/40 text-red-300'
          }`}
        >
          <div className="flex items-start gap-2">
            {result.success ? <Check className="h-4 w-4 mt-0.5" /> : <AlertTriangle className="h-4 w-4 mt-0.5" />}
            <div>
              <p className="text-sm font-medium">{result.message}</p>
              {result.requestId && (
                <p className="text-[10px] mt-1 opacity-70">Request ID: {result.requestId}</p>
              )}
              {result.success && (
                <p className="text-[10px] mt-1 opacity-70 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Admin 24 ghante ke andar verify karega. Status pending rahega tab tak.
                </p>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
