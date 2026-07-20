'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, Send, Lock, ShieldCheck, RefreshCw,
  User, Sparkles, FileText, Check, X, ShoppingCart,
  TrendingUp, Package, Calendar, Info, AlertCircle,
  Stethoscope, FlaskConical, Pill, Briefcase
} from 'lucide-react';
import { authFetch, authFetchStream } from '@/lib/pharma/api-client';
import { resilientStream } from '@/lib/pharma/resilient-stream';
import { isAMCActive } from '@/lib/pharma/security';
import {
  getSalesForActiveBranch as getSales, getMedicinesForActiveBranch as getMedicines, getExpensesForActiveBranch as getExpenses, getSellersForActiveBranch as getSellers,
  getReturnsForActiveBranch as getReturns, getExpiryAlerts, getProfile, getInventoryForActiveBranch as getInventory, getInventorySummaryForActiveBranch as getInventorySummary
} from '@/lib/pharma/store';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  purchaseOrder?: any; // attached draft PO if action was 'draft_purchase_order'
}

type ManagerRole = 'manager' | 'doctor' | 'researcher' | 'pharmacist';

const ROLE_CONFIG: Record<ManagerRole, {
  label: string;
  icon: typeof Briefcase;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  description: string;
  placeholder: string;
}> = {
  manager: {
    label: 'Manager',
    icon: Briefcase,
    color: 'amber',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/30',
    textColor: 'text-amber-400',
    description: 'Business insights, sales, stock, procurement',
    placeholder: "Apne store ki sales, stock, profit ya purchase order ke baare mein poochein...",
  },
  doctor: {
    label: 'Doctor',
    icon: Stethoscope,
    color: 'red',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
    textColor: 'text-red-400',
    description: 'Clinical advice, drug interactions, dosage',
    placeholder: 'Medicine interactions, dosage, contraindications, ya patient safety ke baare mein poochein...',
  },
  researcher: {
    label: 'Researcher',
    icon: FlaskConical,
    color: 'sky',
    bgColor: 'bg-sky-500/10',
    borderColor: 'border-sky-500/30',
    textColor: 'text-sky-400',
    description: 'Pharmacoeconomics, evidence, market analysis',
    placeholder: 'Market trends, pharmacoeconomics, regulatory ya research questions poochein...',
  },
  pharmacist: {
    label: 'Pharmacist',
    icon: Pill,
    color: 'brand',
    bgColor: 'bg-brand/10',
    borderColor: 'border-brand/30',
    textColor: 'text-brand',
    description: 'OTC advice, patient counseling, dispensing',
    placeholder: 'OTC recommendations, patient counseling, ya dispensing questions poochein...',
  },
};

const QUICK_SUGGESTIONS_BY_ROLE: Record<ManagerRole, Array<{ label: string; icon: typeof TrendingUp }>> = {
  manager: [
    { label: 'Pichle mahine ki progress', icon: TrendingUp },
    { label: 'Kitna stock hai', icon: Package },
    { label: 'Kia expiry qareeb hai', icon: Calendar },
    { label: 'Purchase order banao', icon: ShoppingCart },
    { label: 'Seller report dikhao', icon: User },
    { label: 'Aaj ki sales', icon: TrendingUp },
  ],
  doctor: [
    { label: 'Amoxicillin + warfarin interaction?', icon: Stethoscope },
    { label: 'Pediatric paracetamol dosing', icon: Stethoscope },
    { label: 'Pregnancy category drugs', icon: Stethoscope },
    { label: 'Metformin renal dosing', icon: Stethoscope },
    { label: 'Antibiotic stewardship tips', icon: Stethoscope },
    { label: 'Hypertension first-line therapy', icon: Stethoscope },
  ],
  researcher: [
    { label: 'Generic vs brand cost analysis', icon: FlaskConical },
    { label: 'Flu season demand forecast', icon: FlaskConical },
    { label: 'DRAP Schedule H compliance', icon: FlaskConical },
    { label: 'Biosimilar market trends', icon: FlaskConical },
    { label: 'Top 10 profitable drug classes', icon: FlaskConical },
    { label: 'Cold chain storage guidelines', icon: FlaskConical },
  ],
  pharmacist: [
    { label: 'Dry cough OTC recommendation', icon: Pill },
    { label: 'Acne treatment OTC', icon: Pill },
    { label: 'Stomach ulcer counseling', icon: Pill },
    { label: 'Inhaler technique guide', icon: Pill },
    { label: 'Iron supplement advice', icon: Pill },
    { label: 'Diabetes foot care tips', icon: Pill },
  ],
};

