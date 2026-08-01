'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Crown, Building2, CheckCircle, AlertTriangle, Loader2,
  Sparkles, IndianRupee, Bot, ShieldCheck, Info, Wallet
} from 'lucide-react';
import { getStoreAccounts } from '@/lib/pharma/store';
import {
  grantLifetimeAccess,
  LIFETIME_PLAN_PUBLIC_PRICE,
} from '@/lib/pharma/pricing';
import { logAuditEvent } from '@/lib/pharma/security';
import type { StoreAccount } from '@/lib/pharma/types';

interface LifetimeStoreEntry {
  account: StoreAccount;
  chargedAmount: number;
  aiLimit: number;
  grantedAt: string;
}

interface GrantResult {
  success: boolean;
  storeName?: string;
  accountId?: string;
  chargedAmount?: number;
  aiLimit?: number;
  grantedAt?: string;
  message: string;
}

export function GrantLifetimeView() {
  const [accounts, setAccounts] = useState<StoreAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [chargedAmount, setChargedAmount] = useState('');
  const [aiLimit, setAiLimit] = useState('500');
  const [granting, setGranting] = useState(false);
  const [grantResult, setGrantResult] = useState<GrantResult | null>(null);
  const [lifetimeStores, setLifetimeStores] = useState<LifetimeStoreEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Load accounts + filter (client-only because localStorage)
    const allAccounts = getStoreAccounts();
    // Filter OUT: dev accounts, platform admin accounts, AND accounts that
    // already have lifetime (we'll detect those via the plan localStorage key).
    const lifetimeIds = new Set<string>();
    for (const acct of allAccounts) {
      try {
        const raw = localStorage.getItem(`po_${acct.id}_plan`);
        if (raw) {
          const plan = JSON.parse(raw);
          if (plan?.tier === 'lifetime' && plan?.status === 'lifetime') {
            lifetimeIds.add(acct.id);
          }
        }
      } catch { /* ignore */ }
    }
    const eligible = allAccounts.filter(
      a => !a.is_dev_account && !a.is_platform_admin && !lifetimeIds.has(a.id)
    );
    setAccounts(eligible);
    refreshLifetimeStores();
    setHydrated(true);
  }, []);

  const refreshLifetimeStores = () => {
    const allAccounts = getStoreAccounts();
    const lifetime: LifetimeStoreEntry[] = [];
    for (const acct of allAccounts) {
      try {
        const raw = localStorage.getItem(`po_${acct.id}_plan`);
        if (raw) {
          const plan = JSON.parse(raw);
          if (plan?.tier === 'lifetime' && plan?.status === 'lifetime') {
            lifetime.push({
              account: acct,
              chargedAmount: plan.lifetimeChargedAmount || 0,
              aiLimit: plan.lifetimeAICallsPerMonth || 500,
              grantedAt: plan.lifetimeGrantedAt || '',
            });
          }
        }
      } catch { /* ignore */ }
    }
    // Sort: most-recently granted first
    lifetime.sort((a, b) => (b.grantedAt || '').localeCompare(a.grantedAt || ''));
    setLifetimeStores(lifetime);
  };

  const handleGrant = () => {
    if (!selectedAccountId || !chargedAmount) {
      setGrantResult({
        success: false,
        message: 'Store aur price dono enter karein.',
      });
      return;
    }
    const amount = Number(chargedAmount);
    if (isNaN(amount) || amount <= 0) {
      setGrantResult({
        success: false,
        message: 'Valid amount enter karein (0 se zyada).',
      });
      return;
    }
    const limit = Number(aiLimit) || 500;

    setGranting(true);
    setGrantResult(null);

    try {
      const plan = grantLifetimeAccess(selectedAccountId, amount, limit);
      if (plan) {
        const acct = accounts.find(a => a.id === selectedAccountId);
        logAuditEvent({
          actor_id: 'owner',
          actor_name: 'Owner',
          actor_role: 'owner',
          action: 'GRANT_LIFETIME_ACCESS',
          entity_type: 'store_account',
          entity_id: selectedAccountId,
          entity_name: acct?.store_name || '',
          notes: `Granted lifetime at Rs. ${amount.toLocaleString()}, AI limit ${limit}/month`,
        });
        const grantedAt = plan.lifetimeGrantedAt || new Date().toISOString();
        setGrantResult({
          success: true,
          storeName: acct?.store_name,
          accountId: selectedAccountId,
          chargedAmount: amount,
          aiLimit: limit,
          grantedAt,
          message: `Lifetime access granted! Charged: Rs. ${amount.toLocaleString()}. AI limit: ${limit}/month.`,
        });
        // Refresh the lifetime stores list & re-filter eligible accounts
        refreshLifetimeStores();
        // Remove the granted account from the eligible dropdown
        setAccounts(prev => prev.filter(a => a.id !== selectedAccountId));
        // Reset form
        setSelectedAccountId('');
        setChargedAmount('');
        setAiLimit('500');
      } else {
        setGrantResult({
          success: false,
          message: 'Store account nahi mila ya grant nahi ho saka. Check karein account ID valid hai.',
        });
      }
    } catch (err: any) {
      setGrantResult({
        success: false,
        message: err?.message || 'Error granting lifetime. Dobara try karein.',
      });
    } finally {
      setGranting(false);
    }
  };

  const formatTimestamp = (iso: string) => {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleString('en-PK', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* ============================================================
            HEADER
        ============================================================ */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-950 p-6"
        >
          {/* Decorative glow */}
          <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-amber-400/5 blur-3xl" />

          <div className="relative flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/30">
              <Crown className="h-7 w-7 text-amber-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-50">Grant Lifetime Access</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/40 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  <ShieldCheck className="h-3 w-3" />
                  Owner Only
                </span>
              </div>
              <p className="mt-1.5 text-sm text-slate-400">
                Owner-only panel — manually grant lifetime access to a store at a negotiated price.
              </p>
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <p className="text-xs text-amber-200/90 leading-relaxed">
                  Public list price is{' '}
                  <span className="font-bold text-amber-300">
                    Rs. {LIFETIME_PLAN_PUBLIC_PRICE.toLocaleString()}
                  </span>
                  . Yahan aap actual negotiated price enter karein (e.g., 100,000).
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ============================================================
            FORM CARD
        ============================================================ */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6"
        >
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Building2 className="h-4 w-4 text-amber-400" />
            Grant Lifetime to a Store
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Select a store, enter the agreed price, and confirm. This action is permanent.
          </p>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {/* Store selector */}
            <div className="md:col-span-2">
              <label htmlFor="store-select" className="block text-xs font-medium text-slate-300 mb-1.5">
                Store Account <span className="text-amber-400">*</span>
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <select
                  id="store-select"
                  value={selectedAccountId}
                  onChange={e => setSelectedAccountId(e.target.value)}
                  disabled={granting}
                  className="w-full appearance-none rounded-lg border border-slate-700 bg-slate-950/70 pl-10 pr-9 py-2.5 text-sm text-slate-200 outline-none transition-colors focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/30 disabled:opacity-60"
                >
                  <option value="">
                    {hydrated
                      ? accounts.length === 0
                        ? '— No eligible stores available —'
                        : '— Select a store —'
                      : 'Loading stores…'}
                  </option>
                  {accounts.map(acct => (
                    <option key={acct.id} value={acct.id}>
                      {acct.store_name} ({acct.owner_name}) — {acct.id}
                    </option>
                  ))}
                </select>
                <svg
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                >
                  <path d="M6 8l4 4 4-4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Dev aur platform-admin accounts filter ho gaye hain (unlimited access already hai).
              </p>
            </div>

            {/* Final agreed price */}
            <div>
              <label htmlFor="price-input" className="block text-xs font-medium text-slate-300 mb-1.5">
                Final Agreed Price (PKR) <span className="text-amber-400">*</span>
              </label>
              <div className="relative">
                <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="price-input"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1000}
                  value={chargedAmount}
                  onChange={e => setChargedAmount(e.target.value)}
                  placeholder="e.g., 100000"
                  disabled={granting}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/70 pl-10 pr-3 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 outline-none transition-colors focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/30 disabled:opacity-60"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Yeh amount store ki invoice par dikhega. Public 150k list price se koi lena-dena nahi.
              </p>
            </div>

            {/* AI limit */}
            <div>
              <label htmlFor="ai-input" className="block text-xs font-medium text-slate-300 mb-1.5">
                AI Calls / Month Limit
              </label>
              <div className="relative">
                <Bot className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="ai-input"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={50}
                  value={aiLimit}
                  onChange={e => setAiLimit(e.target.value)}
                  disabled={granting}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950/70 pl-10 pr-3 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 outline-none transition-colors focus:border-amber-500/60 focus:ring-1 focus:ring-amber-500/30 disabled:opacity-60"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Default 500 AI calls/month. Owner is value change kar sakta hai (e.g., 300 ya 700).
              </p>
            </div>
          </div>

          {/* Grant button */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
            <button
              onClick={handleGrant}
              disabled={granting || !selectedAccountId || !chargedAmount}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-900/30 transition-all hover:from-amber-400 hover:to-amber-500 hover:shadow-amber-500/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              {granting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Granting…
                </>
              ) : (
                <>
                  <Crown className="h-4 w-4" />
                  Grant Lifetime Access
                </>
              )}
            </button>
            <p className="text-[11px] text-slate-500 sm:self-center">
              Action audit log mein record hoga. Permanent — undo nahi hota.
            </p>
          </div>

          {/* ============================================================
              RESULT CARD
          ============================================================ */}
          {grantResult && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={
                'mt-5 rounded-xl border p-4 ' +
                (grantResult.success
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-red-500/40 bg-red-500/10')
              }
            >
              {grantResult.success ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-emerald-300">
                        Lifetime Access Granted
                      </h3>
                      <p className="text-xs text-emerald-200/80">
                        {grantResult.message}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-3">
                    <div className="rounded-lg bg-slate-950/50 border border-slate-800 px-3 py-2">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">Store</p>
                      <p className="text-sm font-semibold text-slate-100 truncate">
                        {grantResult.storeName || '—'}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 truncate">
                        {grantResult.accountId}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-950/50 border border-slate-800 px-3 py-2">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">Charged Amount</p>
                      <p className="text-sm font-semibold text-amber-300">
                        Rs. {(grantResult.chargedAmount || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-950/50 border border-slate-800 px-3 py-2">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500">AI Limit</p>
                      <p className="text-sm font-semibold text-slate-100">
                        {grantResult.aiLimit || 500}/month
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-emerald-200/70">
                    <Sparkles className="h-3.5 w-3.5" />
                    Lifetime access granted at {formatTimestamp(grantResult.grantedAt || '')}
                  </div>

                  <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <p className="text-[11px] text-amber-200/90 leading-relaxed">
                      Is store ka account ab permanently unlock ho gaya. Monthly billing rukk gayi.
                      Jab is store ka Owner login karega, usay lifetime badge dikhega.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                  <div>
                    <h3 className="text-sm font-bold text-red-300">Grant Failed</h3>
                    <p className="text-xs text-red-200/80">{grantResult.message}</p>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>

        {/* ============================================================
            ALREADY LIFETIME STORES LIST
        ============================================================ */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                <Crown className="h-4 w-4 text-amber-400" />
                Already Lifetime Stores
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Stores that already have lifetime access. Lifetime is permanent — revoke not supported.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-xs font-medium text-amber-300">
              <Wallet className="h-3.5 w-3.5" />
              {lifetimeStores.length} store{lifetimeStores.length === 1 ? '' : 's'}
            </div>
          </div>

          <div className="mt-4">
            {!hydrated ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading lifetime stores…
              </div>
            ) : lifetimeStores.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/40 px-4 py-10 text-center">
                <Crown className="mx-auto h-8 w-8 text-slate-700" />
                <p className="mt-2 text-sm font-medium text-slate-400">
                  Abhi tak koi store lifetime par nahi hai
                </p>
                <p className="text-xs text-slate-600">
                  Upar form se grant karein — yahan list appear ho jayegi.
                </p>
              </div>
            ) : (
              <div className="max-h-96 overflow-y-auto pr-1 custom-scrollbar space-y-3">
                {lifetimeStores.map(({ account, chargedAmount: amt, aiLimit: lim, grantedAt }) => (
                  <div
                    key={account.id}
                    className="rounded-xl border border-amber-500/20 bg-gradient-to-r from-amber-950/20 to-slate-950/30 p-4 transition-colors hover:border-amber-500/40"
                  >
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 border border-amber-500/30">
                          <Building2 className="h-5 w-5 text-amber-400" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-semibold text-slate-100 truncate">
                              {account.store_name}
                            </h3>
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/40 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-300">
                              <Crown className="h-2.5 w-2.5" />
                              Lifetime
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Owner: <span className="text-slate-400">{account.owner_name}</span>
                            {account.owner_phone ? ` · ${account.owner_phone}` : ''}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-slate-600 truncate">
                            {account.id}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <div className="rounded-md bg-slate-950/40 border border-slate-800 px-2.5 py-1.5">
                        <p className="text-[9px] uppercase tracking-wider text-slate-500">Charged</p>
                        <p className="text-xs font-semibold text-amber-300">
                          Rs. {amt.toLocaleString()}
                        </p>
                      </div>
                      <div className="rounded-md bg-slate-950/40 border border-slate-800 px-2.5 py-1.5">
                        <p className="text-[9px] uppercase tracking-wider text-slate-500">AI Limit</p>
                        <p className="text-xs font-semibold text-slate-200">{lim}/mo</p>
                      </div>
                      <div className="rounded-md bg-slate-950/40 border border-slate-800 px-2.5 py-1.5">
                        <p className="text-[9px] uppercase tracking-wider text-slate-500">Granted</p>
                        <p className="text-[11px] font-medium text-slate-300" title={grantedAt}>
                          {formatTimestamp(grantedAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Footer note */}
        <p className="text-center text-[11px] text-slate-600">
          PharmaOS · Lifetime Access is permanent and recorded in the audit trail.
        </p>
      </div>
    </div>
  );
}

export default GrantLifetimeView;
