'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Bot, FileText, Sparkles, TrendingUp, AlertTriangle,
  RefreshCw, Printer,
  Upload, Zap, Plus, Send,
  Image as ImageIcon, FileSpreadsheet, Layers
} from 'lucide-react';
import {
  getInventoryForActiveBranch as getInventory,
  getSuppliers, bulkImportMedicines, getInventorySummaryForActiveBranch as getInventorySummary,
} from '@/lib/pharma/store';
import { authFetch, authFetchStream } from '@/lib/pharma/api-client';
import { resizeImageForOCR } from '@/lib/pharma/image-utils';
import { resilientStream } from '@/lib/pharma/resilient-stream';
import type { Medicine, Inventory, Supplier } from '@/lib/pharma/types';
import { BulkProcessorView } from './bulk-processor-view';

// CLEANUP: Removed 'oracle', 'expiry', 'audit' tabs — duplicated by Sales Insights,
// Expiry Discount/Alerts, and Fraud Detection respectively.
// NOTE: The /api/pharma/ai route and 'oracle' agentType are KEPT intact —
// Sales Insights (ai-features-view.tsx) depends on them.
type AgentTab = 'invoice' | 'stock' | 'bulk';
type AgentLanguage = 'english' | 'roman_urdu';

export function AIAgentsView() {
  const [activeTab, setActiveTab] = useState<AgentTab>('stock');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | any[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<AgentLanguage>('roman_urdu');

  // Invoice parser state
  const [invoiceText, setInvoiceText] = useState('');

  // Invoice parser upload refs
  const invoiceImageInputRef = useRef<HTMLInputElement>(null);
  const invoiceCSVInputRef = useRef<HTMLInputElement>(null);
  const invoiceExcelInputRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);

  // Stock Advisor chat state
  const [stockChatMessages, setStockChatMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const [stockChatInput, setStockChatInput] = useState('');
  const stockChatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll stock chat to latest message
  useEffect(() => {
    stockChatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [stockChatMessages, loading]);

  const callAI = async (agentType: AgentTab, data: any, query?: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      // Invoice parser needs JSON — use non-streaming authFetch
      if (agentType === 'invoice') {
        const res = await authFetch('/api/pharma/ai', {
          method: 'POST',
          body: JSON.stringify({ agentType, data, query, language }),
        });
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          const text = await res.text();
          throw new Error(`Server returned non-JSON response (${res.status}). ${text.substring(0, 100)}`);
        }
        const json = await res.json();
        if (!json.success) throw new Error(json.error || 'AI request failed');
        return json.result;
      }

      // Text agents (stock) — STREAM the response
      // authFetchStream has no timeout — the stream keeps the connection alive
      const res = await authFetchStream('/api/pharma/ai', {
        method: 'POST',
        body: JSON.stringify({ agentType, data, query, language }),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text().catch(() => 'Unknown error');
        // Check if the error is HTML (like a 502 Bad Gateway page)
        const isHtmlError = errText.includes('<html') || errText.includes('<!DOCTYPE') || errText.includes('Bad Gateway');
        if (isHtmlError) {
          throw new Error('Audit abhi generate nahi ho saka — server temporary unavailable. Dobara try karein.');
        }
        // Check for common server errors
        if (res.status === 502 || res.status === 503 || res.status === 504) {
          throw new Error('Server temporary unavailable. Dobara try karein.');
        }
        throw new Error(errText.substring(0, 200) || `Server error ${res.status}`);
      }

      // Read the stream chunk by chunk
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        // Update result in real-time for analysis agents (expiry, stock, audit)
        // Oracle chat is handled separately by the caller
        if (agentType !== 'oracle') {
          setResult(accumulated);
        }
      }

      if (!accumulated.trim()) {
        throw new Error('No response received from AI service');
      }

      return accumulated;
    } catch (err: any) {
      setError(err.message || 'Failed to process request');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleInvoiceParse = async () => {
    if (!invoiceText.trim()) {
      setError('Please paste invoice text first');
      return;
    }
    const items = await callAI('invoice', { text: invoiceText });
    if (items) setResult(items);
  };

  // ===== Invoice Parser Upload Handlers (Image / CSV / Excel) =====
  const handleInvoiceImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setScanning(true);
    try {
      // PERF: Resize image before sending to VLM — reduces payload from ~5MB to ~200KB
      const base64 = await resizeImageForOCR(file, 1280, 0.8);
      const res = await authFetch('/api/pharma/delivery-scan-image', {
        method: 'POST',
        body: JSON.stringify({ imageData: base64, catalog: '' }),
      });
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        const t = await res.text();
        throw new Error(`Server returned non-JSON response (${res.status}). ${t.substring(0, 100)}`);
      }
      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'Image scan failed');
      const items = json.items || [];
      if (items.length > 0) {
        const lines = items.map((item: any) =>
          `${item.medicine_name || 'Unknown'} | Qty: ${item.quantity || 0} | ${item.pack_unit || 'Strip'} | Rate: ${item.purchase_price || 0} | MRP: ${item.mrp || 0}`
        );
        setInvoiceText(prev => (prev.trim() ? prev.trim() + '\n' : '') + lines.join('\n'));
      } else {
        setError('No items detected in image');
      }
    } catch (err: any) {
      setError(err.message || 'Image scan failed');
    } finally {
      setScanning(false);
    }
    e.target.value = '';
  };

  const handleInvoiceCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      if (text.trim()) {
        setInvoiceText(prev => (prev.trim() ? prev.trim() + '\n' : '') + text.trim());
      } else {
        setError('CSV file is empty');
      }
    };
    reader.onerror = () => setError('Failed to read CSV file');
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleInvoiceExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const XLSX = await import('xlsx');
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const csvText = XLSX.utils.sheet_to_csv(firstSheet);
      if (csvText.trim()) {
        setInvoiceText(prev => (prev.trim() ? prev.trim() + '\n' : '') + csvText.trim());
      } else {
        setError('Excel file appears to be empty');
      }
    } catch (err) {
      setError('Failed to parse Excel file: ' + (err as Error).message);
    }
    e.target.value = '';
  };

  // ===== Stock Advisor — Conversational Chat (replaces one-shot handleStockAnalysis) =====
  // Uses resilientStream for auto-save / retry / checkpoint + extractFromPossibleJson
  // built-in (no need to clean JSON in callbacks). Mirrors Oracle chat pattern.
  const handleStockChat = async () => {
    if (!stockChatInput.trim() || loading) return;
    const userMsg = stockChatInput.trim();
    setStockChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setStockChatInput('');

    // CRITICAL: Use shared getInventorySummary() — single source of truth.
    const invSummary = getInventorySummary();
    const allLowStock = invSummary.low_stock_medicines
      .filter(m => m.total_stock <= m.reorder_level && m.reorder_level > 0)
      .sort((a, b) => a.total_stock - b.total_stock);
    const meds = allLowStock.slice(0, 30);
    const suppliers = getSuppliers().slice(0, 20);

    // Early-return: no inventory at all — skip AI call entirely
    if (invSummary.actively_stocked === 0) {
      setStockChatMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Aapke account mein abhi tak koi medicine stock nahi ki gayi. Bulk Upload ya Inventory page se medicines add karein, phir Stock Advisor useful recommendations dega.',
      }]);
      return;
    }

    // Build summary with PRE-CALCULATED financials — AI must quote, never compute its own
    const summary = {
      medicines: meds.map(m => {
        const reorderQty = Math.max(0, m.reorder_level - m.total_stock);
        const reorderCost = reorderQty * m.purchase_price;
        return {
          name: m.name,
          current_stock: m.total_stock,
          reorder_level: m.reorder_level,
          daily_usage: Math.ceil(m.total_stock / 30),
          purchase_price: m.purchase_price,
          supplier: m.manufacturer,
          reorder_quantity_needed: reorderQty,
          estimated_reorder_cost: reorderCost,
          current_stock_value: m.total_stock * m.purchase_price,
        };
      }),
      total_low_stock_count: allLowStock.length,
      total_actively_stocked: invSummary.actively_stocked,
      total_estimated_reorder_cost: meds.reduce((sum, m) => sum + Math.max(0, m.reorder_level - m.total_stock) * m.purchase_price, 0),
      suppliers,
    };

    setLoading(true);
    setError(null);

    const sessionId = `stock-advisor-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    // Add empty assistant message — onChunk updates its content as text streams in
    setStockChatMessages(prev => [...prev, { role: 'assistant', content: '' }]);

    await resilientStream(
      '/api/pharma/ai',
      { agentType: 'stock', data: summary, query: userMsg, language },
      sessionId,
      {
        onChunk: (accumulated) => {
          setStockChatMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: 'assistant', content: accumulated };
            return updated;
          });
        },
        onProgress: () => {},
        onError: (err) => {
          setLoading(false);
          setStockChatMessages(prev => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last && last.role === 'assistant' && last.content.trim()) {
              updated[updated.length - 1] = { role: 'assistant', content: last.content + '\n\n' + err };
            } else {
              updated[updated.length - 1] = { role: 'assistant', content: 'Network issue. Please try again.' };
            }
            return updated;
          });
        },
        onComplete: (finalText) => {
          setStockChatMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: 'assistant', content: finalText };
            return updated;
          });
        },
      }
    );
    setLoading(false);
  };

  const handleImportParsed = () => {
    if (!Array.isArray(result)) return;
    const records = result.map((item: any) => ({
      name: item.name || 'Unknown',
      generic_name: item.generic_name || '',
      brand: item.brand || '',
      category: item.category || 'Other',
      manufacturer: item.manufacturer || '',
      dosage_form: item.dosage_form || 'Tablet',
      strength: item.strength || '',
      pack_size: Number(item.pack_size) || 10,
      unit: item.pack_unit || 'Strip',
      purchase_price: Math.round(Number(item.sale_price) * 0.85) || 0,
      sale_price: Number(item.sale_price) || 0,
      mrp: Number(item.mrp) || Number(item.sale_price) || 0,
      tax_percentage: 0,
      reorder_level: 10,
      is_prescription_required: false,
      is_controlled_substance: false,
      storage_conditions: '',
      nearest_expiry: '',
    }));
    const res = bulkImportMedicines(records as any);
    alert(`Successfully imported ${res.count} medicines!`);
    setResult(null);
    setInvoiceText('');
  };

  // CLEANUP: Removed 'oracle' (duplicated by Sales Insights), 'expiry' (duplicated by
  // Expiry Discount + Expiry Alerts page), and 'audit' (duplicated by Fraud Detection).
  const tabs = [
    { id: 'invoice' as AgentTab, label: 'Invoice Parser', icon: FileText, desc: 'Single invoice → extract items' },
    { id: 'bulk' as AgentTab, label: 'Bulk Upload', icon: Layers, desc: '100+ items: CSV/Excel/Image → catalog' },
    { id: 'stock' as AgentTab, label: 'Stock Advisor', icon: TrendingUp, desc: 'Reorder recommendations' },
  ];

  return (
    <div className="space-y-4 animate-fade-in">

      {/* Header */}
      <div className="bg-gradient-to-r from-brand/10 via-slate-950/70 to-slate-950/40 border border-brand/25 rounded-xl p-5 flex items-center gap-4">
        <div className="bg-brand/10 p-3 rounded-xl text-brand border border-brand/20 animate-pulse-glow">
          <Bot className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            AI Agents Hub
            <Sparkles className="h-4 w-4 text-brand animate-pulse" />
          </h2>
          <p className="text-xs text-slate-400">Automate pharmacy operations with AI-powered analysis and recommendations</p>
        </div>
      </div>

      {/* Agent Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setResult(null); setError(null); }}
              className={`p-3 rounded-xl border transition-all cursor-pointer text-left ${
                isActive
                  ? 'bg-brand/10 border-brand/40 shadow-[0_0_15px_rgba(2,195,154,0.1)]'
                  : 'bg-slate-950/40 border-slate-800/50 hover:border-slate-700'
              }`}
            >
              <Icon className={`h-5 w-5 mb-1.5 ${isActive ? 'text-brand' : 'text-slate-400'}`} />
              <p className={`text-xs font-bold ${isActive ? 'text-brand' : 'text-slate-200'}`}>{tab.label}</p>
              <p className="text-[9px] text-slate-500">{tab.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Selected Agent Indicator — centered below the row of agents */}
      <div className="flex items-center justify-center gap-2 py-2">
        <span className="text-xs text-slate-500">Active Agent:</span>
        <span className="text-sm font-bold text-brand bg-brand/10 border border-brand/30 rounded-lg px-3 py-1">
          {tabs.find(t => t.id === activeTab)?.label || 'Unknown'}
        </span>
      </div>

      {/* Agent Content — Bulk Upload gets FULL WIDTH; other agents use 2-column layout */}
      {activeTab === 'bulk' && (
        <div className="w-full">
          <BulkProcessorView />
        </div>
      )}

      {activeTab !== 'bulk' && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Input Panel — full-width when Stock Advisor chat is active */}
        <div className={`${activeTab === 'stock' ? 'lg:col-span-12' : 'lg:col-span-5'} immersive-card rounded-xl p-5 space-y-3 flex flex-col`}>
          {/* Global Language Selector — applies to ALL AI agents (Oracle, Expiry, Stock, Audit) */}
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-slate-500 font-mono uppercase tracking-wider">Language:</span>
            <div className="flex gap-1 p-0.5 bg-slate-950/60 rounded-lg border border-slate-800 flex-1">
              <button
                onClick={() => setLanguage('english')}
                className={`flex-1 py-1 rounded text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${language === 'english' ? 'bg-brand text-[#050a15]' : 'text-slate-400 hover:text-slate-200'}`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage('roman_urdu')}
                className={`flex-1 py-1 rounded text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${language === 'roman_urdu' ? 'bg-brand text-[#050a15]' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Roman Urdu
              </button>
            </div>
          </div>
          {activeTab === 'invoice' && (
            <>
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-5 w-5 text-brand" />
                <h3 className="font-semibold text-slate-100 text-sm">Invoice Parser</h3>
              </div>
              <p className="text-xs text-slate-400">Paste/upload a SINGLE supplier invoice. AI extracts medicine items from one invoice for quick inventory entry.</p>

              {/* Upload Buttons (Image / CSV / Excel) */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="file"
                  ref={invoiceImageInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={handleInvoiceImageUpload}
                />
                <input
                  type="file"
                  ref={invoiceCSVInputRef}
                  accept=".csv"
                  className="hidden"
                  onChange={handleInvoiceCSVUpload}
                />
                <input
                  type="file"
                  ref={invoiceExcelInputRef}
                  accept=".xlsx,.xls"
                  className="hidden"
                  onChange={handleInvoiceExcelUpload}
                />
                <button
                  type="button"
                  onClick={() => invoiceImageInputRef.current?.click()}
                  disabled={loading || scanning}
                  className="flex items-center gap-1.5 text-[11px] bg-slate-900 border border-slate-800 text-slate-300 hover:text-brand hover:border-brand/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors disabled:opacity-50"
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Image Upload
                </button>
                <button
                  type="button"
                  onClick={() => invoiceCSVInputRef.current?.click()}
                  disabled={loading || scanning}
                  className="flex items-center gap-1.5 text-[11px] bg-slate-900 border border-slate-800 text-slate-300 hover:text-brand hover:border-brand/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors disabled:opacity-50"
                >
                  <FileText className="h-3.5 w-3.5" /> CSV Upload
                </button>
                <button
                  type="button"
                  onClick={() => invoiceExcelInputRef.current?.click()}
                  disabled={loading || scanning}
                  className="flex items-center gap-1.5 text-[11px] bg-slate-900 border border-slate-800 text-slate-300 hover:text-brand hover:border-brand/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors disabled:opacity-50"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" /> Excel Upload
                </button>
                {scanning && (
                  <span className="flex items-center gap-1 text-[10px] text-brand">
                    <RefreshCw className="h-3 w-3 animate-spin" /> Scanning image...
                  </span>
                )}
              </div>

              <textarea
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-3 rounded-lg text-xs font-mono focus:outline-none focus:border-brand resize-none"
                rows={10}
                placeholder="Paste invoice text here..."
                value={invoiceText}
                onChange={e => setInvoiceText(e.target.value)}
              />
              <button
                onClick={handleInvoiceParse}
                disabled={loading || !invoiceText.trim()}
                className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Zap className="h-4 w-4" /> Parse with AI
              </button>
              <p className="text-[10px] text-slate-500">Tip: Paste raw text from supplier emails, PDFs, or order sheets.</p>
            </>
          )}

          {activeTab === 'stock' && (
            <>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-5 w-5 text-brand" />
                <h3 className="font-semibold text-slate-100 text-sm">Stock Advisor Chat</h3>
              </div>
              <p className="text-xs text-slate-400">AI se reorder plan, supplier contacts aur stock-related sawal poochein. Conversational advice — har sawal ka jawab real-time stream hota hai.</p>

              {/* Inventory summary badge */}
              <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 space-y-1">
                {(() => {
                  // CRITICAL: Use shared getInventorySummary() — single source of truth.
                  const invSummary = getInventorySummary();
                  if (invSummary.actively_stocked === 0) {
                    return <p className="text-xs text-slate-400">No medicines stocked yet. Use Bulk Upload to add inventory.</p>;
                  }
                  const lowCount = invSummary.low_stock + invSummary.out_of_stock;
                  if (lowCount === 0) {
                    return <p className="text-xs text-green-400">{invSummary.actively_stocked} medicines actively stocked — all well-stocked ✓</p>;
                  }
                  return <p className="text-xs text-amber-400">Low stock: <span className="font-bold">{lowCount}</span> of {invSummary.actively_stocked} stocked medicines need attention</p>;
                })()}
              </div>

              {/* Chat messages area */}
              <div className="flex-1 overflow-y-auto space-y-3 max-h-64 border border-slate-800/50 rounded-lg p-3 bg-slate-950/40 min-h-[200px]">
                {stockChatMessages.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 text-xs">
                    <TrendingUp className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="mb-3">Stock Advisor se poochein — reorder plan, supplier contacts, slow-moving stock, etc.</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <button
                        onClick={() => setStockChatInput('Sab low stock medicines ka reorder plan banao with quantities and cost')}
                        className="text-[10px] bg-slate-900 border border-slate-800 text-slate-300 hover:text-brand hover:border-brand/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors"
                      >
                        📦 Reorder plan
                      </button>
                      <button
                        onClick={() => setStockChatInput('Top 5 fastest-selling medicines konsi hain?')}
                        className="text-[10px] bg-slate-900 border border-slate-800 text-slate-300 hover:text-brand hover:border-brand/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors"
                      >
                        ⚡ Fastest selling
                      </button>
                      <button
                        onClick={() => setStockChatInput('Slow-moving stock kiya hai jise dispose karna chahiye?')}
                        className="text-[10px] bg-slate-900 border border-slate-800 text-slate-300 hover:text-brand hover:border-brand/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors"
                      >
                        🐌 Slow-moving
                      </button>
                    </div>
                  </div>
                ) : (
                  stockChatMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-lg p-3 text-xs ${
                        msg.role === 'user'
                          ? 'bg-brand text-[#050a15] font-medium'
                          : 'bg-slate-950/60 border border-slate-800/50 text-slate-200'
                      }`}>
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                      </div>
                    </div>
                  ))
                )}
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-950/60 border border-slate-800/50 rounded-lg p-3 text-xs text-slate-400 flex items-center gap-2">
                      <RefreshCw className="h-3 w-3 animate-spin text-brand" /> Stock Advisor soch raha hai...
                    </div>
                  </div>
                )}
                <div ref={stockChatEndRef} />
              </div>

              {/* Chat input + Send button */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={stockChatInput}
                  onChange={e => setStockChatInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleStockChat();
                    }
                  }}
                  placeholder="Stock Advisor se kuch poochein..."
                  disabled={loading}
                  className="flex-1 bg-slate-950 border border-slate-800 text-slate-100 p-2.5 rounded-lg text-xs focus:outline-none focus:border-brand disabled:opacity-50"
                />
                <button
                  onClick={handleStockChat}
                  disabled={loading || !stockChatInput.trim()}
                  className="glow-btn px-4 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </>
          )}

        </div>

        {/* Results Panel — hidden for Stock Advisor (chat is self-contained) */}
        {activeTab !== 'stock' && (
        <div className="lg:col-span-7 immersive-card rounded-xl p-5 min-h-[500px] flex flex-col">
          <div className="flex-1">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-brand" /> AI Output
                </h3>
                {result && (
                  <div className="flex gap-2">
                    {activeTab === 'invoice' && Array.isArray(result) && (
                      <button onClick={handleImportParsed} className="text-[10px] glow-btn px-3 py-1 rounded font-bold flex items-center gap-1 cursor-pointer">
                        <Plus className="h-3 w-3" /> Import {result.length} Items
                      </button>
                    )}
                    {typeof result === 'string' && (
                      <button onClick={() => window.print()} className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1 rounded font-semibold flex items-center gap-1 cursor-pointer">
                        <Printer className="h-3 w-3" /> Print
                      </button>
                    )}
                  </div>
                )}
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-3">
                  <RefreshCw className="h-8 w-8 animate-spin text-brand" />
                  <p className="text-xs text-slate-400 font-mono">AI_AGENT_PROCESSING...</p>
                </div>
              ) : error ? (
                <div className="text-center py-12">
                  <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-400" />
                  <p className="text-xs text-red-400 font-semibold">{error}</p>
                </div>
              ) : !result ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  <Bot className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  Run an analysis to see AI-powered insights here
                </div>
              ) : Array.isArray(result) ? (
                <div className="space-y-2 max-h-[500px] overflow-y-auto">
                  <p className="text-xs text-brand font-semibold mb-2">Found {result.length} medicines:</p>
                  {result.map((item: any, i: number) => (
                    <div key={i} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 text-xs">
                      <div className="flex justify-between items-start mb-1">
                        <p className="font-semibold text-slate-200">{item.name || 'Unknown'}</p>
                        <span className="text-brand font-mono font-bold">{item.sale_price || 0}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400">
                        <span>Category: {item.category || '-'}</span>
                        <span>Form: {item.dosage_form || '-'}</span>
                        <span>Strength: {item.strength || '-'}</span>
                        <span>Mfr: {item.manufacturer || '-'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-4 text-xs text-slate-200 whitespace-pre-wrap overflow-y-auto max-h-[500px]">
                  {result}
                </div>
              )}
          </div>
        </div>
        )}
      </div>
      )}
    </div>
  );
}