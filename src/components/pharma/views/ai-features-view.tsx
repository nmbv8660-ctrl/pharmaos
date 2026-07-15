'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, ScanLine, Repeat, TrendingUp, Percent, ShieldAlert,
  Mic, MessageSquare, Send, RefreshCw, AlertTriangle, Upload,
  ImageIcon, Lock, Pill, Bot, Zap, Brain, ShoppingCart, CheckCircle
} from 'lucide-react';
import { authFetch, authFetchStream } from '@/lib/pharma/api-client';
import { resilientStream } from '@/lib/pharma/resilient-stream';
import { resizeImageForOCR as resizeImageForOCRShared } from '@/lib/pharma/image-utils';
import {
  isAMCActive, logAuditEvent, getLicense
} from '@/lib/pharma/security';
import {
  getMedicines, getSales, getExpiryAlerts,
  getAllSellerStats, getReturns, getExpenses, getSellers, getProfile, getInventorySummary, getInventory, getSuppliers
} from '@/lib/pharma/store';

// ============================================================
// Types
// ============================================================

type FeatureTab =
  | 'prescription-ocr'
  | 'generic-substitution'
  | 'demand-forecast'
  | 'expiry-discount'
  | 'fraud-detection'
  | 'voice-billing'
  | 'sales-insights'
  | 'auto-po';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface VoiceBillingResult {
  parsed_items?: any[];
  unrecognized?: any[];
  total_items?: number;
  warnings?: string[];
}

// ============================================================
// Component
// ============================================================