const PO_KEYWORDS = [
  'purchase order', 'banao', 'reorder', 'stock order', 'po banao',
  'po draft', 'draft po', 'procurement',
];

function isPORequest(query: string): boolean {
  const q = query.toLowerCase();
  return PO_KEYWORDS.some(k => q.includes(k));
}

function buildStoreData() {
  // CRITICAL: Keep payload SMALL for fast AI responses (under 20 seconds).
  // Previously sent 200 full medicine objects + 100 sale objects + full inventory
  // = 50KB+ payload that slowed down the API call and caused timeouts.
  // Now we only send the pre-calculated summary + minimal raw data.
  const invSummary = getInventorySummary();
  const inventory = getInventory();
  const sales = getSales();
  const expenses = getExpenses();

  const totalRevenue = sales.reduce((s, sa) => s + (Number(sa.total_amount) || 0), 0);
  const totalExpenses = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);

  return {
    profile: getProfile(),
    // Only send last 5 sales (not 100) — enough for context, keeps payload small
    sales: sales.slice(0, 5).map(s => ({
      invoice: s.invoice_number,
      total: s.total_amount,
      items: s.items?.length || 0,
      date: s.sale_date?.slice(0, 10),
    })),
    // DON'T send 200 medicine objects — the API route only needs to count them
    // The summary already has all the counts and values pre-calculated
    medicineCount: invSummary.total_catalog,
    // Only send inventory medicine IDs (not full objects) — for actively-stocked filter
    // PERF: Removed inventoryMedIds — server route doesn't use it, and it was
    // sending thousands of IDs in the payload unnecessarily.
    // Send only actively-stocked medicine names + key details (not 200 full objects)
    stockedMedicines: invSummary.low_stock_medicines.slice(0, 20).map(m => ({
      name: m.name,
      stock: m.total_stock,
      price: m.sale_price,
      expiry: m.nearest_expiry,
    })),
    expenses: expenses.slice(0, 10).map(e => ({ category: e.category, amount: e.amount })),
    sellers: getSellers().map(s => ({ name: s.full_name, code: s.seller_code, role: s.role })),
    returns: getReturns().slice(0, 5).map(r => ({ reason: r.reason, amount: r.refund_amount || r.amount })),
    expiryAlerts: getExpiryAlerts().slice(0, 5),
    // Pre-calculated summary (same as getInventorySummary)
    summary: {
      total_catalog: invSummary.total_catalog,
      actively_stocked: invSummary.actively_stocked,
      in_stock: invSummary.in_stock,
      low_stock: invSummary.low_stock,
      out_of_stock: invSummary.out_of_stock,
      total_stock_value_at_cost: invSummary.total_inventory_value,
      expiring_soon: invSummary.expiring_soon,
      total_revenue: totalRevenue,
      total_expenses: totalExpenses,
      net_profit: totalRevenue - totalExpenses,
      total_sales: sales.length,
    },
  };
}

