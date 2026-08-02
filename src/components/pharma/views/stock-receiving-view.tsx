'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Truck, Package, Calendar, DollarSign, Loader2, Sparkles,
  CheckCircle, AlertTriangle, Clipboard, ScanLine, Plus,
  X, Edit, RefreshCw, Zap, Brain, FileText, Image as ImageIcon,
  Upload, Camera, FileImage
} from 'lucide-react';
import {
  getMedicinesForActiveBranch as getMedicines, getInventoryForActiveBranch as getInventory, receiveStock, type ReceivedItem
} from '@/lib/pharma/store';
import { authFetch } from '@/lib/pharma/api-client';
import { resizeImageForOCR } from '@/lib/pharma/image-utils';
import { formatDisplay } from '@/lib/pharma/date-utils';
import type { Medicine } from '@/lib/pharma/types';

interface ScannedItem {
  matched_medicine_id: string | null;
  medicine_name: string;
  matched_catalog_name: string | null;
  batch_number: string;
  expiry_date: string;
  quantity: number;
  pack_unit: string;
  purchase_price: number;
  mrp: number;
  confidence: 'high' | 'medium' | 'low';
  notes: string;
}

type InputMode = 'image' | 'text';

export function StockReceivingView() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [inputMode, setInputMode] = useState<InputMode>('image');
  const [invoiceText, setInvoiceText] = useState('');
  const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]);
  const [scanning, setScanning] = useState(false);
  const [receiving, setReceiving] = useState(false);
  const [received, setReceived] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Image upload states
  const [uploadedImage, setUploadedImage] = useState<string | null>(null); // base64 data URL
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Supplier info extracted from image
  const [supplierInfo, setSupplierInfo] = useState<{ supplier_name: string; invoice_number: string; invoice_date: string } | null>(null);

  useEffect(() => {
    setMedicines(getMedicines());
  }, []);

  // Handle image file selection — PERF: resize before storing to reduce VLM payload
  const handleImageFile = async (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Sirf image file upload karein (JPG, PNG, etc.)');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image 10MB se choti honi chahiye');
      return;
    }

    try {
      // PERF: Resize to 1280px JPEG q=0.8 — reduces payload from ~5MB to ~200KB
      // This prevents VLM timeout errors and speeds up OCR processing.
      const resizedDataUrl = await resizeImageForOCR(file, 1280, 0.8);
      setUploadedImage(resizedDataUrl);
      setImagePreview(resizedDataUrl);
      setScannedItems([]);
      setSupplierInfo(null);
    } catch (err: any) {
      setError('Image process nahi ho saki: ' + (err.message || 'Unknown error'));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleImageFile(file);
  };

  const handleScanText = async () => {
    if (!invoiceText.trim()) {
      setError('Pehle supplier ki invoice text paste karein');
      return;
    }
    setError(null);
    setScanning(true);
    setScannedItems([]);
    setReceived(0);

    try {
      const catalog = medicines.map(m => `${m.id} | ${m.name}`).join('\n');
      const res = await authFetch('/api/pharma/delivery-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceText, catalog }),
      });
      // BUG 2 PATTERN FIX: Guard against HTML error pages before JSON parse
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await res.text();
        if (res.status === 502 || res.status === 504 || text.includes('502 Bad Gateway') || text.includes('504 Gateway Time-out')) {
          throw new Error('Server timeout — AI service load par hai. Thodi der baad try karein.');
        }
        throw new Error(`Server error (${res.status}). AI service temporarily unavailable.`);
      }
      const json = await res.json();
      if (!json.success) throw new Error(json.error || 'Scan failed');
      setScannedItems(json.items);
      setSupplierInfo(null);
    } catch (err: any) {
      setError(err.message || 'Scan failed');
    } finally {
      setScanning(false);
    }
  };

  const handleScanImage = async () => {
    if (!uploadedImage) {
      setError('Pehle invoice ki image upload karein');
      return;
    }
    setError(null);
    setScanning(true);
    setScannedItems([]);
    setReceived(0);

    try {
      const catalog = medicines.map(m => `${m.id} | ${m.name}`).join('\n');

      // TIER 3 SPLIT-PATTERN: Use job-based approach for Vercel Free tier.
      // Vision model takes 15-30s — too long for single 10s request.
      const { submitAiJob } = await import('@/lib/pharma/ai-job-client');
      const jobResult = await submitAiJob(
        'delivery-scan-image',
        { imageData: uploadedImage, catalog },
        (message) => {
          setError(null); // Clear any previous error
          // Update scanning message via a state if available, or just use console
          console.log('[Scan Image]', message);
        }
      );

      if (jobResult.success && jobResult.result) {
        const result = jobResult.result;
        setScannedItems(result.items || []);
        setSupplierInfo({
          supplier_name: result.supplier_name || '',
          invoice_number: result.invoice_number || '',
          invoice_date: result.invoice_date || '',
        });
      } else {
        throw new Error(jobResult.error || 'Image scan failed');
      }
    } catch (err: any) {
      setError(err.message || 'Image scan failed');
    } finally {
      setScanning(false);
    }
  };

  const handleEditItem = (idx: number, field: string, value: any) => {
    setScannedItems(prev => prev.map((item, i) =>
      i === idx ? { ...item, [field]: value } : item
    ));
  };

  const handleReceiveStock = async () => {
    setReceiving(true);
    const validItems: ReceivedItem[] = scannedItems
      .filter(item => item.matched_medicine_id && item.quantity > 0)
      .map(item => ({
        medicine_id: item.matched_medicine_id!,
        medicine_name: item.matched_catalog_name || item.medicine_name,
        batch_number: item.batch_number,
        expiry_date: item.expiry_date,
        quantity: item.quantity,
        purchase_price: item.purchase_price,
        supplier_name: supplierInfo?.supplier_name,
      }));

    if (validItems.length === 0) {
      setError('Koi valid matched item nahi mila. Pehle catalog mein medicines add karein.');
      setReceiving(false);
      return;
    }

    const result = receiveStock(validItems);
    setReceived(result.received);
    setScannedItems([]);
    setInvoiceText('');
    setUploadedImage(null);
    setImagePreview(null);
    setSupplierInfo(null);
    setMedicines(getMedicines());
    setReceiving(false);
  };

  const handleRemoveItem = (idx: number) => {
    setScannedItems(prev => prev.filter((_, i) => i !== idx));
  };

  const loadSampleInvoice = () => {
    setInputMode('text');
    setInvoiceText(SAMPLE_INVOICE);
  };

  const matchedCount = scannedItems.filter(i => i.matched_medicine_id).length;
  const unmatchedCount = scannedItems.filter(i => !i.matched_medicine_id).length;
  const totalUnits = scannedItems.reduce((acc, i) => acc + i.quantity, 0);
  const totalValue = scannedItems.reduce((acc, i) => acc + (i.quantity * i.purchase_price), 0);

  // ============================================================
  // ISSUE D FIX: Delivery vs Order Reconciliation
  // ============================================================
  const [showReconcile, setShowReconcile] = useState(false);
  const [poList, setPoList] = useState<any[]>([]);
  const [selectedPoId, setSelectedPoId] = useState<string>('');
  const [reconciliation, setReconciliation] = useState<any[] | null>(null);

  const fetchPOs = async () => {
    try {
      const token = sessionStorage.getItem('po_session_token');
      const acctId = localStorage.getItem('po_active_account');
      const res = await fetch(`/api/pharma/purchase-orders?account_id=${acctId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = await res.json();
      if (json.success) setPoList(json.orders.filter((o: any) => o.status === 'pending-delivery' || o.status === 'ordered'));
    } catch { /* non-fatal */ }
  };

  const runReconciliation = () => {
    if (!selectedPoId) return;
    const po = poList.find(p => p.id === selectedPoId);
    if (!po) return;
    const poItems = Array.isArray(po.items) ? po.items : JSON.parse(po.items || '[]');

    // Compare delivered (scanned) vs ordered (PO)
    const results = poItems.map((ordered: any) => {
      const delivered = scannedItems.find(s =>
        s.matched_medicine_id === ordered.medicine_id ||
        s.medicine_name?.toLowerCase().includes(ordered.medicine_name?.toLowerCase()) ||
        s.matched_catalog_name?.toLowerCase().includes(ordered.medicine_name?.toLowerCase())
      );
      const orderedQty = ordered.suggested_quantity || ordered.quantity || 0;
      const deliveredQty = delivered?.quantity || 0;
      const diff = deliveredQty - orderedQty;
      return {
        medicine_name: ordered.medicine_name,
        ordered_qty: orderedQty,
        delivered_qty: deliveredQty,
        shortage: diff < 0 ? Math.abs(diff) : 0,
        excess: diff > 0 ? diff : 0,
        matched: !!delivered,
        status: diff === 0 ? 'match' : diff < 0 ? 'shortage' : 'excess',
      };
    });

    // Also check for delivered items NOT in the PO
    const unordered = scannedItems.filter(s =>
      !poItems.some((o: any) =>
        s.matched_medicine_id === o.medicine_id ||
        s.medicine_name?.toLowerCase().includes(o.medicine_name?.toLowerCase())
      )
    ).map(s => ({
      medicine_name: s.medicine_name,
      ordered_qty: 0,
      delivered_qty: s.quantity,
      shortage: 0,
      excess: s.quantity,
      matched: false,
      status: 'unordered',
    }));

    setReconciliation([...results, ...unordered]);
  };

  const confidenceColor = (c: string) => {
    if (c === 'high') return 'bg-brand/10 text-brand border-brand/20';
    if (c === 'medium') return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    return 'bg-red-500/10 text-red-400 border-red-500/20';
  };

  return (
    <div className="space-y-4 animate-fade-in">

      {/* Header */}
      <div className="bg-gradient-to-r from-brand/10 via-slate-950/70 to-slate-950/40 border border-brand/25 rounded-xl p-5 flex items-center gap-4">
        <div className="bg-brand/10 p-3 rounded-xl text-brand border border-brand/20 animate-pulse-glow">
          <Truck className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-slate-200">Stock Receiving — AI Scanner</h2>
          <p className="text-xs text-slate-400">
            Invoice ki photo upload karein ya text paste karein → AI sab khud extract karega → Ek click mein receive
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-brand bg-brand/10 px-3 py-1.5 rounded-lg border border-brand/20">
          <ScanLine className="h-3 w-3" /> NO MANUAL ENTRY
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex gap-2 p-1 bg-slate-950/60 rounded-xl border border-slate-800 w-fit">
        <button
          onClick={() => setInputMode('image')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            inputMode === 'image' ? 'bg-brand text-[#050a15] shadow-[0_0_10px_rgba(2,195,154,0.2)]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Camera className="h-4 w-4" /> Image Upload
        </button>
        <button
          onClick={() => setInputMode('text')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
            inputMode === 'text' ? 'bg-brand text-[#050a15] shadow-[0_0_10px_rgba(2,195,154,0.2)]' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Clipboard className="h-4 w-4" /> Text Paste
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Input Panel */}
        <div className="lg:col-span-5 immersive-card rounded-xl p-5 space-y-3">
          {inputMode === 'image' ? (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Camera className="h-5 w-5 text-brand" />
                  <h3 className="text-sm font-semibold text-slate-200">Upload Invoice Image</h3>
                </div>
                {imagePreview && (
                  <button
                    onClick={() => { setUploadedImage(null); setImagePreview(null); setScannedItems([]); setSupplierInfo(null); }}
                    className="text-[10px] text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Supplier ki invoice/parchi/PDF ki photo upload karein. AI image ko dekh kar sab extract karega.
              </p>

              {!imagePreview ? (
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                    dragOver ? 'border-brand bg-brand/5' : 'border-slate-700 hover:border-slate-600'
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="bg-brand/10 p-3 rounded-xl text-brand border border-brand/15">
                      <Upload className="h-8 w-8" />
                    </div>
                    <p className="text-xs text-slate-300 font-semibold">Image yahan drop karein</p>
                    <p className="text-[10px] text-slate-500">ya click karke select karein</p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleImageFile(e.target.files[0])}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative rounded-lg overflow-hidden border border-slate-800">
                    <img src={imagePreview} alt="Invoice" className="w-full max-h-64 object-contain bg-slate-950" />
                    <div className="absolute top-2 right-2 bg-brand/90 text-[#050a15] px-2 py-0.5 rounded text-[10px] font-bold">
                      ✓ Loaded
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" /> Take Photo
                </button>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleImageFile(e.target.files[0])}
                />
              </div>

              <button
                onClick={handleScanImage}
                disabled={scanning || !uploadedImage}
                className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {scanning ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> AI Reading Image...</>
                ) : (
                  <><ScanLine className="h-4 w-4" /> Scan Image with AI</>
                )}
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clipboard className="h-5 w-5 text-brand" />
                  <h3 className="text-sm font-semibold text-slate-200">Paste Invoice Text</h3>
                </div>
                <button
                  onClick={loadSampleInvoice}
                  className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 hover:text-brand hover:border-brand/30 px-2 py-1 rounded cursor-pointer"
                >
                  Load Sample
                </button>
              </div>
              <p className="text-xs text-slate-400">
                Supplier ki invoice ka text paste karein (PDF se copy, email se, ya WhatsApp se).
              </p>

              <textarea
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-3 rounded-lg text-xs font-mono focus:outline-none focus:border-brand resize-none"
                rows={14}
                placeholder={`Supplier invoice text yahan paste karein...`}
                value={invoiceText}
                onChange={e => setInvoiceText(e.target.value)}
                disabled={scanning}
              />

              <button
                onClick={handleScanText}
                disabled={scanning || !invoiceText.trim()}
                className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {scanning ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> AI Scanning...</>
                ) : (
                  <><ScanLine className="h-4 w-4" /> Scan with AI</>
                )}
              </button>
            </>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 text-[10px] text-red-400">
              {error}
            </div>
          )}

          {/* Stats after scan */}
          {scannedItems.length > 0 && (
            <div className="bg-slate-950/60 border border-slate-800/50 rounded-lg p-3 grid grid-cols-2 gap-2 text-[10px]">
              <div><span className="text-slate-400">Matched:</span> <span className="text-brand font-bold">{matchedCount}</span></div>
              <div><span className="text-slate-400">Unmatched:</span> <span className="text-amber-400 font-bold">{unmatchedCount}</span></div>
              <div><span className="text-slate-400">Total Units:</span> <span className="text-slate-200 font-bold">{totalUnits}</span></div>
              <div><span className="text-slate-400">Total Value:</span> <span className="text-brand font-bold">PKR {totalValue.toLocaleString()}</span></div>
            </div>
          )}
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-7 immersive-card rounded-xl p-5 min-h-[500px]">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Package className="h-4 w-4 text-brand" /> Scanned Items
              {scannedItems.length > 0 && <span className="text-brand">({scannedItems.length})</span>}
            </h3>
            {scannedItems.length > 0 && (
              <button
                onClick={handleReceiveStock}
                disabled={receiving || matchedCount === 0}
                className="text-[10px] glow-btn px-3 py-1.5 rounded font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                {receiving ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3 w-3" />}
                Receive {matchedCount} Items
              </button>
            )}
          </div>

          {/* Supplier info (from image) */}
          {supplierInfo && (supplierInfo.supplier_name || supplierInfo.invoice_number) && (
            <div className="bg-slate-950/60 border border-slate-800/50 rounded-lg p-3 mb-3 grid grid-cols-3 gap-2 text-[10px]">
              {supplierInfo.supplier_name && (
                <div><span className="text-slate-500 font-mono uppercase block">Supplier</span><span className="text-slate-200 font-semibold">{supplierInfo.supplier_name}</span></div>
              )}
              {supplierInfo.invoice_number && (
                <div><span className="text-slate-500 font-mono uppercase block">Invoice #</span><span className="text-slate-200 font-semibold">{supplierInfo.invoice_number}</span></div>
              )}
              {supplierInfo.invoice_date && (
                <div><span className="text-slate-500 font-mono uppercase block">Date</span><span className="text-slate-200 font-semibold">{supplierInfo.invoice_date}</span></div>
              )}
            </div>
          )}

          {received > 0 ? (
            <div className="text-center py-16">
              <CheckCircle className="h-14 w-14 mx-auto mb-3 text-brand" />
              <p className="text-base text-brand font-bold">{received} items received successfully!</p>
              <p className="text-xs text-slate-400 mt-1">Stock, Expiry, aur Prices update ho gaye</p>
              <button
                onClick={() => { setReceived(0); setScannedItems([]); }}
                className="mt-4 text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                Receive another delivery
              </button>
            </div>
          ) : scannedItems.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-xs">
              {scanning ? (
                <>
                  <Brain className="h-10 w-10 mx-auto mb-3 text-brand animate-pulse" />
                  AI is {inputMode === 'image' ? 'reading your invoice image...' : 'scanning your invoice text...'}
                  <Loader2 className="h-4 w-4 animate-spin text-brand mx-auto mt-2" />
                  <p className="text-[10px] text-slate-600 mt-2">VLM vision model image analyze kar raha hai</p>
                </>
              ) : (
                <>
                  <FileImage className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  {inputMode === 'image' ? 'Invoice image upload karke "Scan" dabayein' : 'Invoice text paste karke "Scan" dabayein'}
                  <p className="text-[10px] text-slate-600 mt-2">AI khud extract karega: medicine, qty, batch, expiry, price</p>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {scannedItems.map((item, idx) => (
                <div
                  key={idx}
                  className={`bg-slate-950/40 border rounded-lg p-3 ${
                    item.matched_medicine_id ? 'border-slate-800/50' : 'border-amber-500/30'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-xs font-semibold text-slate-200">{item.medicine_name}</p>
                        <span className={`text-[8px] px-1.5 py-0.5 rounded border font-bold ${confidenceColor(item.confidence)}`}>
                          {item.confidence}
                        </span>
                        {item.matched_medicine_id ? (
                          <span className="text-[8px] bg-brand/10 text-brand px-1.5 py-0.5 rounded">✓ Matched</span>
                        ) : (
                          <span className="text-[8px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded">⚠ No catalog match</span>
                        )}
                      </div>
                      {item.matched_catalog_name && item.matched_catalog_name !== item.medicine_name && (
                        <p className="text-[9px] text-slate-500">→ {item.matched_catalog_name}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveItem(idx)}
                      className="text-slate-500 hover:text-red-400 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[8px] text-slate-500 font-mono uppercase mb-0.5">Batch</label>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-200 px-1.5 py-1 rounded text-[10px] font-mono focus:outline-none focus:border-brand"
                        value={item.batch_number}
                        onChange={e => handleEditItem(idx, 'batch_number', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] text-slate-500 font-mono uppercase mb-0.5">Expiry</label>
                      <input
                        type="date"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-200 px-1.5 py-1 rounded text-[10px] font-mono focus:outline-none focus:border-brand"
                        value={item.expiry_date}
                        onChange={e => handleEditItem(idx, 'expiry_date', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] text-slate-500 font-mono uppercase mb-0.5">Qty</label>
                      <input
                        type="number"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-200 px-1.5 py-1 rounded text-[10px] font-mono focus:outline-none focus:border-brand"
                        value={item.quantity}
                        onChange={e => handleEditItem(idx, 'quantity', Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] text-slate-500 font-mono uppercase mb-0.5">Buy Price</label>
                      <input
                        type="number"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-200 px-1.5 py-1 rounded text-[10px] font-mono focus:outline-none focus:border-brand"
                        value={item.purchase_price}
                        onChange={e => handleEditItem(idx, 'purchase_price', Number(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Info Banner */}
      <div className="immersive-card rounded-xl p-5">
        <div className="flex items-start gap-3">
          <div className="bg-brand/10 p-2 rounded-lg text-brand border border-brand/15 flex-shrink-0">
            <Zap className="h-4 w-4" />
          </div>
          <div className="text-xs text-slate-300 space-y-1.5">
            <p className="font-semibold text-slate-200">Image Upload vs Text Paste — dono tareeke:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
              <div className="space-y-1">
                <p className="text-brand font-bold">📷 Image Upload (Recommended)</p>
                <p className="text-slate-400">• Paper invoice ki photo lein (mobile camera)</p>
                <p className="text-slate-400">• Supplier ke WhatsApp bheje image ko upload karein</p>
                <p className="text-slate-400">• PDF screenshot bhi upload karein</p>
                <p className="text-slate-400">• AI VLM (vision model) image ko dekh kar read karega</p>
              </div>
              <div className="space-y-1">
                <p className="text-brand font-bold">📋 Text Paste</p>
                <p className="text-slate-400">• PDF se text copy karke paste karein</p>
                <p className="text-slate-400">• Email se invoice text copy karein</p>
                <p className="text-slate-400">• Jab image quality clear na ho</p>
                <p className="text-slate-400">• Jab text pehle se digital form mein ho</p>
              </div>
            </div>
            <p className="text-amber-400 mt-2"><strong>Pro Tip:</strong> Image upload sabse asaan hai — mobile se photo lein, upload karein, AI khud sab read kar lega. OCR + understanding dono ek saath!</p>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* ISSUE D: Delivery vs Order Reconciliation                    */}
      {/* Compare scanned delivery items against original Purchase Order */}
      {/* ============================================================ */}
      {scannedItems.length > 0 && (
        <div className="immersive-card rounded-xl p-5 border-brand/20">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="h-5 w-5 text-amber-400" />
            <h3 className="text-sm font-bold text-slate-200">Delivery vs Order Reconciliation</h3>
            <span className="text-[10px] text-slate-500">(Compare delivery against original PO)</span>
          </div>

          {!showReconcile ? (
            <button
              onClick={() => { fetchPOs(); setShowReconcile(true); }}
              className="text-[11px] bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 px-3 py-1.5 rounded font-bold cursor-pointer"
            >
              ⚡ Compare with Purchase Order
            </button>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <select
                  value={selectedPoId}
                  onChange={e => setSelectedPoId(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand"
                >
                  <option value="">-- Select Purchase Order --</option>
                  {poList.map(po => (
                    <option key={po.id} value={po.id}>
                      PO #{po.id.substring(0, 10)} · {po.po_date} · {po.grand_total.toLocaleString()} PKR
                    </option>
                  ))}
                </select>
                <button
                  onClick={runReconciliation}
                  disabled={!selectedPoId}
                  className="glow-btn px-3 py-2 rounded text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Reconcile
                </button>
              </div>

              {poList.length === 0 && (
                <p className="text-[10px] text-slate-500">No pending Purchase Orders found. Create a PO first from the Purchase Orders page.</p>
              )}

              {reconciliation && (
                <div className="overflow-x-auto max-h-64 overflow-y-auto">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-slate-950 z-10">
                      <tr className="text-left text-[10px] text-slate-400 uppercase font-mono border-b border-slate-800">
                        <th className="p-2">Medicine</th>
                        <th className="p-2 text-right">Ordered</th>
                        <th className="p-2 text-right">Delivered</th>
                        <th className="p-2 text-right">Shortage</th>
                        <th className="p-2 text-right">Excess</th>
                        <th className="p-2 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reconciliation.map((r, i) => (
                        <tr key={i} className="border-b border-slate-800/50">
                          <td className="p-2 text-slate-200">{r.medicine_name}</td>
                          <td className="p-2 text-right font-mono text-slate-400">{r.ordered_qty}</td>
                          <td className="p-2 text-right font-mono text-slate-300">{r.delivered_qty}</td>
                          <td className="p-2 text-right font-mono text-red-400">{r.shortage > 0 ? `-${r.shortage}` : '-'}</td>
                          <td className="p-2 text-right font-mono text-amber-400">{r.excess > 0 ? `+${r.excess}` : '-'}</td>
                          <td className="p-2 text-center">
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${
                              r.status === 'match' ? 'bg-brand/10 text-brand border-brand/20' :
                              r.status === 'shortage' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                              r.status === 'excess' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                              'bg-slate-500/10 text-slate-400 border-slate-500/20'
                            }`}>
                              {r.status === 'match' ? '✓ Match' :
                               r.status === 'shortage' ? '⚠ Shortage' :
                               r.status === 'excess' ? '+ Excess' :
                               '? Unordered'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {reconciliation.filter(r => r.status === 'shortage').length > 0 && (
                    <div className="mt-3 bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                      <p className="text-xs text-red-400 font-bold">
                        ⚠ {reconciliation.filter(r => r.status === 'shortage').length} item(s) have shortage!
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Supplier ko contact karein aur shortage ki waja poochhein. Ye record audit purposes ke liye save karein.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const SAMPLE_INVOICE = `DELIVERY NOTE / INVOICE
Supplier: Getz Pharma (Pvt) Ltd
Invoice No: GP-2025-00478
Date: 15 January 2025

S.No  Medicine Name                  Batch No    Expiry      Qty         Rate (Rs)   Amount (Rs)
1     Risek 20mg Capsules            BN4521      12/2026     50 strips   175         8,750
2     Risek 40mg Capsules            BN4522      12/2026     30 strips   320         9,600
3     Symbicort Inhaler 160/4.5      BN7821      06/2027     15 packs    1,850       27,750
4     Glucophage 500mg Tablets       BN3398      08/2027     100 strips  110         11,000
5     Augmentin 625mg Tablets        BN3399      08/2027     40 strips   380         15,200
6     Brufen 400mg Tablets           BN5567      03/2026     60 strips   230         13,800
7     Panadol Extra 500mg            BN2210      01/2028     200 strips  85          17,000
8     Telfast 120mg Tablets          BN9034      10/2026     25 strips   350         8,750

Total Items: 8
Total Amount: Rs 111,850

Notes: Please check expiry dates on receipt. Store in cool dry place.`;