export function AIFeaturesView({ onNavigate, currentRole }: { onNavigate?: (route: string) => void; currentRole?: string }) {
  const [activeTab, setActiveTab] = useState<FeatureTab>('prescription-ocr');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [amcLocked, setAmcLocked] = useState(false);

  // Prescription OCR state
  const [imageData, setImageData] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>('');
  const [ocrProgress, setOcrProgress] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generic substitution state
  const [medName, setMedName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [manufacturer, setManufacturer] = useState('');

  // Voice billing state
  const [transcript, setTranscript] = useState('');

  // Sales insights chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Global language selector — applies to all AI agents in this hub
  const [language, setLanguage] = useState<'english' | 'roman_urdu'>('roman_urdu');

  // Auto PO state — draft editing + approve flow
  const [poEditMode, setPoEditMode] = useState(false);
  const [editableItems, setEditableItems] = useState<any[]>([]);

  useEffect(() => {
    setAmcLocked(!isAMCActive());
  }, []);

  // PERF: Clean up Oracle timer on unmount — prevents interval leak when user
  // navigates away from Sales Insights while AI is still streaming.
  useEffect(() => {
    return () => {
      if (oracleTimerRef.current) {
        clearInterval(oracleTimerRef.current);
        oracleTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, loading]);

  // ---- Helper: log AI usage & call API ----
  const callAPI = async (
    endpoint: string,
    payload: any,
    featureName: string
  ): Promise<any | null> => {
    setLoading(true);
    setError(null);
    setResult(null);
    setNotice(null);
    try {
      const license = getLicense();
      logAuditEvent({
        actor_id: 'system',
        actor_name: license?.store_name || 'PharmacyOS',
        actor_role: 'admin',
        action: 'AI_FEATURE_USE',
        entity_type: 'ai_feature',
        entity_id: featureName,
        entity_name: featureName,
        notes: `Invoked ${featureName}`,
      });
      const res = await authFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      // Guard against HTML error pages (server crash / gateway 502/504 error)
      // This prevents raw HTML from leaking into the AI Output panel.
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await res.text();
        // Detect common gateway error patterns and show friendly message
        if (res.status === 502 || res.status === 504 || text.includes('502 Bad Gateway') || text.includes('504 Gateway Time-out')) {
          throw new Error(`Server timeout (gateway ${res.status}). AI service load par hai. Thodi der baad try karein.`);
        }
        if (res.status === 500) {
          throw new Error(`Server error (500). AI service mein issue hai. Thodi der baad try karein.`);
        }
        throw new Error(`Server returned non-JSON response (${res.status}). AI service temporarily unavailable. Thodi der baad try karein.`);
      }
      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'AI request failed');

      // FRAUD DETECTION SPECIAL CASE: if AI was unavailable but code-flagged
      // findings exist, show them with a notice (not an error)
      if (json.aiAvailable === false && json.codeFlaggedCount > 0) {
        setNotice(`⚠️ AI contextualization unavailable — showing ${json.codeFlaggedCount} code-detected finding(s) only. AI service baad mein available ho ga.`);
      }

      return json.result;
    } catch (err: any) {
      // Friendly error messages for common failure patterns
      const msg = err.message || '';
      if (msg.includes('timed out') || msg.includes('timeout')) {
        setError(`⏱️ AI service timeout. Code-level detection ne findings compute kar liye hain. Dobara try karein ya thodi der baad attempt karein.`);
      } else if (msg.includes('Failed to fetch') || msg.includes('Network error')) {
        setError(`📡 Network error. Internet connection check karein aur dobara try karein.`);
      } else if (msg.includes('502') || msg.includes('504') || msg.includes('Bad Gateway') || msg.includes('Gateway')) {
        setError(`🚫 Server gateway timeout. AI service load par hai. Thodi der baad try karein (30-60 seconds).`);
      } else {
        setError(msg || 'Failed to process request');
      }
      return null;
    } finally {
      setLoading(false);
    }
  };

  // ---- Prescription OCR ----
  // Client-side image resize + compress BEFORE uploading.
  // WHY: A phone-camera photo can be 2-5MB. base64-encoding inflates that
  // ~33%, so the API request payload becomes 3-7MB. The VLM then takes 40-60s
  // to process such a large image → client AbortController fires at 50s →
  // timeout error. By downscaling to max 1280px and JPEG-quality 0.8, we
  // typically reduce the payload 10-20× (to ~150-400KB) which the VLM
  // processes in 5-15s. OCR accuracy is preserved because prescription text
  // is large enough to remain legible at 1280px.
  // PERF: Image resize utility extracted to shared @/lib/pharma/image-utils.ts
  // Used by Prescription OCR + all delivery-scan call sites
  const resizeImageForOCR = (file: File, maxDim: number = 1280, quality: number = 0.8): Promise<string> => {
    return resizeImageForOCRShared(file, maxDim, quality);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageName(file.name);
    try {
      const resized = await resizeImageForOCR(file, 1280, 0.8);
      setImageData(resized);
    } catch (err: any) {
      // Fallback: use the original file if resize fails
      console.warn('Image resize failed, using original:', err.message);
      const reader = new FileReader();
      reader.onload = () => setImageData(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleRunOCR = async () => {
    if (!imageData) {
      setError('Please upload a prescription image first');
      return;
    }
    // TIER 3 SPLIT-PATTERN: Use job-based approach for Vercel Free tier (10s limit).
    // Instead of a single blocking call (which times out at 10s for vision model),
    // we submit a job, poll for result, and trigger processing in separate calls.
    setOcrProgress('Prescription upload ho raha hai...');
    setError(null);
    setLoading(true);

    try {
      const { submitAiJob } = await import('@/lib/pharma/ai-job-client');
      const jobResult = await submitAiJob(
        'prescription-ocr',
        { imageData },
        (message, elapsed) => {
          setOcrProgress(`${message}`);
        }
      );

      if (jobResult.success && jobResult.result) {
        setResult(jobResult.result);
        setOcrProgress(null);
      } else {
        setError(jobResult.error || 'OCR failed. Dobara try karein.');
        setOcrProgress(null);
      }
    } catch (err: any) {
      setError(err.message || 'OCR failed. Dobara try karein.');
      setOcrProgress(null);
    } finally {
      setLoading(false);
    }
  };

  // ---- Generic Substitution ----
  const handleRunGenericSub = async () => {
    if (!medName.trim()) {
      setError('Enter a medicine name first');
      return;
    }
    // LIMIT to top 40 in-stock medicines to keep prompt small and fast
    const allMeds = getMedicines();
    const meds = allMeds
      .filter(m => m.total_stock > 0)
      .slice(0, 40)
      .map(m => ({
        id: m.id, name: m.name, generic_name: m.generic_name,
        manufacturer: m.manufacturer, strength: m.strength,
        dosage_form: m.dosage_form, sale_price: m.sale_price,
        mrp: m.mrp, total_stock: m.total_stock, unit: m.unit,
      }));
    if (meds.length === 0) {
      setError('No medicines in stock. Add stock first to get substitution suggestions.');
      return;
    }
    const r = await callAPI(
      '/api/pharma/generic-substitution',
      {
        medicineName: medName.trim(),
        genericName: genericName.trim(),
        manufacturer: manufacturer.trim(),
        availableMedicines: meds,
      },
      'Generic Substitution'
    );
    if (r) setResult(r);
  };

  // ---- Demand Forecast ----
  const handleRunForecast = async () => {
    const sales = getSales();
    if (sales.length === 0) {
      setError('Koi sales data nahi hai. Pehle POS se kuch sales karein, phir forecast generate karein.');
      return;
    }
    // CRITICAL FIX: Only forecast medicines that ACTUALLY HAVE sales history
    // (not the first 10 of the 23,586 global catalog). getMedicines() returns
    // the merged 23,586 base + account overrides — slice(0,10) grabbed
    // alphabetical 'A' medicines that have zero sales, causing the AI to
    // forecast medicines the user doesn't even stock.
    // Instead: extract medicine IDs from actual sales, then fetch only those.
    const soldMedIds = new Set<string>();
    sales.forEach(s => {
      (s.items || []).forEach((it: any) => {
        if (it.medicine_id) soldMedIds.add(it.medicine_id);
      });
    });
    const allMeds = getMedicines();
    const soldMeds = allMeds.filter(m => soldMedIds.has(m.id));
    // If we have fewer than 3 sold medicines, also include low-stock medicines
    // (actively stocked only) so the user gets a meaningful forecast
    if (soldMeds.length < 3) {
      const invSummary = getInventorySummary();
      const lowStockIds = new Set(invSummary.low_stock_medicines.map(m => m.id));
      const lowStockMeds = allMeds.filter(m => lowStockIds.has(m.id) && !soldMedIds.has(m.id));
      soldMeds.push(...lowStockMeds.slice(0, 10 - soldMeds.length));
    }
    const medicines = soldMeds.slice(0, 10);
    if (medicines.length === 0) {
      setError('Koi actively-stocked medicines nahi mile. Pehle inventory add karein.');
      return;
    }
    const salesHistory = sales.flatMap(s =>
      (s.items || []).map((it: any) => ({
        medicine_id: it.medicine_id,
        medicine_name: it.medicine_name,
        date: s.sale_date,
        quantity: it.quantity,
      }))
    ).slice(0, 100); // limit sales history too
    const r = await callAPI(
      '/api/pharma/demand-forecast',
      {
        salesHistory,
        medicines: medicines.map(m => ({
          id: m.id, name: m.name, category: m.category,
          total_stock: m.total_stock, reorder_level: m.reorder_level,
        })),
        currentMonth: new Date().toISOString().slice(0, 7),
      },
      'Demand Forecast'
    );
    if (r) setResult(r);
  };

  // ---- Expiry Discount ----
  const handleRunExpiryDiscount = async () => {
    const alerts = getExpiryAlerts();
    if (alerts.length === 0) {
      setResult('No expiry alerts found. Generate expiry alerts from Operations first.');
      return;
    }
    const meds = getMedicines();
    const enriched = alerts.map(a => {
      const med = meds.find(m => m.id === a.medicine_id);
      return {
        ...a,
        sale_price: med?.sale_price || 0,
        mrp: med?.mrp || 0,
      };
    });
    const r = await callAPI(
      '/api/pharma/expiry-discount',
      { expiryAlerts: enriched },
      'Expiry Discount'
    );
    if (r) setResult(r);
  };

  // ---- Fraud Detection ----
  const handleRunFraud = async () => {
    const sellerStats = getAllSellerStats();
    if (sellerStats.length === 0) {
      setError('No seller statistics available. Add sellers and process sales first.');
      return;
    }
    const recentSales = getSales().slice(0, 200);
    const recentReturns = getReturns().slice(0, 100);
    const r = await callAPI(
      '/api/pharma/fraud-detection',
      {
        sellerStats,
        recentSales,
        recentReturns,
        auditLog: [],
      },
      'Fraud Detection'
    );
    if (r) setResult(r);
  };

  // ---- Voice Billing ----
  const handleRunVoiceBilling = async () => {
    if (!transcript.trim()) {
      setError('Enter a voice transcript first');
      return;
    }
    // LIMIT to top 40 in-stock medicines to keep prompt small
    const meds = getMedicines()
      .filter(m => m.total_stock > 0)
      .slice(0, 40)
      .map(m => ({
        id: m.id, name: m.name, generic_name: m.generic_name,
        strength: m.strength, dosage_form: m.dosage_form,
        unit: m.unit, sale_price: m.sale_price, total_stock: m.total_stock,
      }));
    if (meds.length === 0) {
      setError('No medicines in stock. Add stock first to use voice billing.');
      return;
    }
    const r = await callAPI(
      '/api/pharma/voice-billing',
      { transcript: transcript.trim(), availableMedicines: meds },
      'Voice Billing'
    );
    if (r) {
      // The API returns an array of parsed_items directly. Normalize to
      // the shape the UI expects: { parsed_items, unrecognized, total_items, warnings }
      const items = Array.isArray(r) ? r : (r.parsed_items || []);
      const unrecognized = items.filter((it: any) => !it.matched_medicine_id);
      const warnings = items
        .filter((it: any) => it.confidence === 'low' || it.note)
        .map((it: any) => `${it.spoken_name || 'Unknown'}: ${it.note || 'Low confidence match'}`);
      setResult({
        parsed_items: items,
        unrecognized,
        total_items: items.length,
        warnings,
      } as VoiceBillingResult);
    }
  };

  // ---- Sales Insights (Oracle Chat) ----
  const [oracleElapsed, setOracleElapsed] = useState(0);
  const oracleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleOracleChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setChatInput('');

    // Build a CONCISE summary instead of sending raw arrays (prevents 2-min timeout)
    const sales = getSales();
    const medicines = getMedicines();
    const expenses = getExpenses();
    const sellers = getSellers();
    const returns = getReturns();

    const totalRevenue = sales.reduce((s, sa) => s + (Number(sa.total_amount) || 0), 0);
    const totalExpenses = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
    // CRITICAL: Use shared getInventorySummary() — only counts actively stocked medicines.
    const invSummary = getInventorySummary();
    const inStockCount = invSummary.in_stock;

    // Top selling medicines (aggregate from sale items)
    const medicineSales: Record<string, number> = {};
    sales.forEach(s => {
      (s.items || []).forEach((it: any) => {
        medicineSales[it.medicine_name] = (medicineSales[it.medicine_name] || 0) + (it.quantity || 0);
      });
    });
    const topMedicines = Object.entries(medicineSales)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, qty]) => `${name} (${qty} units)`);

    const summary = {
      query: userMsg,
      salesCount: sales.length,
      totalRevenue,
      recentSales: sales.slice(0, 5).map(s => ({
        invoice: s.invoice_number,
        total: s.total_amount,
        date: s.sale_date?.slice(0, 10),
        items: s.items?.length || 0,
      })),
      topMedicines,
      medicinesCount: medicines.length,
      inStockCount,
      lowStockCount: invSummary.low_stock,
      totalExpenses,
      sellers: sellers.map(s => `${s.full_name} (${s.seller_code})`),
      returnsCount: returns.length,
    };

    // Start elapsed-time timer for progress feedback
    setOracleElapsed(0);
    oracleTimerRef.current = setInterval(() => {
      setOracleElapsed(prev => prev + 1);
    }, 1000);

    // RESILIENT STREAMING: auto-save, auto-retry, resume from checkpoint
    setLoading(true);
    setError(null);

    const sessionId = `sales-insights-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    // Add empty assistant message, update as chunks arrive
    setChatMessages(prev => [...prev, { role: 'assistant', content: '' }]);

    await resilientStream(
      '/api/pharma/ai',
      { agentType: 'oracle', data: summary, query: userMsg, language },
      sessionId,
      {
        onChunk: (accumulated) => {
          setChatMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: 'assistant', content: accumulated };
            return updated;
          });
        },
        onProgress: () => {}, // PERF: removed console.log — was producing 50+ log lines per AI query
        onError: (err) => {
          // PERF: Clear the timer on error too (was only cleared on success — interval leaked)
          if (oracleTimerRef.current) {
            clearInterval(oracleTimerRef.current);
            oracleTimerRef.current = null;
          }
          setOracleElapsed(0);
          setLoading(false);
          setChatMessages(prev => {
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
          setChatMessages(prev => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: 'assistant', content: finalText };
            return updated;
          });
        },
      }
    );

    // Stop timer
    if (oracleTimerRef.current) {
      clearInterval(oracleTimerRef.current);
      oracleTimerRef.current = null;
    }
    setOracleElapsed(0);
    setLoading(false);
  };

  // ---- Auto Purchase Order ----
  const [poMode, setPOMode] = useState<'overall' | 'recent' | null>(null);
  const [poDays, setPODays] = useState(7);

  const handleAutoPO = async (mode: 'overall' | 'recent', days?: number) => {
    setPOMode(mode);
    const meds = getMedicines();
    const sales = getSales();
    // CRITICAL FIX: Get ALL actively-stocked medicines (those with inventory batch records),
    // NOT just low-stock ones. Previous version used invSummary.low_stock_medicines which
    // only contained low/out-of-stock items — sending just 1 medicine to the AI, which
    // then invented 14+ fake medicines to satisfy the old "15-20 items" prompt demand.
    // Now we use getInventory() to find ALL medicine IDs that have batch records.
    const inventory = getInventory();
    const stockedMedIds = new Set(inventory.map(inv => inv.medicine_id));
    const activelyStockedMeds = meds.filter(m => stockedMedIds.has(m.id));
    const outOfStock = activelyStockedMeds.filter(m => m.total_stock === 0);
    const lowStock = activelyStockedMeds.filter(m => m.total_stock > 0 && m.total_stock <= (m.reorder_level || 10));

    // Send ALL actively-stocked medicines (not just out-of-stock/low-stock) so the
    // AI has real data to work with and doesn't invent medicines.
    // CRITICAL FIX: Previous version sent only out-of-stock + low-stock (often just
    // 1 medicine), then the prompt demanded "kam se kam 15-20 items" — forcing the
    // AI to hallucinate 14+ fake medicines to satisfy the count. Now we send ALL
    // actively-stocked medicines and tell the AI to only include REAL ones.
    //
    // BUG 1 FIX (this round): Removed the `.slice(0, 50)` cap that was silently
    // excluding low-stock medicines beyond position 50. Now ALL actively-stocked
    // medicines are sent. To keep the most critical items first (in case of any
    // downstream payload limits), we sort by stock level ascending — lowest stock
    // first, so out-of-stock and low-stock items are always at the top.
    const sortedActivelyStocked = activelyStockedMeds.slice().sort((a, b) => {
      // Out-of-stock (0) first, then ascending by stock
      const aStock = Number(a.total_stock) || 0;
      const bStock = Number(b.total_stock) || 0;
      if (aStock === 0 && bStock !== 0) return -1;
      if (aStock !== 0 && bStock === 0) return 1;
      return aStock - bStock;
    });
    const poMedicines = sortedActivelyStocked.map(m => ({
      name: m.name,
      total_stock: m.total_stock,
      sale_price: m.sale_price,
      purchase_price: m.purchase_price,
      manufacturer: m.manufacturer,
      sub_category: m.sub_category,
      dosage_form: m.dosage_form,
      unit: m.unit,
      reorder_level: m.reorder_level,
    }));

    if (poMedicines.length === 0) {
      setError('Koi actively-stocked medicines nahi mile. Pehle inventory add karein, phir PO generate karein.');
      setPOMode(null);
      return;
    }

    // For recent mode, filter sales by date range AND sort by date DESC
    let recentSales = sales;
    if (mode === 'recent' && days) {
      const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
      recentSales = sales
        .filter(s => {
          const d = new Date(s.sale_date).getTime();
          return !isNaN(d) && d > cutoff;
        })
        .sort((a, b) => new Date(b.sale_date).getTime() - new Date(a.sale_date).getTime());
    }

    // CRITICAL FIX: The `days` parameter is now passed as a structured field
    // to the server, which uses it for demand-based PO calculation.
    const query = mode === 'overall'
      ? `Poore catalog se purchase order banao. Sirf aur sirf neeche di gayi medicines list ke items include karo — KABHI koi aisi medicine mat add karo jo list mein nahi hai (no inventing). Out-of-stock aur low-stock items ko priority do. Har item ka quantity aur estimated_cost calculate karo (estimated_cost = suggested_quantity × purchase_price). Grand total = sab items ka estimated_cost sum.`
      : `Last ${days || 7} din ki sales dekh kar PO banao. Sirf aur sirf neeche di gayi medicines list ke items include karo — KABHI koi aisi medicine mat add karo jo list mein nahi hai. Jo items bik rahe hain unka stock refill karo. Grand total = sab items ka estimated_cost sum.`;

    const r = await callAPI('/api/pharma/store-manager', {
      query,
      storeData: {
        profile: getProfile(),
        sales: recentSales.slice(0, 200), // Increased from 100 to 200 for better demand data
        medicines: poMedicines,
        suppliers: getSuppliers().map(s => ({ name: s.name, contact_person: s.contact_person, phone: s.phone })),
        expenses: getExpenses().slice(0, 50),
        sellers: getSellers(),
        returns: getReturns().slice(0, 20),
      },
      action: 'draft_purchase_order',
      days: mode === 'recent' ? (days || 7) : 90, // Pass days to server; overall mode uses 90-day window
    }, 'Auto Purchase Order');

    if (r) {
      setResult(r);
      // Initialize editable items from the PO result
      if (r.items && Array.isArray(r.items)) {
        setEditableItems(r.items.map((it: any) => ({ ...it })));
      }
    }
    setPOMode(null);
  };

  // Update quantity in edit mode + recalculate estimated_cost
  const handleQtyChange = (index: number, newQty: number) => {
    setEditableItems(prev => {
      const updated = [...prev];
      const item = updated[index];
      item.suggested_quantity = Math.max(0, Math.round(newQty));
      // Recalculate estimated_cost = qty × purchase_price
      const pp = Number(item.purchase_price) || (Number(item.estimated_cost) / Number(item.suggested_quantity || 1));
      item.estimated_cost = Math.round(item.suggested_quantity * pp);
      return updated;
    });
  };

  // Approve & Create PO — saves to DATABASE with "pending-delivery" status
  const handleApproveAndCreatePO = async () => {
    try {
      const acctId = typeof window !== 'undefined' ? window.localStorage.getItem('po_active_account') || 'no-acct' : 'no-acct';

      // Use editable items (with any quantity changes)
      const finalItems = editableItems.map(it => ({
        medicine_name: it.medicine_name,
        current_stock: it.current_stock,
        suggested_quantity: it.suggested_quantity,
        estimated_cost: it.estimated_cost,
        reason: it.reason,
        supplier_name: it.supplier_name || null,
        supplier_phone: it.supplier_phone || null,
      }));
      // Recalculate grand total from editable items (code-calculated, not AI)
      const finalGrandTotal = finalItems.reduce((sum: number, it: any) => sum + (Number(it.estimated_cost) || 0), 0);

      // Save to DATABASE (not localStorage — ensures cross-device sync)
      // IMPORTANT: use authFetch (not raw fetch) so the Authorization header is
      // attached — the /api/pharma/* middleware rejects requests without a valid
      // session token with 401 "Missing Authorization header".
      const res = await authFetch('/api/pharma/purchase-orders', {
        method: 'POST',
        body: JSON.stringify({
          account_id: acctId,
          po_date: new Date().toISOString().slice(0, 10),
          expected_delivery_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
          items: finalItems,
          grand_total: finalGrandTotal,
          notes: `${finalItems.length} item(s) — code-calculated, owner-approved. Total: Rs. ${finalGrandTotal.toLocaleString()}`,
        }),
      });
      const json = await res.json();

      if (json.success) {
        // Also save to localStorage for backward compat ( Supplier Payments page reads from there)
        const storageKey = `po_draft_purchase_orders_${acctId}`;
        const existing = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
        existing.unshift({
          id: json.order_id,
          created_at: new Date().toISOString(),
          status: 'pending-delivery',
          po: {
            po_date: new Date().toISOString().slice(0, 10),
            expected_delivery_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
            items: finalItems,
            estimated_grand_total: finalGrandTotal,
            notes: `${finalItems.length} item(s) — code-calculated, owner-approved. Total: Rs. ${finalGrandTotal.toLocaleString()}`,
            code_calculated: true,
          },
        });
        window.localStorage.setItem(storageKey, JSON.stringify(existing));
        window.dispatchEvent(new Event('po-draft-po-updated'));

        alert(`✅ Purchase Order approved & created!\nStatus: Pending Delivery\nItems: ${editableItems.length}\nTotal: Rs. ${finalGrandTotal.toLocaleString()}`);
        setResult(null);
        setPoEditMode(false);
        setEditableItems([]);
      } else {
        alert(`❌ Failed to create PO: ${json.error}`);
      }
    } catch (err: any) {
      alert(`❌ Error: ${err.message}`);
    }
  };

  const handleApprovePO = () => {
    // Save the draft PO to localStorage — MUST be account-scoped to prevent cross-account leakage
    try {
      const acctId = typeof window !== 'undefined' ? window.localStorage.getItem('po_active_account') || 'no-acct' : 'no-acct';
      const storageKey = `po_draft_purchase_orders_${acctId}`;
      const existing = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
      existing.unshift({
        id: `po-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        created_at: new Date().toISOString(),
        status: 'approved',
        po: result,
      });
      window.localStorage.setItem(storageKey, JSON.stringify(existing));
    } catch { /* ignore */ }
    alert('Purchase Order approved aur save ho gaya!');
    setResult(null);
  };

  const handleTabChange = (tab: FeatureTab) => {
    setActiveTab(tab);
    setResult(null);
    setError(null);
    setNotice(null);
  };

  // ============================================================
  // Tab definitions
  // ============================================================
  const tabs: { id: FeatureTab; label: string; icon: any; desc: string }[] = [
    { id: 'prescription-ocr', label: 'Prescription OCR', icon: ScanLine, desc: 'Image → medicines' },
    { id: 'generic-substitution', label: 'Generic Substitution', icon: Repeat, desc: 'Find alternatives' },
    { id: 'demand-forecast', label: 'Demand Forecast', icon: TrendingUp, desc: '30-day prediction' },
    { id: 'expiry-discount', label: 'Expiry Discount', icon: Percent, desc: 'Clearance pricing' },
    { id: 'fraud-detection', label: 'Fraud Detection', icon: ShieldAlert, desc: 'Risk assessment' },
    { id: 'voice-billing', label: 'Voice Billing', icon: Mic, desc: 'Voice → cart items' },
    { id: 'sales-insights', label: 'Sales Insights', icon: MessageSquare, desc: 'Chat with Oracle' },
    { id: 'auto-po', label: 'Auto Purchase Order', icon: ShoppingCart, desc: 'AI draft PO' },
  ];

  // ============================================================
  // Render helpers
  // ============================================================
  const renderStringResult = (text: string) => (
    <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-4 text-xs text-slate-200 whitespace-pre-wrap overflow-y-auto max-h-[500px]">
      {text}
    </div>
  );

  const renderArrayResult = (arr: any[]) => (
    <div className="space-y-2 max-h-[500px] overflow-y-auto">
      <p className="text-xs text-brand font-semibold mb-2">{arr.length} items returned</p>
      {arr.map((item, i) => {
        // ── FRAUD DETECTION renderer — displays rich evidence fields ──
        // Triggered when the item has risk_type or risk_level (fraud findings)
        if (item.risk_type || item.risk_level) {
          const riskColor = item.risk_level === 'critical' ? 'red'
            : item.risk_level === 'high' ? 'orange'
            : item.risk_level === 'medium' ? 'amber'
            : 'slate';
          const riskClasses: Record<string, string> = {
            red: 'border-red-500/50 bg-red-950/30 text-red-300',
            orange: 'border-orange-500/50 bg-orange-950/30 text-orange-300',
            amber: 'border-amber-500/50 bg-amber-950/30 text-amber-300',
            slate: 'border-slate-700/50 bg-slate-900/30 text-slate-300',
          };
          return (
            <div key={i} className={`border rounded-lg p-3 text-xs ${riskClasses[riskColor]}`}>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="font-bold uppercase tracking-wide">{item.risk_type || 'unknown'}</span>
                  <span className="ml-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-black/30">
                    {item.risk_level || 'unknown'}
                  </span>
                  {item.risk_score != null && (
                    <span className="ml-2 text-[10px] font-mono opacity-70">score: {item.risk_score}/100</span>
                  )}
                </div>
                {item.estimated_loss != null && item.estimated_loss > 0 && (
                  <span className="font-mono font-bold">Loss: PKR {item.estimated_loss}</span>
                )}
              </div>
              <p className="text-slate-200 mb-2">{item.description}</p>
              {/* Concrete evidence for the flagged transaction */}
              <div className="grid grid-cols-2 gap-1 text-[10px] mb-2 opacity-90">
                {item.invoice_number && <span>Invoice: <span className="font-mono font-bold">{item.invoice_number}</span></span>}
                {item.seller_name && <span>Seller: {item.seller_name}</span>}
                {item.discount_percent != null && <span>Discount: <span className="font-bold">{item.discount_percent}%</span></span>}
                {item.discount_amount != null && <span>Discount Amt: PKR {item.discount_amount}</span>}
                {item.subtotal != null && <span>Subtotal: PKR {item.subtotal}</span>}
                {item.sale_date && <span>Date: {item.sale_date?.slice(0, 10)}</span>}
              </div>
              {Array.isArray(item.evidence) && item.evidence.length > 0 && (
                <div className="bg-black/20 rounded p-2 mb-2">
                  <p className="text-[9px] uppercase opacity-60 mb-1">Evidence:</p>
                  {item.evidence.map((ev: any, j: number) => (
                    <p key={j} className="text-[10px] font-mono opacity-80">• [{ev.type}] {ev.ref}: {ev.detail}</p>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-2 text-[10px]">
                {item.recommended_action && (
                  <span className="px-2 py-0.5 rounded bg-brand/20 text-brand">Action: {item.recommended_action}</span>
                )}
              </div>
              {item.prevention_tip && (
                <p className="mt-2 text-[10px] text-slate-400 italic">💡 {item.prevention_tip}</p>
              )}
            </div>
          );
        }
        // ── DEFAULT renderer for non-fraud results (medicines, substitutions, etc.) ──
        return (
        <div key={i} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 text-xs">
          <div className="flex justify-between items-start mb-1">
            <p className="font-semibold text-slate-200">
              {item.medicine_name || item.name || item.spoken_name || item.medicine || `Item ${i + 1}`}
            </p>
            {item.sale_price != null && (
              <span className="text-brand font-mono font-bold">Rs {item.sale_price}</span>
            )}
            {item.savings_percent != null && (
              <span className="text-emerald-400 font-mono text-[10px]">-{item.savings_percent}%</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400">
            {item.generic_name && <span>Generic: {item.generic_name}</span>}
            {item.manufacturer && <span>Mfr: {item.manufacturer}</span>}
            {item.strength && <span>Strength: {item.strength}</span>}
            {item.dosage_form && <span>Form: {item.dosage_form}</span>}
            {item.quantity != null && <span>Qty: {item.quantity}</span>}
            {item.unit && <span>Unit: {item.unit}</span>}
            {item.frequency && <span>Freq: {item.frequency}</span>}
            {item.duration_days != null && item.duration_days !== '' && <span>Days: {item.duration_days}</span>}
            {item.confidence && <span>Confidence: {item.confidence}</span>}
            {item.recommendation && <span>Rec: {item.recommendation}</span>}
            {item.risk_level && <span>Risk: {item.risk_level}</span>}
            {item.severity && <span>Severity: {item.severity}</span>}
          </div>
          {item.clinical_notes && (
            <p className="mt-1 text-[10px] text-amber-400/80 italic">{item.clinical_notes}</p>
          )}
          {item.dosage_instructions && (
            <p className="mt-1 text-[10px] text-slate-400 italic">Instructions: {item.dosage_instructions}</p>
          )}
          {item.note && (
            <p className="mt-1 text-[10px] text-slate-500 italic">{item.note}</p>
          )}
        </div>
        );
      })}
    </div>
  );

  const renderObjectResult = (obj: any) => {
    // Purchase Order shape — render as professional document with editable quantities
    if (obj && typeof obj === 'object' && (obj.items || obj.po_items || obj.draft_purchase_order)) {
      const po = obj.draft_purchase_order || obj;
      const items = poEditMode ? editableItems : (po.items || po.po_items || []);
      const profile = getProfile();
      // Always recalculate grand total from current items (never trust stored value)
      const grandTotal = items.reduce((s: number, it: any) => s + (Number(it.estimated_cost) || 0), 0);
      const poDate = po.po_date || new Date().toISOString().split('T')[0];
      const deliveryDate = po.expected_delivery_date || '';

      return (
        <div className="space-y-4 max-h-[500px] overflow-y-auto">
          {/* Code-calculated badge */}
          {po.code_calculated && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-1.5 text-[10px] text-emerald-400 flex items-center gap-2">
              <CheckCircle className="h-3 w-3" />
              Code-calculated PO — quantities & costs backend se precisely calculate hue hain, AI-invented nahi.
            </div>
          )}

          {/* PO Header — Store Info */}
          <div className="bg-slate-950/60 border border-brand/20 rounded-lg p-4 text-center">
            <h3 className="text-lg font-bold text-slate-100">{profile.pharmacy_name || 'Pharmacy'}</h3>
            {profile.address && <p className="text-[10px] text-slate-400">{profile.address}{profile.city ? `, ${profile.city}` : ''}</p>}
            {profile.owner_phone && <p className="text-[10px] text-slate-400">Tel: {profile.owner_phone}</p>}
            {profile.license_number && <p className="text-[9px] text-slate-500">License: {profile.license_number}</p>}
            <div className="mt-2 pt-2 border-t border-slate-800">
              <p className="text-sm font-bold text-brand">PURCHASE ORDER (DRAFT)</p>
              <p className="text-[10px] text-slate-400">Date: {poDate}{deliveryDate ? ` | Expected Delivery: ${deliveryDate}` : ''}</p>
            </div>
          </div>

          {/* PO Items Table — with editable quantity in edit mode */}
          {items.length > 0 ? (
            <div className="border border-slate-800 rounded-lg overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-mono uppercase text-[9px]">
                    <th className="text-left p-2">#</th>
                    <th className="text-left p-2">Product Name</th>
                    <th className="text-center p-2">Current Stock</th>
                    <th className="text-center p-2">Order Qty {poEditMode && '✏️'}</th>
                    <th className="text-right p-2">Unit Cost</th>
                    <th className="text-right p-2">Est. Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it: any, i: number) => (
                    <tr key={i} className="border-b border-slate-800/30">
                      <td className="p-2 text-slate-500">{i + 1}</td>
                      <td className="p-2">
                        <p className="font-semibold text-slate-200">{it.medicine_name || it.name || 'Unknown'}</p>
                        {it.reason && <p className="text-[9px] text-slate-500">{it.reason}</p>}
                      </td>
                      <td className="p-2 text-center text-slate-400">
                        {it.current_stock ?? '-'}
                        {it.reorder_level && <span className="text-[8px] text-slate-600 block">/ {it.reorder_level} reorder</span>}
                      </td>
                      <td className="p-2 text-center">
                        {poEditMode ? (
                          <input
                            type="number"
                            value={it.suggested_quantity || 0}
                            onChange={e => handleQtyChange(i, parseInt(e.target.value) || 0)}
                            className="w-16 bg-slate-950 border border-brand/40 text-brand font-bold text-center p-1 rounded text-xs focus:outline-none focus:border-brand"
                          />
                        ) : (
                          <span className="font-bold text-brand">{it.suggested_quantity || '-'}</span>
                        )}
                      </td>
                      <td className="p-2 text-right text-slate-400 font-mono">
                        {it.purchase_price ? `Rs ${Number(it.purchase_price).toLocaleString()}` : '-'}
                      </td>
                      <td className="p-2 text-right font-mono text-slate-300">
                        Rs {Number(it.estimated_cost || 0).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-950/80 border-t-2 border-brand/30">
                    <td colSpan={5} className="p-2 text-right font-bold text-slate-200">GRAND TOTAL (code-calculated):</td>
                    <td className="p-2 text-right font-mono font-bold text-brand text-sm">Rs {grandTotal.toLocaleString()}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 text-xs text-emerald-400 text-center">
              ✅ Koi items reorder ke liye nahi hain — saare medicines above reorder level hain.
            </div>
          )}

          {/* Notes */}
          {po.notes && <p className="text-[10px] text-slate-500 italic">{po.notes}</p>}

          {/* Edit / Approve Buttons */}
          {items.length > 0 && (
            <div className="flex gap-2">
              {!poEditMode ? (
                <>
                  <button
                    onClick={() => setPoEditMode(true)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    ✏️ Edit Quantities
                  </button>
                  <button
                    onClick={handleApproveAndCreatePO}
                    className="flex-1 glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingCart className="h-4 w-4" /> Approve & Create PO
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setPoEditMode(false);
                      // Reset editable items from original result
                      if (result?.items) setEditableItems(result.items.map((it: any) => ({ ...it })));
                    }}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 py-2.5 rounded-lg text-sm font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setPoEditMode(false)}
                    className="flex-1 bg-brand/20 hover:bg-brand/30 text-brand border border-brand/40 py-2.5 rounded-lg text-sm font-bold cursor-pointer"
                  >
                    ✓ Save Changes
                  </button>
                  <button
                    onClick={handleApproveAndCreatePO}
                    className="flex-1 glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShoppingCart className="h-4 w-4" /> Approve & Create PO
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      );
    }

    // Voice billing shape
    if (obj && typeof obj === 'object' && 'parsed_items' in obj) {
      const vb = obj as VoiceBillingResult;
      return (
        <div className="space-y-3 max-h-[500px] overflow-y-auto">
          {vb.warnings && vb.warnings.length > 0 && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                <p className="text-xs font-bold text-amber-400">
                  Warnings ({vb.warnings.length})
                </p>
              </div>
              <ul className="space-y-1">
                {vb.warnings.map((w, i) => (
                  <li key={i} className="text-[11px] text-amber-300/90">• {w}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-400">Total items: <span className="text-brand font-bold">{vb.total_items || 0}</span></span>
            <span className="text-slate-400">Unrecognized: <span className="text-red-400 font-bold">{vb.unrecognized?.length || 0}</span></span>
          </div>
          {vb.parsed_items && vb.parsed_items.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-brand font-semibold">Parsed Items</p>
              {vb.parsed_items.map((it, i) => (
                <div key={i} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 text-xs">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-semibold text-slate-200">{it.spoken_name || it.matched_medicine_name || 'Unknown'}</p>
                    <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                      it.confidence === 'high' ? 'bg-emerald-500/20 text-emerald-300' :
                      it.confidence === 'medium' ? 'bg-amber-500/20 text-amber-300' :
                      'bg-red-500/20 text-red-300'
                    }`}>{it.confidence}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400">
                    {it.matched_medicine_name && <span>Matched: {it.matched_medicine_name}</span>}
                    {it.quantity != null && <span>Qty: {it.quantity}</span>}
                    {it.unit && <span>Unit: {it.unit}</span>}
                  </div>
                  {it.note && <p className="mt-1 text-[10px] text-slate-500 italic">{it.note}</p>}
                </div>
              ))}
            </div>
          )}
          {vb.unrecognized && vb.unrecognized.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs text-red-400 font-semibold">Unrecognized Items</p>
              {vb.unrecognized.map((it, i) => (
                <div key={i} className="bg-red-500/5 border border-red-500/20 rounded px-2 py-1 text-[11px] text-red-300">
                  {it.spoken_name || 'Unknown'} — no catalog match
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }
    // Generic object — pretty print as cards
    return (
      <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-4 text-xs text-slate-200 whitespace-pre-wrap overflow-y-auto max-h-[500px] font-mono">
        {JSON.stringify(obj, null, 2)}
      </div>
    );
  };

  const renderResult = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <RefreshCw className="h-8 w-8 animate-spin text-brand" />
          <p className="text-xs text-slate-400 font-mono">AI_PROCESSING...</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="text-center py-12">
          <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-400" />
          <p className="text-xs text-red-400 font-semibold">{error}</p>
        </div>
      );
    }
    if (!result) {
      return (
        <div className="text-center py-12 text-slate-500 text-xs">
          <Sparkles className="h-10 w-10 mx-auto mb-3 opacity-50" />
          Run an AI feature to see results here
        </div>
      );
    }
    // FRAUD DETECTION SAFETY NET NOTICE: when AI was unavailable but code-flagged
    // findings exist, show an amber notice above the rendered result so the user
    // understands why no AI-added findings are present.
    const noticeBanner = notice ? (
      <div className="mb-3 bg-amber-500/10 border border-amber-500/40 rounded-lg p-3 flex items-start gap-2">
        <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-amber-300 font-medium leading-relaxed">{notice}</p>
      </div>
    ) : null;
    if (typeof result === 'string') return (
      <div>
        {noticeBanner}
        {renderStringResult(result)}
      </div>
    );
    if (Array.isArray(result)) return (
      <div>
        {noticeBanner}
        {renderArrayResult(result)}
      </div>
    );
    return (
      <div>
        {noticeBanner}
        {renderObjectResult(result)}
      </div>
    );
  };

  // ============================================================
  // Render
  // ============================================================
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
                AI features require an active Annual Maintenance Contract. Renew your subscription to unlock AI capabilities.
              </p>
              <button
                onClick={() => onNavigate?.('license')}
                className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer mx-auto"
              >
                <Lock className="h-3.5 w-3.5" /> Manage License
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="bg-gradient-to-r from-brand/10 via-slate-950/70 to-slate-950/40 border border-brand/25 rounded-xl p-5 flex items-center gap-4">
        <div className="bg-brand/10 p-3 rounded-xl text-brand border border-brand/20 animate-pulse-glow">
          <Sparkles className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            AI Features Hub
            <Zap className="h-4 w-4 text-brand animate-pulse" />
          </h2>
          <p className="text-xs text-slate-400">Intelligent pharmacy tools — OCR, forecasting, fraud detection & more</p>
        </div>
      </div>

      {/* Feature Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`p-3 rounded-xl border transition-all cursor-pointer text-left ${
                isActive
                  ? 'bg-brand/10 border-brand/40 shadow-[0_0_15px_rgba(2,195,154,0.1)]'
                  : 'bg-slate-950/40 border-slate-800/50 hover:border-slate-700'
              }`}
            >
              <Icon className={`h-5 w-5 mb-1.5 ${isActive ? 'text-brand' : 'text-slate-400'}`} />
              <p className={`text-[11px] font-bold leading-tight ${isActive ? 'text-brand' : 'text-slate-200'}`}>{tab.label}</p>
              <p className="text-[9px] text-slate-500">{tab.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Input Panel */}
        <div className="lg:col-span-5 immersive-card rounded-xl p-5 space-y-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'prescription-ocr' && (
                <div key="ocr-input" className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <ScanLine className="h-5 w-5 text-brand" />
                    <h3 className="font-semibold text-slate-100 text-sm">Prescription OCR</h3>
                  </div>
                  <p className="text-xs text-slate-400">Upload a prescription image. AI extracts every medicine line item.</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-2 border-dashed border-slate-700 hover:border-brand/40 rounded-lg p-6 text-center transition-colors cursor-pointer"
                  >
                    {imageData ? (
                      <div className="space-y-2">
                        <img src={imageData} alt="Preview" className="max-h-32 mx-auto rounded" />
                        <p className="text-xs text-slate-300 truncate">{imageName}</p>
                        <p className="text-[10px] text-brand">Click to change</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Upload className="h-8 w-8 mx-auto text-slate-500" />
                        <p className="text-xs text-slate-400">Click to upload prescription</p>
                        <p className="text-[10px] text-slate-600">PNG, JPG up to ~5MB</p>
                      </div>
                    )}
                  </button>
                  <button
                    onClick={handleRunOCR}
                    disabled={loading || !imageData}
                    className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ImageIcon className="h-4 w-4" /> Run OCR
                  </button>
                  {ocrProgress && (
                    <div className="bg-brand/10 border border-brand/30 rounded-lg p-3 text-xs text-brand flex items-center gap-2 animate-pulse">
                      <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      <span>{ocrProgress}</span>
                    </div>
                  )}
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Tip: Image automatically resized to max 1280px for fast OCR. Complex handwritten prescriptions may take 30-60s. System auto-retries once on timeout.
                  </p>
                </div>
              )}

              {activeTab === 'generic-substitution' && (
                <div key="generic-input" className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Repeat className="h-5 w-5 text-brand" />
                    <h3 className="font-semibold text-slate-100 text-sm">Generic Substitution</h3>
                  </div>
                  <p className="text-xs text-slate-400">Enter the prescribed medicine to find affordable in-stock alternatives.</p>
                  <div className="space-y-2">
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase font-mono">Medicine Name</label>
                      <input
                        type="text"
                        value={medName || ''}
                        onChange={e => setMedName(e.target.value)}
                        placeholder="e.g. Augmentin 625mg"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase font-mono">Generic Name (optional)</label>
                      <input
                        type="text"
                        value={genericName || ''}
                        onChange={e => setGenericName(e.target.value)}
                        placeholder="e.g. Co-Amoxiclav"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase font-mono">Manufacturer (optional)</label>
                      <input
                        type="text"
                        value={manufacturer || ''}
                        onChange={e => setManufacturer(e.target.value)}
                        placeholder="e.g. GSK"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleRunGenericSub}
                    disabled={loading || !medName.trim()}
                    className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Pill className="h-4 w-4" /> Find Alternatives
                  </button>
                </div>
              )}

              {activeTab === 'demand-forecast' && (
                <div key="forecast-input" className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-5 w-5 text-brand" />
                    <h3 className="font-semibold text-slate-100 text-sm">Demand Forecast</h3>
                  </div>
                  <p className="text-xs text-slate-400">AI predicts 30-day demand for every medicine based on sales history.</p>
                  <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 space-y-1 text-xs">
                    {(() => {
                      const sales = getSales();
                      const meds = getMedicines();
                      return (
                        <>
                          <p className="text-slate-400">Sales records: <span className="text-slate-200 font-bold">{sales.length}</span></p>
                          <p className="text-slate-400">Medicines in catalog: <span className="text-slate-200 font-bold">{meds.length}</span></p>
                          <p className="text-slate-400">Forecast window: <span className="text-brand font-bold">30 days</span></p>
                        </>
                      );
                    })()}
                  </div>
                  <button
                    onClick={handleRunForecast}
                    disabled={loading}
                    className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <TrendingUp className="h-4 w-4" /> Generate Forecast
                  </button>
                </div>
              )}

              {activeTab === 'expiry-discount' && (
                <div key="discount-input" className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Percent className="h-5 w-5 text-brand" />
                    <h3 className="font-semibold text-slate-100 text-sm">Expiry Discount</h3>
                  </div>
                  <p className="text-xs text-slate-400">AI suggests clearance discounts for medicines nearing expiry.</p>
                  <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 space-y-1 text-xs">
                    {(() => {
                      const alerts = getExpiryAlerts();
                      const critical = alerts.filter(a => a.severity === 'critical').length;
                      const warning = alerts.filter(a => a.severity === 'warning').length;
                      return (
                        <>
                          <p className="text-slate-400">Active expiry alerts: <span className="text-slate-200 font-bold">{alerts.length}</span></p>
                          <p className="text-red-400">Critical: <span className="font-bold">{critical}</span></p>
                          <p className="text-amber-400">Warning: <span className="font-bold">{warning}</span></p>
                        </>
                      );
                    })()}
                  </div>
                  <button
                    onClick={handleRunExpiryDiscount}
                    disabled={loading}
                    className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Percent className="h-4 w-4" /> Suggest Discounts
                  </button>
                </div>
              )}

              {activeTab === 'fraud-detection' && (
                <div key="fraud-input" className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldAlert className="h-5 w-5 text-brand" />
                    <h3 className="font-semibold text-slate-100 text-sm">Fraud Detection</h3>
                  </div>
                  <p className="text-xs text-slate-400">AI analyses seller activity, sales, returns & audit log to surface suspicious patterns.</p>
                  <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 space-y-1 text-xs">
                    {(() => {
                      const stats = getAllSellerStats();
                      const sales = getSales().slice(0, 200);
                      const returns = getReturns().slice(0, 100);
                      return (
                        <>
                          <p className="text-slate-400">Sellers analysed: <span className="text-slate-200 font-bold">{stats.length}</span></p>
                          <p className="text-slate-400">Recent sales: <span className="text-slate-200 font-bold">{sales.length}</span></p>
                          <p className="text-slate-400">Recent returns: <span className="text-slate-200 font-bold">{returns.length}</span></p>
                        </>
                      );
                    })()}
                  </div>
                  <button
                    onClick={handleRunFraud}
                    disabled={loading}
                    className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <ShieldAlert className="h-4 w-4" /> Run Risk Assessment
                  </button>
                </div>
              )}

              {activeTab === 'voice-billing' && (
                <div key="voice-input" className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Mic className="h-5 w-5 text-brand" />
                    <h3 className="font-semibold text-slate-100 text-sm">Voice Billing</h3>
                  </div>
                  <p className="text-xs text-slate-400">Paste a voice transcript (Urdu/Roman Urdu). AI parses medicines + quantities for the POS cart.</p>
                  <textarea
                    className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-3 rounded-lg text-sm focus:outline-none focus:border-brand resize-none"
                    rows={5}
                    placeholder="e.g. 2 strip Panadol aur 1 bottle Augmentin syrup dena"
                    value={transcript || ''}
                    onChange={e => setTranscript(e.target.value)}
                  />
                  <button
                    onClick={handleRunVoiceBilling}
                    disabled={loading || !transcript.trim()}
                    className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Mic className="h-4 w-4" /> Parse Transcript
                  </button>
                  <p className="text-[10px] text-slate-500">Tip: Use ASR to convert voice → text, then paste here.</p>
                </div>
              )}

              {activeTab === 'sales-insights' && (
                <div key="insights-input" className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="h-5 w-5 text-brand" />
                    <h3 className="font-semibold text-slate-100 text-sm">Sales Insights (Oracle)</h3>
                  </div>
                  {/* Language Selector */}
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
                  <p className="text-xs text-slate-400">Ask PharmaOS Oracle about your sales, inventory, and operations.</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Top selling medicines this month', 'Slow-moving stock', 'Best time to reorder', 'Sales by category'].map(q => (
                      <button
                        key={q}
                        onClick={() => setChatInput(q)}
                        className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 hover:text-brand hover:border-brand/30 px-2 py-1 rounded cursor-pointer transition-colors"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                  <textarea
                    className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-3 rounded-lg text-sm focus:outline-none focus:border-brand resize-none"
                    rows={3}
                    placeholder="Ask Oracle anything..."
                    value={chatInput || ''}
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
              )}

              {activeTab === 'auto-po' && (
                <div key="auto-po" className="space-y-3">
                  <div className="flex items-center gap-2 mb-2">
                    <ShoppingCart className="h-5 w-5 text-brand" />
                    <h3 className="font-semibold text-slate-100 text-sm">Auto Purchase Order</h3>
                  </div>
                  <p className="text-xs text-slate-400">AI aapke stock aur sales data dekh kar ek professional purchase order draft banayega. Owner confirm karega tabhi save hoga.</p>

                  {currentRole !== 'owner' && currentRole !== 'admin' && (
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 flex items-start gap-3">
                      <Lock className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-amber-400">Ye feature sirf Owner ke liye hai</p>
                        <p className="text-xs text-slate-400 mt-1">
                          Auto Purchase Order sensitive financial data access karta hai (sales, costs, suppliers).
                          Is liye sirf Owner ya Admin hi use kar sakte hain. Manager ya Seller is feature ko use nahi kar sakte.
                        </p>
                        <p className="text-[10px] text-slate-500 mt-2">
                          Agar aapko PO generate karna hai, to Owner se request karein ya Owner login karke generate karein.
                        </p>
                      </div>
                    </div>
                  )}

                  {currentRole !== 'owner' && currentRole !== 'admin' ? null : (
                    <>
                      <div className="space-y-2 pt-2">
                        <p className="text-[10px] text-slate-500 font-mono uppercase">Option A: Overall Analysis</p>
                        <button
                          onClick={() => handleAutoPO('overall')}
                          disabled={loading}
                          className="w-full bg-slate-950 border border-slate-800 hover:border-brand/40 text-slate-200 hover:text-brand p-3 rounded-lg text-xs text-left cursor-pointer transition-all disabled:opacity-50"
                        >
                          <span className="font-semibold">Poore catalog se PO banayein</span>
                          <br />
                          <span className="text-[10px] text-slate-500">Saare low-stock items + comprehensive analysis</span>
                        </button>

                        <p className="text-[10px] text-slate-500 font-mono uppercase pt-2">Option B: Recent Sales-Based</p>
                        <div className="grid grid-cols-4 gap-2">
                          {[7, 14, 21, 28].map(d => (
                            <button
                              key={d}
                              onClick={() => handleAutoPO('recent', d)}
                              disabled={loading}
                              className="bg-slate-950 border border-slate-800 hover:border-brand/40 text-slate-200 hover:text-brand py-2.5 rounded-lg text-xs font-bold cursor-pointer transition-all disabled:opacity-50"
                            >
                              {d} din
                            </button>
                          ))}
                        </div>
                      </div>

                      {loading && poMode && (
                        <div className="flex items-center gap-2 text-xs text-brand pt-2">
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          AI purchase order bana raha hai...
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-7 immersive-card rounded-xl p-5 min-h-[500px] flex flex-col">
          {activeTab === 'sales-insights' ? (
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2">
                  <Bot className="h-4 w-4 text-brand" /> Oracle Conversation
                </h3>
                {chatMessages.length > 0 && (
                  <button
                    onClick={() => setChatMessages([])}
                    className="text-[10px] text-slate-500 hover:text-red-400 cursor-pointer"
                  >
                    Clear
                  </button>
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
                          <div className="whitespace-pre-wrap">{msg.content}</div>
                        ) : (
                          msg.content
                        )}
                      </div>
                    </div>
                  ))
                )}
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-950/60 border border-slate-800/50 rounded-lg p-3 text-xs text-slate-400 flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <RefreshCw className="h-3 w-3 animate-spin text-brand" /> Oracle is analyzing your business data...
                      </div>
                      {oracleElapsed > 0 && (
                        <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5">
                          <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand animate-pulse" />
                          Elapsed: {oracleElapsed}s {oracleElapsed > 15 && '— still working, please wait...'}
                        </div>
                      )}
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
                  <span className="text-[10px] text-slate-500 font-mono">
                    {activeTab.replace(/-/g, ' ').toUpperCase()}
                  </span>
                )}
              </div>
              {renderResult()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
