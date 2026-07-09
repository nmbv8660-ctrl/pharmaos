'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Bot, FileText, Calendar, Sparkles, TrendingUp, AlertTriangle,
  MessageSquare, Send, RefreshCw, CheckCircle, Trash2, Printer,
  Upload, ShoppingBag, Package, Brain, Zap, Activity, Plus,
  Image as ImageIcon, FileSpreadsheet, Layers
} from 'lucide-react';
import {
  getMedicines, getInventory, getSales, getProfile,
  getSuppliers, getExpenses, saveMedicines, bulkImportMedicines, getInventorySummary,
  getSellers, getReturns
} from '@/lib/pharma/store';
import { authFetch, authFetchStream } from '@/lib/pharma/api-client';
import { resilientStream } from '@/lib/pharma/resilient-stream';
import type { Medicine, Inventory, Supplier } from '@/lib/pharma/types';
import { BulkProcessorView } from './bulk-processor-view';

type AgentTab = 'invoice' | 'expiry' | 'stock' | 'audit' | 'oracle' | 'bulk';
type AgentLanguage = 'english' | 'roman_urdu';

export function AIAgentsView() {
  const [activeTab, setActiveTab] = useState<AgentTab>('oracle');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | any[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<AgentLanguage>('roman_urdu');

  // Invoice parser state
  const [invoiceText, setInvoiceText] = useState('');

  // Oracle chat state
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Invoice parser upload refs
  const invoiceImageInputRef = useRef<HTMLInputElement>(null);
  const invoiceCSVInputRef = useRef<HTMLInputElement>(null);
  const invoiceExcelInputRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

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

      // Text agents (oracle, expiry, stock, audit) — STREAM the response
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
  const handleInvoiceImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setScanning(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      try {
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
    };
    reader.onerror = () => {
      setError('Failed to read image file');
      setScanning(false);
    };
    reader.readAsDataURL(file);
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

  const handleInvoiceExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = reader.result as string;
        // Excel files are binary; attempt to extract readable strings
        const matches = text.match(/[A-Za-z][A-Za-z0-9\s\-()%./,@|]{2,120}/g) || [];
        const lines = matches
          .map(m => m.trim())
          .filter(m => m.length >= 3 && /^[A-Za-z]/.test(m) && !/[<>{}|\\^]/.test(m))
          .filter((m, i, arr) => arr.indexOf(m) === i)
          .slice(0, 500);
        if (lines.length > 0) {
          setInvoiceText(prev => (prev.trim() ? prev.trim() + '\n' : '') + lines.join('\n'));
        } else {
          alert('Excel support coming soon');
        }
      } catch {
        alert('Excel support coming soon');
      }
    };
    reader.onerror = () => alert('Excel support coming soon');
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExpiryAnalysis = async () => {
    // CRITICAL: Read expiry data from BOTH inventory batches AND medicine records.
    // Previously only read from getInventory() (batch records), which meant medicines
    // whose expiry was edited via the Medicine Formulary (which updates medicines[].nearest_expiry
    // but NOT inventory batches[].expiry_date) were invisible to this analysis.
    const inventory = getInventory();
    const medicines = getMedicines();
    const inventoryMedIds = new Set(inventory.map(i => i.medicine_id));
    const today = new Date();

    // Build expiry list from inventory batches (primary source — has batch-level granularity)
    const expiringFromBatches = inventory.filter(inv => {
      const diff = new Date(inv.expiry_date).getTime() - today.getTime();
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
      return days <= 90; // Within 90 days (includes already-expired items with days < 0)
    }).map(inv => ({
      medicine: inv.medicine_name,
      batch: inv.batch_number,
      expiry: inv.expiry_date,
      quantity: inv.quantity,
      purchase_price: inv.purchase_price,
      value: inv.quantity * inv.purchase_price, // PRE-CALCULATED — AI must quote this, not recompute
      sale_value: inv.quantity * (inv.sale_price || inv.purchase_price), // PRE-CALCULATED potential revenue loss
      potential_loss: inv.quantity * inv.purchase_price, // PRE-CALCULATED — exact financial impact if expired
      supplier: inv.supplier_name,
      days_until_expiry: Math.ceil((new Date(inv.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)),
    }));

    // ALSO check medicine records that have nearest_expiry set but NO inventory batch
    // (e.g., medicines whose expiry was edited via Formulary but batch wasn't updated)
    const expiringFromMeds = medicines
      .filter(m => {
        if (!m.nearest_expiry) return false;
        // Only include medicines that are actively stocked (have inventory batches)
        if (!inventoryMedIds.has(m.id)) return false;
        // Check if already covered by a batch entry
        const hasBatchEntry = expiringFromBatches.some(b => b.medicine === m.name);
        if (hasBatchEntry) return false; // Already included from batch data
        const diff = new Date(m.nearest_expiry).getTime() - today.getTime();
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        return days <= 90;
      })
      .map(m => ({
        medicine: m.name,
        batch: 'N/A (medicine-level)',
        expiry: m.nearest_expiry,
        quantity: m.total_stock,
        purchase_price: m.purchase_price,
        value: m.total_stock * m.purchase_price, // PRE-CALCULATED
        sale_value: m.total_stock * m.sale_price, // PRE-CALCULATED
        potential_loss: m.total_stock * m.purchase_price, // PRE-CALCULATED
        supplier: m.manufacturer,
        days_until_expiry: Math.ceil((new Date(m.nearest_expiry).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)),
      }));

    const expiring = [...expiringFromBatches, ...expiringFromMeds]
      .sort((a, b) => a.days_until_expiry - b.days_until_expiry);

    // Pre-calculate TOTAL potential loss across all expiring items
    const totalPotentialLoss = expiring.reduce((sum, e) => sum + e.potential_loss, 0);
    const totalSaleValueAtRisk = expiring.reduce((sum, e) => sum + e.sale_value, 0);

    if (expiring.length === 0) {
      setResult('No items expiring within 90 days. Your inventory is healthy!');
      return;
    }
    const analysis = await callAI('expiry', {
      inventory: expiring,
      pre_calculated_totals: {
        total_potential_loss: totalPotentialLoss,
        total_sale_value_at_risk: totalSaleValueAtRisk,
        total_items_expiring: expiring.length,
      },
    });
    if (analysis) setResult(analysis);
  };

  const handleStockAnalysis = async () => {
    // CRITICAL: Use shared getInventorySummary() — single source of truth.
    const invSummary = getInventorySummary();
    const activelyStockedMeds = invSummary.low_stock_medicines;
    const allLowStock = activelyStockedMeds
      .filter(m => m.total_stock <= m.reorder_level && m.reorder_level > 0)
      .sort((a, b) => a.total_stock - b.total_stock);
    const meds = allLowStock.slice(0, 30);
    const suppliers = getSuppliers().slice(0, 20);

    if (invSummary.actively_stocked === 0) {
      setResult('Aapke account mein abhi tak koi medicine stock nahi ki gayi. Bulk Upload ya Inventory page se medicines add karein, phir Stock Advisor useful recommendations dega.');
      return;
    }
    if (meds.length === 0) {
      setResult(`Aapke account mein ${invSummary.actively_stocked} medicines actively stocked hain. Sab well-stocked hain — abhi koi reorder zaroori nahi.`);
      return;
    }
    const analysis = await callAI('stock', {
      medicines: meds.map(m => {
        // PRE-CALCULATE all financial figures — AI must quote these, never compute its own
        const reorderQty = Math.max(0, m.reorder_level - m.total_stock);
        const reorderCost = reorderQty * m.purchase_price;
        const currentStockValue = m.total_stock * m.purchase_price;
        return {
          name: m.name,
          current_stock: m.total_stock,
          reorder_level: m.reorder_level,
          daily_usage: Math.ceil(m.total_stock / 30),
          purchase_price: m.purchase_price,
          supplier: m.manufacturer,
          // PRE-CALCULATED financial figures — AI must quote these exactly
          reorder_quantity_needed: reorderQty,
          estimated_reorder_cost: reorderCost,
          current_stock_value: currentStockValue,
        };
      }),
      total_low_stock_count: allLowStock.length,
      total_actively_stocked: invSummary.actively_stocked,
      // PRE-CALCULATED total reorder cost across all low-stock items
      total_estimated_reorder_cost: meds.reduce((sum, m) => sum + Math.max(0, m.reorder_level - m.total_stock) * m.purchase_price, 0),
      suppliers,
    });
    if (analysis) setResult(analysis);
  };

  const handleAuditAnalysis = async () => {
    // CRITICAL: Use shared getInventorySummary() — single source of truth.
    const invSummary = getInventorySummary();
    const meds = getMedicines();
    const sales = getSales();
    const expenses = getExpenses();
    const inventory = getInventory();

    const activelyStockedMeds = invSummary.low_stock_medicines;
    const untouchedCatalogCount = invSummary.untouched_catalog;

    // Build discrepancy list — ONLY from actively stocked medicines
    const today = new Date();
    const discrepancyMeds = activelyStockedMeds
      .map(m => {
        const batches = inventory.filter(i => i.medicine_id === m.id);
        const nearestExpiry = m.nearest_expiry ? new Date(m.nearest_expiry) : null;
        const isExpired = nearestExpiry && nearestExpiry < today;
        const isNegativeStock = m.total_stock < 0;
        const isOutOfStock = m.total_stock === 0;
        const isLowStock = m.total_stock > 0 && m.total_stock <= m.reorder_level;
        const hasPriceAnomaly = m.sale_price > 10000;
        const hasBatchMismatch = batches.length > 0 && batches.reduce((a, b) => a + b.quantity, 0) !== m.total_stock;

        return {
          medicine: m.name,
          system_stock: m.total_stock,
          batch_count: batches.length,
          batch_total_quantity: batches.reduce((a, b) => a + b.quantity, 0),
          nearest_expiry: m.nearest_expiry || 'N/A',
          sale_price: m.sale_price,
          purchase_price: m.purchase_price,
          // PRE-CALCULATED financial figures — AI must quote these exactly, never recompute
          stock_value_at_cost: m.total_stock * m.purchase_price,
          stock_value_at_sale: m.total_stock * m.sale_price,
          financial_impact_if_expired: isExpired ? m.total_stock * m.purchase_price : 0,
          financial_impact_if_lost: (isOutOfStock || isNegativeStock) ? Math.abs(m.total_stock) * m.purchase_price : 0,
          status: isNegativeStock ? 'NEGATIVE_STOCK_ANOMALY' : isExpired ? 'EXPIRED' : isOutOfStock ? 'OUT_OF_STOCK' : isLowStock ? 'LOW_STOCK' : hasPriceAnomaly ? 'PRICE_ANOMALY' : hasBatchMismatch ? 'BATCH_MISMATCH' : 'OK',
          issue_detail: isNegativeStock ? `Stock is negative (${m.total_stock})` : isExpired ? `Expired on ${m.nearest_expiry}` : hasPriceAnomaly ? `Price is Rs.${m.sale_price} (unusually high)` : hasBatchMismatch ? `System stock (${m.total_stock}) != batch total (${batches.reduce((a, b) => a + b.quantity, 0)})` : null,
        };
      })
      .sort((a, b) => {
        const aHasIssue = a.status !== 'OK' ? 0 : 1;
        const bHasIssue = b.status !== 'OK' ? 0 : 1;
        if (aHasIssue !== bHasIssue) return aHasIssue - bHasIssue;
        return a.medicine.localeCompare(b.medicine);
      })
      .slice(0, 60);

    // PART 2 FIX: Stock value = sum of (quantity × purchase_price) for ALL inventory batches
    // This correctly only counts medicines that have actual inventory records.
    // Previously this was correct but the "out_of_stock" count was wrong (included all 23,586 base catalog items),
    // making it look like a contradiction (high stock value + near-total zero stock).
    const totalStockValue = inventory.reduce((a, i) => a + (i.quantity * i.purchase_price), 0);
    const totalStockValueAtSale = inventory.reduce((a, i) => a + (i.quantity * (i.sale_price || i.purchase_price)), 0);

    // Pre-calculate total financial impact from discrepancies
    const totalExpiredImpact = discrepancyMeds
      .filter(d => d.status === 'EXPIRED')
      .reduce((sum, d) => sum + (d.financial_impact_if_expired || 0), 0);
    const totalLostStockImpact = discrepancyMeds
      .filter(d => d.status === 'OUT_OF_STOCK' || d.status === 'NEGATIVE_STOCK_ANOMALY')
      .reduce((sum, d) => sum + (d.financial_impact_if_lost || 0), 0);
    const netProfit = sales.reduce((a, s) => a + s.total_amount, 0) - expenses.reduce((a, e) => a + e.amount, 0);

    const auditData = {
      summary: {
        total_medicines_in_catalog: meds.length,
        actively_stocked_medicines: activelyStockedMeds.length,
        untouched_catalog_items: untouchedCatalogCount,
        total_inventory_batches: inventory.length,
        // PRE-CALCULATED financial totals — AI must quote these exactly
        total_stock_value_at_cost: totalStockValue,
        total_stock_value_at_sale: totalStockValueAtSale,
        total_sales: sales.length,
        total_revenue: sales.reduce((a, s) => a + s.total_amount, 0),
        total_expenses: expenses.reduce((a, e) => a + e.amount, 0),
        net_profit: netProfit,
        total_financial_impact_expired: totalExpiredImpact,
        total_financial_impact_lost_stock: totalLostStockImpact,
        // These counts now ONLY apply to actively stocked medicines
        out_of_stock: activelyStockedMeds.filter(m => m.total_stock === 0).length,
        low_stock: activelyStockedMeds.filter(m => m.total_stock > 0 && m.total_stock <= m.reorder_level).length,
        negative_stock: activelyStockedMeds.filter(m => m.total_stock < 0).length,
        expired_medicines: activelyStockedMeds.filter(m => m.nearest_expiry && new Date(m.nearest_expiry) < today).length,
        price_anomalies: activelyStockedMeds.filter(m => m.sale_price > 10000).length,
      },
      discrepancies: discrepancyMeds,
      recent_sales: sales.slice(0, 10).map(s => ({
        invoice: s.invoice_number,
        total: s.total_amount,
        items: s.items.length,
        date: s.sale_date,
      })),
    };

    const analysis = await callAI('audit', { audit: auditData });
    if (analysis) setResult(analysis);
  };

  const handleOracleChat = async (overrideQuery?: string) => {
    const userMsg = overrideQuery || chatInput;
    if (!userMsg?.trim()) return;
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    if (!overrideQuery) setChatInput('');

    // Resilient streaming: auto-save, auto-retry, resume from checkpoint
    setLoading(true);
    setError(null);

    const sessionId = `oracle-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    // Add empty assistant message, update it as chunks arrive
    setChatMessages(prev => [...prev, { role: 'assistant', content: '' }]);

    // CRITICAL: Build business context from REAL account data using shared functions.
    // Previously, Oracle sent ONLY { query: userMsg } with no business data —
    // so the AI had no context and gave generic/identical responses regardless of query.
    // Now we send the same shared data that other agents use.
    const invSummary = getInventorySummary();
    const sales = getSales();
    const expenses = getExpenses();
    const sellers = getSellers();
    const returns = getReturns();
    const inventory = getInventory();

    // Build top-selling medicines from sales
    const medicineSales: Record<string, number> = {};
    sales.forEach(s => {
      (s.items || []).forEach((it: any) => {
        medicineSales[it.medicine_name] = (medicineSales[it.medicine_name] || 0) + (it.quantity || 0);
      });
    });
    const topMedicines = Object.entries(medicineSales)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name]) => name);

    // Pre-calculate ALL financial figures — AI must quote these, never compute its own
    const totalRevenue = sales.reduce((s, sa) => s + (Number(sa.total_amount) || 0), 0);
    const totalExpenses = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);

    // Build actively stocked medicine names for context
    const stockedMedNames = invSummary.low_stock_medicines.map(m => m.name).slice(0, 10);

    // Build TOPIC-SPECIFIC instruction based on the query
    // This ensures each quick-prompt produces a substantively different response
    // focused on the specific business area asked about.
    const queryLower = userMsg.toLowerCase();
    let topicInstruction = '';
    if (queryLower.includes('optimize inventory') || queryLower.includes('inventory optim')) {
      topicInstruction = '\n\nTOPIC FOCUS: The user asked about INVENTORY OPTIMIZATION. Focus your response on: which medicines to reorder, optimal stock levels, overstock/understock analysis, reorder timing, and stock turnover. Do NOT give a generic overview — focus specifically on inventory optimization strategies using the data provided.';
    } else if (queryLower.includes('pricing strategy') || queryLower.includes('pricing')) {
      topicInstruction = '\n\nTOPIC FOCUS: The user asked about PRICING STRATEGY. Focus your response on: profit margins per medicine, competitive pricing recommendations, discount strategies, price elasticity considerations, and which medicines have the best/worst margins. Do NOT give a generic overview — focus specifically on pricing using the data provided.';
    } else if (queryLower.includes('expiry') || queryLower.includes('reduce expiry')) {
      topicInstruction = '\n\nTOPIC FOCUS: The user asked about REDUCING EXPIRY LOSSES. Focus your response on: which medicines are expiring soon, potential financial loss from expiry, strategies to sell expiring stock before it expires (discounts, promotions), and how to prevent overstocking medicines with short shelf life. Do NOT give a generic overview — focus specifically on expiry loss reduction using the data provided.';
    } else if (queryLower.includes('bestseller') || queryLower.includes('top selling') || queryLower.includes('best seller')) {
      topicInstruction = '\n\nTOPIC FOCUS: The user asked about BESTSELLERS ANALYSIS. Focus your response on: which medicines are selling the most (use the topMedicines data if available), sales velocity, revenue contribution of top sellers, and recommendations for capitalizing on bestsellers. If there are no sales yet, say so specifically in the context of bestseller analysis. Do NOT give a generic overview — focus specifically on bestseller analysis using the data provided.';
    }

    const oracleData = {
      query: userMsg,
      topicInstruction,
      salesCount: sales.length,
      totalRevenue,
      totalExpenses,
      netProfit: totalRevenue - totalExpenses,
      recentSales: sales.slice(0, 5).map(s => ({
        invoice: s.invoice_number,
        total: s.total_amount,
        items: s.items?.length || 0,
        date: s.sale_date?.slice(0, 10),
      })),
      topMedicines,
      topMedicineDetails: topMedicines.length > 0 ? topMedicines.map(name => {
        const med = invSummary.low_stock_medicines.find(m => m.name === name);
        return med ? { name: med.name, stock: med.total_stock, price: med.sale_price } : { name, stock: 'unknown', price: 'unknown' };
      }) : [],
      medicinesCount: invSummary.total_catalog,
      activelyStockedCount: invSummary.actively_stocked,
      inStockCount: invSummary.in_stock,
      lowStockCount: invSummary.low_stock + invSummary.out_of_stock,
      totalStockValueAtCost: invSummary.total_inventory_value,
      totalStockValueAtSale: inventory.reduce((s, i) => s + i.quantity * (i.sale_price || i.purchase_price), 0),
      expiringSoonCount: invSummary.expiring_soon,
      stockedMedicineNames: stockedMedNames,
      stockedMedicineDetails: invSummary.low_stock_medicines.slice(0, 10).map(m => ({
        name: m.name, stock: m.total_stock, sale_price: m.sale_price, purchase_price: m.purchase_price, expiry: m.nearest_expiry
      })),
      sellers: sellers.map(s => `${s.full_name} (${s.seller_code})`),
      returnsCount: returns.length,
    };

    await resilientStream(
      '/api/pharma/ai',
      { agentType: 'oracle', data: oracleData, query: userMsg, language, role: 'oracle' },
      sessionId,
      {
        onChunk: (accumulated) => {
          setChatMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: 'assistant', content: accumulated };
            return updated;
          });
        },
        onProgress: (msg) => console.log('[Oracle Progress]', msg),
        onError: (err) => {
          setChatMessages(prev => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last && last.role === 'assistant' && last.content.trim()) {
              // Has partial content — append the error note
              updated[updated.length - 1] = { role: 'assistant', content: last.content + '\n\n' + err };
            } else {
              // No content — show error message
              updated[updated.length - 1] = { role: 'assistant', content: 'Network issue. Please try again.' };
            }
            return updated;
          });
        },
        onComplete: (finalText) => {
          setChatMessages(prev => {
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

  const tabs = [
    { id: 'oracle' as AgentTab, label: 'Oracle Assistant', icon: Brain, desc: 'Ask anything' },
    { id: 'invoice' as AgentTab, label: 'Invoice Parser', icon: FileText, desc: 'Extract meds from text' },
    { id: 'bulk' as AgentTab, label: 'Bulk Upload', icon: Layers, desc: '300+ items: CSV, Image, Text' },
    { id: 'expiry' as AgentTab, label: 'Expiry Analysis', icon: Calendar, desc: 'Expiring inventory alerts' },
    { id: 'stock' as AgentTab, label: 'Stock Advisor', icon: TrendingUp, desc: 'Reorder recommendations' },
    { id: 'audit' as AgentTab, label: 'Audit Analysis', icon: Activity, desc: 'Inventory audit insights' },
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
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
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

        {/* Input Panel */}
        <div className="lg:col-span-5 immersive-card rounded-xl p-5 space-y-3">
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
          {activeTab === 'oracle' && (
            <>
              <div className="flex items-center gap-2 mb-2">
                <Brain className="h-5 w-5 text-brand" />
                <h3 className="font-semibold text-slate-100 text-sm">PharmaOS Oracle</h3>
              </div>
              <p className="text-xs text-slate-400">Ask about business strategy, medicine interactions, compliance, pricing, or operations.</p>
              <div className="space-y-2">
                <textarea
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-3 rounded-lg text-sm focus:outline-none focus:border-brand resize-none"
                  rows={4}
                  placeholder="e.g. What's the best pricing strategy for generic medicines?"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleOracleChat(); } }}
                />
                <button
                  onClick={handleOracleChat}
                  disabled={loading || !chatInput.trim()}
                  className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="h-4 w-4" /> Ask Oracle
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {['Optimize inventory', 'Pricing strategy', 'Reduce expiry losses', 'Bestsellers analysis'].map(q => (
                  <button
                    key={q}
                    onClick={() => handleOracleChat(q)}
                    className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 hover:text-brand hover:border-brand/30 px-2 py-1 rounded cursor-pointer transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </>
          )}

          {activeTab === 'invoice' && (
            <>
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-5 w-5 text-brand" />
                <h3 className="font-semibold text-slate-100 text-sm">Invoice Parser</h3>
              </div>
              <p className="text-xs text-slate-400">Paste supplier invoice text. AI extracts medicine details automatically.</p>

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

          {activeTab === 'expiry' && (
            <>
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-5 w-5 text-brand" />
                <h3 className="font-semibold text-slate-100 text-sm">Expiry Analysis</h3>
              </div>
              <p className="text-xs text-slate-400">AI analyzes all inventory expiring within 90 days and recommends actions.</p>
              <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 space-y-1">
                <p className="text-xs text-slate-400">Quick Stats:</p>
                {(() => {
                  const inv = getInventory();
                  const expiring90 = inv.filter(i => { const d = (new Date(i.expiry_date).getTime() - Date.now()) / 86400000; return d <= 90 && d > 0; });
                  const expiring30 = inv.filter(i => { const d = (new Date(i.expiry_date).getTime() - Date.now()) / 86400000; return d <= 30 && d > 0; });
                  return (
                    <>
                      <p className="text-xs text-amber-400">Expiring in 90 days: <span className="font-bold">{expiring90.length}</span> batches</p>
                      <p className="text-xs text-red-400">Expiring in 30 days: <span className="font-bold">{expiring30.length}</span> batches</p>
                    </>
                  );
                })()}
              </div>
              <button
                onClick={handleExpiryAnalysis}
                disabled={loading}
                className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" /> Run Expiry Analysis
              </button>
            </>
          )}

          {activeTab === 'stock' && (
            <>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-5 w-5 text-brand" />
                <h3 className="font-semibold text-slate-100 text-sm">Stock Advisor</h3>
              </div>
              <p className="text-xs text-slate-400">AI recommends optimal reorder quantities and supplier contacts for low-stock items.</p>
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
              <button
                onClick={handleStockAnalysis}
                disabled={loading}
                className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <TrendingUp className="h-4 w-4" /> Get Reorder Plan
              </button>
            </>
          )}

          {activeTab === 'audit' && (
            <>
              <div className="flex items-center gap-2 mb-2">
                <Activity className="h-5 w-5 text-brand" />
                <h3 className="font-semibold text-slate-100 text-sm">Audit Analysis</h3>
              </div>
              <p className="text-xs text-slate-400">AI reviews your entire inventory, sales, and expenses to identify discrepancies and opportunities.</p>
              <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 space-y-1 text-xs">
                {(() => {
                  const invSummary = getInventorySummary();
                  const sales = getSales();
                  const expenses = getExpenses();
                  return (
                    <>
                      <p className="text-slate-400">Catalog: <span className="text-slate-200 font-bold">{invSummary.total_catalog}</span> <span className="text-slate-600">({invSummary.actively_stocked} actively stocked)</span></p>
                      <p className="text-slate-400">Inventory batches: <span className="text-slate-200 font-bold">{invSummary.total_catalog > 0 ? invSummary.actively_stocked : 0}</span></p>
                      <p className="text-slate-400">Total sales: <span className="text-slate-200 font-bold">{sales.length}</span></p>
                      <p className="text-slate-400">Total expenses: <span className="text-slate-200 font-bold">{expenses.length}</span></p>
                    </>
                  );
                })()}
              </div>
              <button
                onClick={handleAuditAnalysis}
                disabled={loading}
                className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Activity className="h-4 w-4" /> Run Full Audit
              </button>
            </>
          )}
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-7 immersive-card rounded-xl p-5 min-h-[500px] flex flex-col">
          {/* Oracle Chat View */}
          {activeTab === 'oracle' ? (
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-brand" /> Conversation
                </h3>
                {chatMessages.length > 0 && (
                  <button onClick={() => setChatMessages([])} className="text-[10px] text-slate-500 hover:text-red-400 cursor-pointer">Clear</button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto space-y-3 max-h-[500px]">
                {chatMessages.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 text-xs">
                    <Brain className="h-10 w-10 mx-auto mb-3 opacity-50" />
                    Start a conversation with PharmaOS Oracle
                  </div>
                ) : (
                  chatMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-lg p-3 text-xs ${
                        msg.role === 'user'
                          ? 'bg-brand text-[#050a15] font-medium'
                          : 'bg-slate-950/60 border border-slate-800/50 text-slate-200'
                      }`}>
                        {msg.role === 'assistant' ? (
                          <div className="prose prose-sm prose-invert max-w-none whitespace-pre-wrap">{msg.content}</div>
                        ) : (
                          msg.content
                        )}
                      </div>
                    </div>
                  ))
                )}
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-950/60 border border-slate-800/50 rounded-lg p-3 text-xs text-slate-400 flex items-center gap-2">
                      <RefreshCw className="h-3 w-3 animate-spin text-brand" /> Oracle is thinking...
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            </div>
          ) : (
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
          )}
        </div>
      </div>
      )}
    </div>
  );
}