function saveDraftPO(po: any): void {
  if (typeof window === 'undefined') return;
  try {
    // CRITICAL: Account-scoped key to prevent cross-account PO leakage
    const acctId = window.localStorage.getItem('po_active_account') || 'no-acct';
    const storageKey = `po_draft_purchase_orders_${acctId}`;
    const existing = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
    const entry = {
      id: `po-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      created_at: new Date().toISOString(),
      status: 'draft',
      po,
    };
    existing.unshift(entry);
    window.localStorage.setItem(storageKey, JSON.stringify(existing));
    window.dispatchEvent(new Event('po-draft-po-updated'));
  } catch (e) {
    console.error('Failed to save draft PO', e);
  }
}

function rejectDraftPO(): void {
  // Simply discards — no save
}

export function StoreManagerView({ userRole }: { userRole: 'admin' | 'owner' | 'seller' }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [amcLocked, setAmcLocked] = useState(false);
  const [pendingPO, setPendingPO] = useState<any | null>(null);
  const [pendingPOResponse, setPendingPOResponse] = useState<string>('');
  const [activeRole, setActiveRole] = useState<ManagerRole>('manager');
  const [language, setLanguage] = useState<'english' | 'roman_urdu'>('roman_urdu');
  const [progress, setProgress] = useState<{ msg: string; percent: number } | null>(null);
  const [resumeAvailable, setResumeAvailable] = useState<{ sessionId: string; partialText: string } | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setAmcLocked(!isAMCActive());
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // ---- Access control ----
  if (userRole !== 'owner') {
    return (
      <div className="space-y-4 animate-fade-in">
        <div className="immersive-card rounded-xl p-10 text-center">
          <div className="bg-red-500/10 border border-red-500/30 rounded-full p-5 w-fit mx-auto mb-4">
            <Lock className="h-10 w-10 text-red-400" />
          </div>
          <h2 className="text-lg font-bold text-slate-100 mb-2">Access Denied — Owner only</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            The AI Store Manager is restricted to the pharmacy Owner. Please sign out and log in through the
            <span className="text-amber-400 font-semibold"> Owner Portal</span> to access this co-pilot.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 bg-slate-950/60 border border-slate-800 px-3 py-1.5 rounded-lg text-[10px] text-slate-500 font-mono">
            <ShieldCheck className="h-3 w-3 text-amber-400" />
            Current role: <span className="text-amber-400 font-bold uppercase">{userRole}</span>
          </div>
        </div>
      </div>
    );
  }

  const handleSend = async (overrideInput?: string) => {
    const query = (overrideInput ?? input).trim();
    if (!query || loading) return;

    setInput('');
    const userMsg: ChatMessage = { role: 'user', content: query };
    setMessages(prev => [...prev, userMsg]);

    // Decide action
    const action: 'query' | 'draft_purchase_order' = isPORequest(query)
      ? 'draft_purchase_order'
      : 'query';

    setLoading(true);
    try {
      const storeData = buildStoreData();
      const conversationHistory = messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content,
      }));

      // ── RESILIENT STREAMING PATH for Q&A mode ──
      // Uses resilientStream: auto-save every 2s, auto-retry on network error,
      // resume from checkpoint, partial response delivery.
      // The agent NEVER stops mid-response — network issues auto-retry.
      if (action === 'query') {
        const sessionId = `store-manager-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        setProgress({ msg: 'Generating response...', percent: 0 });
        setResumeAvailable(null);

        // Add an empty assistant message that we'll update as chunks arrive
        setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

        await resilientStream(
          '/api/pharma/store-manager',
          { query, conversationHistory, storeData, action, role: activeRole, language },
          sessionId,
          {
            onChunk: (accumulated) => {
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  role: 'assistant',
                  content: accumulated,
                };
                return updated;
              });
            },
            onProgress: (msg, percent) => {
              setProgress({ msg, percent: percent ?? 0 });
            },
            onError: (err) => {
              console.warn('[Agent Error]', err);
              // Show friendly error message to user instead of silent failure
              setMessages(prev => {
                const updated = [...prev];
                if (updated.length > 0 && updated[updated.length - 1].role === 'assistant' && !updated[updated.length - 1].content) {
                  updated[updated.length - 1] = {
                    role: 'assistant',
                    content: `⚠️ Network issue ya AI timeout ho gaya. Dobara try karein — ager masla jari rahe to 30 second wait karein phir retry karein.`,
                  };
                }
                return updated;
              });
              setProgress(null);
            },
            onResumeAvailable: (sid, partialText) => {
              setResumeAvailable({ sessionId: sid, partialText });
            },
            onComplete: (finalText) => {
              setProgress(null);
              setResumeAvailable(null);
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  role: 'assistant',
                  content: finalText,
                };
                return updated;
              });
            },
          }
        );
      } else {
        // ── NON-STREAMING PATH for PO draft mode (needs JSON response) ──
        const res = await authFetch('/api/pharma/store-manager', {
          method: 'POST',
          body: JSON.stringify({
            query,
            conversationHistory,
            storeData,
            action,
            role: activeRole,
            language,
          }),
        });
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          const text = await res.text();
          throw new Error(`Server returned non-JSON response (${res.status}). ${text.substring(0, 100)}`);
        }
        const json = await res.json();
        if (!json.success) {
          throw new Error(json.error || 'Store manager request failed');
        }

        const result = json.result;

        if (result && typeof result === 'object') {
          setPendingPO(result);
          setPendingPOResponse(
            `I've drafted a purchase order based on your request and live store data. ` +
            `Please review the items below and approve to save it as a draft PO. ` +
            `Estimated total: PKR ${(result.estimated_grand_total || 0).toLocaleString()}.`
          );
          setMessages(prev => [
            ...prev,
            {
              role: 'assistant',
              content: `I've drafted a purchase order for you. Review the draft card below.`,
              purchaseOrder: result,
            },
          ]);
        } else {
          const content = typeof result === 'string'
            ? result
            : JSON.stringify(result, null, 2);
          setMessages(prev => [...prev, { role: 'assistant', content }]);
        }
      }
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `Sorry, I encountered an error: ${err.message || 'Unknown error'}. Please try again.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprovePO = () => {
    if (!pendingPO) return;
    saveDraftPO(pendingPO);
    setMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        content: `✅ Purchase order approved and saved as a draft. You can review all draft POs in your procurement folder. Supplier: ${pendingPO.supplier_name || 'TBD'}, Items: ${pendingPO.items?.length || 0}, Total: PKR ${(pendingPO.estimated_grand_total || 0).toLocaleString()}.`,
      },
    ]);
    setPendingPO(null);
    setPendingPOResponse('');
  };

  const handleRejectPO = () => {
    rejectDraftPO();
    setMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        content: `❌ Purchase order draft rejected. Let me know if you'd like to adjust quantities, change suppliers, or draft a different PO.`,
      },
    ]);
    setPendingPO(null);
    setPendingPOResponse('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="space-y-4 animate-fade-in relative">
      {/* AMC Lock Overlay */}
      <AnimatePresence>
        {amcLocked && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-md rounded-xl flex items-center justify-center"
          >
            <div className="text-center max-w-sm p-6">
              <div className="bg-red-500/10 border border-red-500/30 rounded-full p-4 w-fit mx-auto mb-4">
                <Lock className="h-8 w-8 text-red-400" />
              </div>
              <h3 className="text-base font-bold text-slate-100 mb-2">AMC Expired</h3>
              <p className="text-xs text-slate-400 mb-4">
                The AI Store Manager requires an active Annual Maintenance Contract. Renew your subscription to continue.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header with Role Selector */}
      <div className="bg-gradient-to-r from-amber-500/10 via-slate-950/70 to-slate-950/40 border border-amber-500/25 rounded-xl p-5">
        <div className="flex items-center gap-4 mb-4">
          <div className="bg-amber-500/10 p-3 rounded-xl text-amber-400 border border-amber-500/20 animate-pulse-glow">
            <Bot className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              AI Store Manager
              <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded font-mono">
                OWNER SUITE
              </span>
            </h2>
            <p className="text-xs text-slate-400">4 professional AI roles — select an expert and ask anything</p>
          </div>
          <Sparkles className="h-5 w-5 text-amber-400 animate-pulse" />
        </div>

        {/* Language + Role Selectors */}
        <div className="flex flex-col sm:flex-row gap-3 mb-3">
          {/* Language Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-slate-500 font-mono uppercase tracking-wider whitespace-nowrap">Language:</span>
            <div className="flex gap-1 p-0.5 bg-slate-950/60 rounded-lg border border-slate-800">
              <button
                onClick={() => setLanguage('english')}
                className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${language === 'english' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'}`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage('roman_urdu')}
                className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${language === 'roman_urdu' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Roman Urdu
              </button>
            </div>
          </div>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {(Object.keys(ROLE_CONFIG) as ManagerRole[]).map(r => {
            const cfg = ROLE_CONFIG[r];
            const Icon = cfg.icon;
            const isActive = activeRole === r;
            return (
              <button
                key={r}
                onClick={() => { setActiveRole(r); setMessages([]); }}
                className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                  isActive
                    ? `${cfg.bgColor} ${cfg.borderColor} ${cfg.textColor}`
                    : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="h-4 w-4" />
                  <span className="text-xs font-bold uppercase tracking-wide">{cfg.label}</span>
                </div>
                <p className="text-[9px] leading-tight opacity-80">{cfg.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Security Notice */}
      <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3 flex items-start gap-3">
        <ShieldCheck className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="text-[11px] text-amber-300/90">
          <span className="font-bold">Security notice:</span> AI Store Manager is read-only + draft-generation only.
          It cannot delete, modify prices, or process transactions. All purchase orders require explicit owner approval.
        </p>
      </div>

      {/* Chat container */}
      <div className="immersive-card rounded-xl flex flex-col" style={{ height: '600px' }}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && !loading && (
            <div className="text-center py-12 text-slate-500 text-xs">
              {(() => {
                const cfg = ROLE_CONFIG[activeRole];
                const Icon = cfg.icon;
                return <Icon className={`h-12 w-12 mx-auto mb-3 opacity-50 ${cfg.textColor}`} />;
              })()}
              <p className="text-sm font-semibold text-slate-300 mb-1">
                Salam! Main aap ka AI {ROLE_CONFIG[activeRole].label} hoon
              </p>
              <p className="text-xs text-slate-400">{ROLE_CONFIG[activeRole].description} — kuch bhi poochein.</p>
              <div className="mt-4 inline-flex items-center gap-1.5 text-[10px] text-slate-500">
                <Info className="h-3 w-3" />
                Try a quick suggestion below
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] rounded-lg p-3 text-xs ${
                msg.role === 'user'
                  ? 'bg-brand text-[#050a15] font-medium'
                  : 'bg-slate-950/60 border border-slate-800/50 text-slate-200'
              }`}>
                {msg.role === 'assistant' && (
                  <div className={`flex items-center gap-1.5 mb-1.5 text-[10px] font-mono uppercase ${ROLE_CONFIG[activeRole].textColor}`}>
                    {(() => { const RIcon = ROLE_CONFIG[activeRole].icon; return <RIcon className="h-3 w-3" />; })()} {ROLE_CONFIG[activeRole].label}
                  </div>
                )}
                {msg.role === 'assistant' ? (
                  <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                ) : (
                  msg.content
                )}

                {/* Inline PO preview if attached */}
                {msg.purchaseOrder && (
                  <div className="mt-3 bg-slate-950/80 border border-amber-500/30 rounded-lg p-3 text-slate-200">
                    <DraftPOCard po={msg.purchaseOrder} />
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {/* Pending PO Approval Card */}
          {pendingPO && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="max-w-[85%] bg-slate-950/60 border border-amber-500/30 rounded-lg p-3 text-xs w-full">
                <div className="flex items-center gap-1.5 mb-2 text-[10px] text-amber-400 font-mono uppercase">
                  <ShoppingCart className="h-3 w-3" /> Draft Purchase Order — Review Required
                </div>
                {pendingPOResponse && (
                  <p className="text-slate-300 mb-3">{pendingPOResponse}</p>
                )}
                <DraftPOCard po={pendingPO} />
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={handleApprovePO}
                    className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve & Save Draft
                  </button>
                  <button
                    onClick={handleRejectPO}
                    className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {loading && (
            <div className="flex flex-col gap-2 justify-start">
              <div className="bg-slate-950/60 border border-slate-800/50 rounded-lg p-3 text-xs text-slate-400 flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <RefreshCw className={`h-3 w-3 animate-spin ${ROLE_CONFIG[activeRole].textColor}`} />
                  {progress?.msg || `AI ${ROLE_CONFIG[activeRole].label} is analyzing...`}
                </div>
                {progress && progress.percent > 0 && (
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${ROLE_CONFIG[activeRole].textColor.replace('text-', 'bg-')} transition-all duration-300`}
                        style={{ width: `${progress.percent}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-slate-500">{progress.percent}%</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {resumeAvailable && !loading && (
            <div className="flex justify-start">
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-xs text-amber-300 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-3 w-3" />
                  Network interruption detected. Partial response preserved.
                </div>
                <button
                  onClick={async () => {
                    setLoading(true);
                    setResumeAvailable(null);
                    const { resumeStream } = await import('@/lib/pharma/resilient-stream');
                    setProgress({ msg: 'Resuming generation...', percent: 0 });
                    await resumeStream(
                      '/api/pharma/store-manager',
                      { role: activeRole, language },
                      resumeAvailable.sessionId,
                      {
                        onChunk: (accumulated) => {
                          setMessages(prev => {
                            const updated = [...prev];
                            updated[updated.length - 1] = { role: 'assistant', content: accumulated };
                            return updated;
                          });
                        },
                        onProgress: (msg, percent) => setProgress({ msg, percent: percent ?? 0 }),
                        onComplete: (finalText) => {
                          setProgress(null);
                          setResumeAvailable(null);
                          setMessages(prev => {
                            const updated = [...prev];
                            updated[updated.length - 1] = { role: 'assistant', content: finalText };
                            return updated;
                          });
                        },
                      }
                    );
                    setLoading(false);
                  }}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-1.5 rounded text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors w-fit"
                >
                  <RefreshCw className="h-3 w-3" /> Resume Generation
                </button>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick suggestions */}
        {messages.length === 0 && (
          <div className="px-4 pb-2 flex flex-wrap gap-1.5">
            {QUICK_SUGGESTIONS_BY_ROLE[activeRole].map(s => {
              const Icon = s.icon;
              return (
                <button
                  key={s.label}
                  onClick={() => handleSend(s.label)}
                  disabled={loading}
                  className="bg-slate-900 border border-slate-800 hover:border-amber-500/30 text-slate-300 hover:text-amber-400 px-3 py-1.5 rounded-lg text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                >
                  <Icon className="h-3 w-3" />
                  {s.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Input area */}
        <div className="border-t border-slate-800/60 p-3">
          <div className="flex items-end gap-2">
            <textarea
              ref={textareaRef}
              value={input || ''}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              placeholder={ROLE_CONFIG[activeRole].placeholder}
              className="flex-1 bg-slate-950 border border-slate-800 text-slate-100 p-3 rounded-lg text-xs focus:outline-none focus:border-amber-500/40 resize-none"
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="glow-btn px-4 py-3 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed self-stretch"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
          <div className="flex items-center justify-between mt-2 text-[9px] text-slate-500 font-mono">
            <span className="flex items-center gap-1">
              <FileText className="h-2.5 w-2.5" />
              Auto-includes: last 100 sales, 100 meds, 100 expenses, 50 returns, expiry alerts
            </span>
            <span>Enter to send • Shift+Enter for newline</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Draft PO Card subcomponent
// ============================================================
function DraftPOCard({ po }: { po: any }) {
  if (!po) return null;
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2 text-[10px]">
        <div>
          <span className="text-slate-500 uppercase font-mono block">Supplier</span>
          <span className="text-slate-200 font-semibold">{po.supplier_name || '—'}</span>
        </div>
        <div>
          <span className="text-slate-500 uppercase font-mono block">PO Date</span>
          <span className="text-slate-200 font-mono">{po.po_date || '—'}</span>
        </div>
        <div>
          <span className="text-slate-500 uppercase font-mono block">Expected Delivery</span>
          <span className="text-slate-200 font-mono">{po.delivery_expected_date || '—'}</span>
        </div>
        <div>
          <span className="text-slate-500 uppercase font-mono block">Items</span>
          <span className="text-amber-400 font-bold">{po.items?.length || 0}</span>
        </div>
      </div>

      {po.items && po.items.length > 0 && (
        <div className="bg-slate-950/60 border border-slate-800/50 rounded p-2 max-h-40 overflow-y-auto">
          <table className="w-full text-[10px]">
            <thead>
              <tr className="text-slate-500 uppercase font-mono border-b border-slate-800">
                <th className="text-left py-1">Medicine</th>
                <th className="text-right py-1">Qty</th>
                <th className="text-right py-1">Unit Price</th>
                <th className="text-right py-1">Total</th>
              </tr>
            </thead>
            <tbody>
              {po.items.map((it: any, i: number) => (
                <tr key={i} className="border-b border-slate-900/60">
                  <td className="py-1 text-slate-200">{it.medicine_name || '—'}</td>
                  <td className="py-1 text-right text-slate-300 font-mono">{it.quantity}</td>
                  <td className="py-1 text-right text-slate-300 font-mono">{it.estimated_purchase_price || 0}</td>
                  <td className="py-1 text-right text-amber-400 font-mono font-bold">{it.estimated_line_total || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 text-[10px] pt-1">
        <div>
          <span className="text-slate-500 uppercase font-mono block">Subtotal</span>
          <span className="text-slate-200 font-mono">PKR {(po.estimated_subtotal || 0).toLocaleString()}</span>
        </div>
        <div>
          <span className="text-slate-500 uppercase font-mono block">Tax</span>
          <span className="text-slate-200 font-mono">PKR {(po.estimated_tax || 0).toLocaleString()}</span>
        </div>
        <div>
          <span className="text-slate-500 uppercase font-mono block">Grand Total</span>
          <span className="text-amber-400 font-mono font-bold">PKR {(po.estimated_grand_total || 0).toLocaleString()}</span>
        </div>
      </div>

      {po.rationale && (
        <div className="bg-slate-950/40 border border-slate-800/50 rounded p-2 text-[10px] text-slate-400">
          <span className="text-slate-500 uppercase font-mono block mb-0.5">Rationale</span>
          {po.rationale}
        </div>
      )}
      {po.notes && (
        <div className="bg-amber-500/5 border border-amber-500/20 rounded p-2 text-[10px] text-amber-300/90">
          <span className="text-amber-500 uppercase font-mono block mb-0.5">Notes</span>
          {po.notes}
        </div>
      )}
    </div>
  );
}
