'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, Send, Lock, ShieldCheck, RefreshCw,
  User, Sparkles, FileText, Check, X, ShoppingCart,
  TrendingUp, Package, Calendar, Info
} from 'lucide-react';
import { authFetch } from '@/lib/pharma/api-client';
import { isAMCActive } from '@/lib/pharma/security';
import {
  getSales, getMedicines, getExpenses, getSellers,
  getReturns, getExpiryAlerts, getProfile
} from '@/lib/pharma/store';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  purchaseOrder?: any; // attached draft PO if action was 'draft_purchase_order'
}

const QUICK_SUGGESTIONS = [
  { label: 'Pichle mahine ki progress', icon: TrendingUp },
  { label: 'Kitna stock hai', icon: Package },
  { label: 'Kia expiry qareeb hai', icon: Calendar },
  { label: 'Purchase order banao', icon: ShoppingCart },
  { label: 'Seller report dikhao', icon: User },
  { label: 'Aaj ki sales', icon: TrendingUp },
];

const PO_KEYWORDS = [
  'purchase order', 'banao', 'reorder', 'stock order', 'po banao',
  'po draft', 'draft po', 'procurement',
];

function isPORequest(query: string): boolean {
  const q = query.toLowerCase();
  return PO_KEYWORDS.some(k => q.includes(k));
}

function buildStoreData() {
  return {
    profile: getProfile(),
    sales: getSales().slice(0, 100),
    medicines: getMedicines().slice(0, 100),
    expenses: getExpenses().slice(0, 100),
    sellers: getSellers(),
    returns: getReturns().slice(0, 50),
    expiryAlerts: getExpiryAlerts(),
  };
}

function saveDraftPO(po: any): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = JSON.parse(window.localStorage.getItem('po_draft_purchase_orders') || '[]');
    const entry = {
      id: `po-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      created_at: new Date().toISOString(),
      status: 'draft',
      po,
    };
    existing.unshift(entry);
    window.localStorage.setItem('po_draft_purchase_orders', JSON.stringify(existing));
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

      const res = await authFetch('/api/pharma/store-manager', {
        method: 'POST',
        body: JSON.stringify({
          query,
          conversationHistory,
          storeData,
          action,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        throw new Error(json.error || 'Store manager request failed');
      }

      const result = json.result;

      if (action === 'draft_purchase_order' && result && typeof result === 'object') {
        // Show draft PO card for approval
        setPendingPO(result);
        setPendingPOResponse(
          `I've drafted a purchase order based on your request and live store data. ` +
          `Please review the items below and approve to save it as a draft PO. ` +
          `Estimated total: PKR ${(result.estimated_grand_total || 0).toLocaleString()}.`
        );
        // Also push the assistant response with the PO attached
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

      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500/10 via-slate-950/70 to-slate-950/40 border border-amber-500/25 rounded-xl p-5 flex items-center gap-4">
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
          <p className="text-xs text-slate-400">Your AI co-pilot for pharmacy business insights & procurement</p>
        </div>
        <Sparkles className="h-5 w-5 text-amber-400 animate-pulse" />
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
              <Bot className="h-12 w-12 mx-auto mb-3 opacity-50 text-amber-400" />
              <p className="text-sm font-semibold text-slate-300 mb-1">Salam, Owner!</p>
              <p className="text-xs text-slate-400">Main aap ka AI Store Manager hoon. Business insights, sales analysis, ya purchase order drafting — kuch bhi poochein.</p>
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
                  <div className="flex items-center gap-1.5 mb-1.5 text-[10px] text-amber-400 font-mono uppercase">
                    <Bot className="h-3 w-3" /> Store Manager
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
            <div className="flex justify-start">
              <div className="bg-slate-950/60 border border-slate-800/50 rounded-lg p-3 text-xs text-slate-400 flex items-center gap-2">
                <RefreshCw className="h-3 w-3 animate-spin text-amber-400" />
                Store Manager is analyzing your data...
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick suggestions */}
        {messages.length === 0 && (
          <div className="px-4 pb-2 flex flex-wrap gap-1.5">
            {QUICK_SUGGESTIONS.map(s => {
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
              placeholder="Ask your AI Store Manager anything... (e.g. 'Purchase order banao for low stock items')"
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
