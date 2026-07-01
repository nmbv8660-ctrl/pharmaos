'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Truck, Package, Calendar, DollarSign, Loader2, Sparkles,
  CheckCircle, AlertTriangle, Clipboard, ScanLine, Plus,
  X, Edit, RefreshCw, Zap, Brain, FileText
} from 'lucide-react';
import {
  getMedicines, getInventory, receiveStock, type ReceivedItem
} from '@/lib/pharma/store';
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
  // editable after scan
  editing?: boolean;
}

export function StockReceivingView() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [invoiceText, setInvoiceText] = useState('');
  const [scannedItems, setScannedItems] = useState<ScannedItem[]>([]);
  const [scanning, setScanning] = useState(false);
  const [receiving, setReceiving] = useState(false);
  const [received, setReceived] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);

  useEffect(() => {
    setMedicines(getMedicines());
  }, []);

  const handleScan = async () => {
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
      const res = await fetch('/api/pharma/delivery-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceText, catalog }),
      });
      const json = await res.json();

      if (!json.success) throw new Error(json.error || 'Scan failed');

      setScannedItems(json.items);
    } catch (err: any) {
      setError(err.message || 'Scan failed');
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
    setMedicines(getMedicines());
    setReceiving(false);
  };

  const handleRemoveItem = (idx: number) => {
    setScannedItems(prev => prev.filter((_, i) => i !== idx));
  };

  const loadSampleInvoice = () => {
    setInvoiceText(SAMPLE_INVOICE);
  };

  const matchedCount = scannedItems.filter(i => i.matched_medicine_id).length;
  const unmatchedCount = scannedItems.filter(i => !i.matched_medicine_id).length;
  const totalUnits = scannedItems.reduce((acc, i) => acc + i.quantity, 0);
  const totalValue = scannedItems.reduce((acc, i) => acc + (i.quantity * i.purchase_price), 0);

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
          <h2 className="text-lg font-bold text-slate-200">Stock Receiving — AI Delivery Scanner</h2>
          <p className="text-xs text-slate-400">
            Supplier ki invoice paste karein → AI extract karega Stock, Expiry, Price → Ek click mein receive karein
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-brand bg-brand/10 px-3 py-1.5 rounded-lg border border-brand/20">
          <ScanLine className="h-3 w-3" /> NO MANUAL ENTRY
        </div>
      </div>

      {/* Workflow Steps */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { num: 1, icon: Clipboard, title: 'Invoice Paste', desc: 'Supplier text paste karein' },
          { num: 2, icon: Brain, title: 'AI Scan', desc: 'AI extract + match karega' },
          { num: 3, icon: CheckCircle, title: 'Receive Stock', desc: 'Ek click mein update' },
        ].map(step => {
          const Icon = step.icon;
          return (
            <div key={step.num} className="immersive-card rounded-xl p-3 flex items-center gap-3">
              <div className="bg-brand/10 p-2 rounded-lg text-brand border border-brand/15 flex-shrink-0">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-200">Step {step.num}: {step.title}</p>
                <p className="text-[10px] text-slate-500">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Input Panel */}
        <div className="lg:col-span-5 immersive-card rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clipboard className="h-5 w-5 text-brand" />
              <h3 className="text-sm font-semibold text-slate-200">Supplier Invoice</h3>
            </div>
            <button
              onClick={loadSampleInvoice}
              className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 hover:text-brand hover:border-brand/30 px-2 py-1 rounded cursor-pointer"
            >
              Load Sample
            </button>
          </div>
          <p className="text-xs text-slate-400">
            Supplier jo invoice bhejta hai (PDF/email/WhatsApp/parchi) uska text yahan paste karein. AI khud medicines, quantities, batch, expiry, prices sab extract kar lega.
          </p>

          <textarea
            className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-3 rounded-lg text-xs font-mono focus:outline-none focus:border-brand resize-none"
            rows={16}
            placeholder={`Supplier invoice text yahan paste karein...\n\nExample:\nDELIVERY NOTE\nSupplier: Getz Pharma\nDate: 15 Jan 2025\n\nS.No | Medicine | Batch | Expiry | Qty | Rate | Amount\n1 | Risek 20mg | BN4521 | 12/2026 | 50 strips | 175 | 8750\n2 | Augmentin 625mg | BN3398 | 08/2027 | 30 strips | 380 | 11400\n...`}
            value={invoiceText}
            onChange={e => setInvoiceText(e.target.value)}
            disabled={scanning}
          />

          <button
            onClick={handleScan}
            disabled={scanning || !invoiceText.trim()}
            className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {scanning ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> AI Scanning Invoice...</>
            ) : (
              <><ScanLine className="h-4 w-4" /> Scan with AI</>
            )}
          </button>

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
                  AI is scanning your invoice...
                  <Loader2 className="h-4 w-4 animate-spin text-brand mx-auto mt-2" />
                </>
              ) : (
                <>
                  <Truck className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  Invoice paste karke "Scan with AI" dabayein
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
                      {item.notes && <p className="text-[9px] text-amber-400 mt-0.5">{item.notes}</p>}
                    </div>
                    <button
                      onClick={() => handleRemoveItem(idx)}
                      className="text-slate-500 hover:text-red-400 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {/* Batch */}
                    <div>
                      <label className="block text-[8px] text-slate-500 font-mono uppercase mb-0.5">Batch</label>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-200 px-1.5 py-1 rounded text-[10px] font-mono focus:outline-none focus:border-brand"
                        value={item.batch_number}
                        onChange={e => handleEditItem(idx, 'batch_number', e.target.value)}
                      />
                    </div>
                    {/* Expiry */}
                    <div>
                      <label className="block text-[8px] text-slate-500 font-mono uppercase mb-0.5">Expiry</label>
                      <input
                        type="text"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-200 px-1.5 py-1 rounded text-[10px] font-mono focus:outline-none focus:border-brand"
                        placeholder="YYYY-MM-DD"
                        value={item.expiry_date}
                        onChange={e => handleEditItem(idx, 'expiry_date', e.target.value)}
                      />
                    </div>
                    {/* Qty */}
                    <div>
                      <label className="block text-[8px] text-slate-500 font-mono uppercase mb-0.5">Qty</label>
                      <input
                        type="number"
                        className="w-full bg-slate-950 border border-slate-800 text-slate-200 px-1.5 py-1 rounded text-[10px] font-mono focus:outline-none focus:border-brand"
                        value={item.quantity}
                        onChange={e => handleEditItem(idx, 'quantity', Number(e.target.value))}
                      />
                    </div>
                    {/* Purchase Price */}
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
            <p className="font-semibold text-slate-200">Yahan manual entry BILKUL nahi karni — AI sab khud karega:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
              <p className="text-slate-400"><strong className="text-brand">AI kya extract karega:</strong></p>
              <p className="text-slate-400"><strong className="text-brand">Pharmacist kya karega:</strong></p>
              <p className="text-slate-400">• Medicine names + catalog se match</p>
              <p className="text-slate-400">• Invoice paste karein (1 minute)</p>
              <p className="text-slate-400">• Quantities (kitne packs aaye)</p>
              <p className="text-slate-400">• Results dekhein, edit karein agar zaroorat ho</p>
              <p className="text-slate-400">• Batch numbers</p>
              <p className="text-slate-400">• "Receive" button dabayein (1 second)</p>
              <p className="text-slate-400">• Expiry dates</p>
              <p className="text-slate-400">• Ho gaya! Stock update ✅</p>
              <p className="text-slate-400">• Purchase prices (actual cost)</p>
              <p className="text-slate-400"></p>
            </div>
            <p className="text-amber-400 mt-2"><strong>Fayda:</strong> 50 items wali delivery manually entry karne mein 30-40 minute lagte the. AI se sirf 2 minute! Yehi AI ka faida hai.</p>
          </div>
        </div>
      </div>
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
6   ()=> Brufen 400mg Tablets          BN5567      03/2026     60 strips   230         13,800
7     Panadol Extra 500mg            BN2210      01/2028     200 strips  85          17,000
8     Telfast 120mg Tablets          BN9034      10/2026     25 strips   350         8,750

Total Items: 8
Total Amount: Rs 111,850

Notes: Please check expiry dates on receipt. Store in cool dry place.`;
