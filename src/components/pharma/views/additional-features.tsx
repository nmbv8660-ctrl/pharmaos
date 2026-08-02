'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  RotateCcw, Download, Upload, AlertTriangle, CheckCircle, X,
  Plus, DollarSign, Clock, Phone, MapPin, Building2, ShoppingBag,
  Package, Truck, Shield, Loader2, Brain, Zap, AlertCircle,
  ChevronDown, Eye, Trash2, RefreshCw, User, Lock, TrendingUp,
  Award, AlertOctagon, Search, Users, UserCog, Sparkles,
  Edit, Wallet, Printer
} from 'lucide-react';
import {
  getMedicinesForActiveBranch as getMedicines, getSalesForActiveBranch as getSales, getReturnsForActiveBranch as getReturns, processReturn,
  getSupplierPayments, addSupplierPayment, getSupplierPurchases, addSupplierPurchase,
  getSupplierOutstanding, getSuppliers,
  getBranches, saveBranches, getActiveBranch, setActiveBranchId, getActiveBranchId,
  getOnlineOrders, createOnlineOrder, updateOnlineOrderStatus,
  getSellers, addSeller, deleteSeller, getAllSellerStats, loadDemoStaff,
  getExpiryAlerts, generateExpiryAlerts, acknowledgeAlert,
  exportAllData, importAllData, getProfile, getInventory, saveProfile,
  // Udhaar (Customer Credit)
  getCustomers, addCustomer, updateCustomer, deleteCustomer,
  getCustomerOutstanding, getTotalUdhaarOutstanding, getAllCustomerOutstandings,
  getCustomerPayments, addCustomerPayment,
  getCustomerCreditSales, getCustomerPaymentsById,
  // Auto Reorder Drafts
  getAutoReorderDrafts, approveReorderDraft, dismissReorderDraft,
  // MULTI-BRANCH: Stock Transfers
  getStockTransfers, createStockTransfer, approveStockTransfer, rejectStockTransfer, completeStockTransfer,
  getBranchStockForMedicine, getActiveBranchLabel, getInventoryForActiveBranch, getCurrentAccount
} from '@/lib/pharma/store';
import { authFetch } from '@/lib/pharma/api-client';
import type { Medicine, Sale, Return, Supplier, SupplierPayment, SupplierPurchase, Branch, OnlineOrder, ExpiryAlert, Seller, SellerStats, Customer, CustomerPayment, StockTransfer } from '@/lib/pharma/types';

// ============================================================
// 1. SALES RETURNS / REFUNDS VIEW
// ============================================================
export function ReturnsView() {
  const [returns, setReturns] = useState<Return[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    medicine_id: '', medicine_name: '', quantity: 1, amount: 0,
    reason: 'wrong_medicine', original_invoice_number: '', refund_amount: 0,
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReturns(getReturns());
     
    setMedicines(getMedicines());
     
    setSales(getSales());
  }, []);

  const handleSave = () => {
    const med = medicines.find(m => m.id === formData.medicine_id);
    if (!med) { alert('Medicine select karein'); return; }
    const ret = processReturn({
      ...formData,
      medicine_name: med.name,
      amount: formData.refund_amount || (med.sale_price * formData.quantity),
      status: 'approved',
      restocked: true,
    });
    setReturns([ret, ...returns]);
    setMedicines(getMedicines()); // refresh stock
    setShowForm(false);
    setFormData({ medicine_id: '', medicine_name: '', quantity: 1, amount: 0, reason: 'wrong_medicine', original_invoice_number: '', refund_amount: 0 });
  };

  const totalRefunds = returns.filter(r => r.status === 'approved').reduce((a, r) => a + (r.refund_amount || r.amount), 0);
  const profile = getProfile();

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Sales Returns & Refunds</h2>
          <p className="text-xs text-slate-400">Customer wapas medicine laya to return process karein — stock auto-restock hoga</p>
        </div>
        <button onClick={() => setShowForm(true)} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <Plus className="h-4 w-4" /> New Return
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Returns</span>
          <span className="text-lg font-bold text-slate-100 font-mono">{returns.length}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Refund Amount</span>
          <span className="text-lg font-bold text-red-400 font-mono">{profile.currency} {totalRefunds.toLocaleString()}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Items Restocked</span>
          <span className="text-lg font-bold text-brand font-mono">{returns.filter(r => r.restocked).reduce((a, r) => a + r.quantity, 0)}</span>
        </div>
      </div>

      <div className="immersive-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead><tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
              <th className="text-left p-3">Date</th><th className="text-left p-3">Medicine</th>
              <th className="text-center p-3">Qty</th><th className="text-right p-3">Refund</th>
              <th className="text-left p-3 hidden md:table-cell">Reason</th><th className="text-left p-3 hidden lg:table-cell">Invoice</th>
              <th className="text-center p-3">Status</th>
            </tr></thead>
            <tbody>
              {returns.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-500"><RotateCcw className="h-8 w-8 mx-auto mb-2 opacity-50" />No returns yet</td></tr>
              ) : returns.map(r => (
                <tr key={r.id} className="border-b border-slate-800/30 hover:bg-slate-900/30">
                  <td className="p-3 text-slate-400">{new Date(r.return_date).toLocaleDateString()}</td>
                  <td className="p-3 text-slate-200 font-semibold">{r.medicine_name}</td>
                  <td className="p-3 text-center text-slate-300">{r.quantity}</td>
                  <td className="p-3 text-right font-mono text-red-400">{profile.currency} {(r.refund_amount || r.amount).toLocaleString()}</td>
                  <td className="p-3 hidden md:table-cell text-slate-400 capitalize">{r.reason.replace(/_/g, ' ')}</td>
                  <td className="p-3 hidden lg:table-cell text-slate-400 font-mono">{r.original_invoice_number || '-'}</td>
                  <td className="p-3 text-center">
                    <span className={`text-[9px] px-2 py-0.5 rounded font-bold ${r.status === 'approved' ? 'bg-brand/10 text-brand' : 'bg-amber-500/10 text-amber-400'}`}>{r.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">Process Return</h3>
              <button onClick={() => setShowForm(false)} className="text-slate-500 hover:text-slate-300 cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Medicine</label>
                <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.medicine_id} onChange={e => setFormData({...formData, medicine_id: e.target.value})}>
                  <option value="">Select medicine...</option>
                  {medicines.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Quantity</label>
                  <input type="number" min="1" className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.quantity} onChange={e => setFormData({...formData, quantity: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Refund Amount</label>
                  <input type="number" className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.refund_amount} onChange={e => setFormData({...formData, refund_amount: Number(e.target.value)})} />
                </div>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Reason</label>
                <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})}>
                  <option value="wrong_medicine">Wrong Medicine</option>
                  <option value="expired">Expired</option>
                  <option value="customer_changed_mind">Customer Changed Mind</option>
                  <option value="doctor_changed_prescription">Doctor Changed Prescription</option>
                  <option value="damaged">Damaged</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Original Invoice # (optional)</label>
                <input type="text" className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.original_invoice_number} onChange={e => setFormData({...formData, original_invoice_number: e.target.value})} placeholder="INV-123456" />
              </div>
              <div className="bg-brand/10 border border-brand/20 rounded-lg p-2 text-[10px] text-brand">
                ✓ Medicine stock automatically restock ho jayega
              </div>
            </div>
            <button onClick={handleSave} className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold cursor-pointer">Process Return & Restock</button>
          </div>
        </div>
      , document.body)}
    </div>
  );
}

// ============================================================
// 2. SUPPLIER PAYMENTS TRACKING VIEW
// ============================================================
export function SupplierPaymentsView() {
  const [payments, setPayments] = useState<SupplierPayment[]>([]);
  const [purchases, setPurchases] = useState<SupplierPurchase[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [showPurchaseForm, setShowPurchaseForm] = useState(false);
  const [payForm, setPayForm] = useState({ supplier_id: '', amount: 0, payment_method: 'cash' as const, reference_number: '', notes: '' });
  const [purForm, setPurForm] = useState({ supplier_id: '', invoice_number: '', total_amount: 0, due_date: '' });
  const [dbPurchaseOrders, setDbPurchaseOrders] = useState<any[]>([]);
  const profile = getProfile();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPayments(getSupplierPayments());

    setPurchases(getSupplierPurchases());

    setSuppliers(getSuppliers());

    // Fetch PO history from DATABASE (cross-device sync)
    // BUG 2 FIX: Changed from plain `fetch` to `authFetch` — the /api/pharma/*
    // middleware rejects requests without a valid Bearer session token with
    // 401 "Missing Authorization header". The previous plain fetch was silently
    // failing (catch block swallowed the error), so dbPurchaseOrders was always
    // empty — making approved POs invisible on the Supplier Payments page.
    const acctId = typeof window !== 'undefined' ? window.localStorage.getItem('po_active_account') : null;
    if (acctId) {
      (async () => {
        try {
          const res = await authFetch(`/api/pharma/purchase-orders?account_id=${acctId}`);
          const json = await res.json();
          if (json.success && json.orders) {
            setDbPurchaseOrders(json.orders);
          }
        } catch { /* non-fatal */ }
      })();
    }
  }, []);

  const handleAddPayment = () => {
    if (!payForm.supplier_id || payForm.amount <= 0) { alert('Supplier aur amount required'); return; }
    const supplier = suppliers.find(s => s.id === payForm.supplier_id);
    const payment = addSupplierPayment({
      ...payForm,
      supplier_name: supplier?.name || '',
      payment_date: new Date().toISOString().split('T')[0],
    });
    setPayments([payment, ...payments]);
    setPurchases(getSupplierPurchases());
    setShowPaymentForm(false);
    setPayForm({ supplier_id: '', amount: 0, payment_method: 'cash', reference_number: '', notes: '' });
  };

  const handleAddPurchase = () => {
    if (!purForm.supplier_id || !purForm.invoice_number || purForm.total_amount <= 0) { alert('Sab fields required'); return; }
    const supplier = suppliers.find(s => s.id === purForm.supplier_id);
    const purchase = addSupplierPurchase({
      ...purForm,
      supplier_name: supplier?.name || '',
      purchase_date: new Date().toISOString().split('T')[0],
      paid_amount: 0,
      status: 'unpaid',
    });
    setPurchases([purchase, ...purchases]);
    setShowPurchaseForm(false);
    setPurForm({ supplier_id: '', invoice_number: '', total_amount: 0, due_date: '' });
  };

  const totalOutstanding = suppliers.reduce((acc, s) => acc + getSupplierOutstanding(s.id), 0);
  const totalPaid = payments.reduce((a, p) => a + p.amount, 0);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Supplier Payments & Credit Management</h2>
          <p className="text-xs text-slate-400">Distributor ko kitna dena baqi hai — outstanding balances track karein</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowPurchaseForm(true)} className="bg-slate-900 border border-slate-800 text-slate-200 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Plus className="h-4 w-4" /> Add Purchase
          </button>
          <button onClick={() => setShowPaymentForm(true)} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <DollarSign className="h-4 w-4" /> Record Payment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Outstanding</span>
          <span className="text-lg font-bold text-red-400 font-mono">{profile.currency} {totalOutstanding.toLocaleString()}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Paid</span>
          <span className="text-lg font-bold text-brand font-mono">{profile.currency} {totalPaid.toLocaleString()}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Active Purchases</span>
          <span className="text-lg font-bold text-slate-100 font-mono">{purchases.filter(p => p.status !== 'paid').length}</span>
        </div>
      </div>

      {/* Supplier Outstanding Summary */}
      <div className="immersive-card rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-3">Supplier-wise Outstanding</h3>
        <div className="space-y-2">
          {suppliers.map(s => {
            const outstanding = getSupplierOutstanding(s.id);
            const supplierPurchases = purchases.filter(p => p.supplier_id === s.id);
            const supplierPaid = supplierPurchases.reduce((a, p) => a + p.paid_amount, 0);
            return (
              <div key={s.id} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 flex justify-between items-center">
                <div>
                  <p className="text-xs font-semibold text-slate-200">{s.name}</p>
                  <p className="text-[10px] text-slate-500">{supplierPurchases.length} purchases • Paid: {profile.currency} {supplierPaid.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold font-mono ${outstanding > 0 ? 'text-red-400' : 'text-brand'}`}>{profile.currency} {outstanding.toLocaleString()}</p>
                  <p className="text-[9px] text-slate-500">{outstanding > 0 ? 'OUTSTANDING' : '✓ CLEAR'}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Payments */}
      <div className="immersive-card rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-3">Recent Payments</h3>
        {payments.length === 0 ? (
          <p className="text-center py-8 text-slate-500 text-xs">No payments recorded yet</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {payments.slice(0, 20).map(p => (
              <div key={p.id} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 flex justify-between items-center">
                <div>
                  <p className="text-xs font-semibold text-slate-200">{p.supplier_name}</p>
                  <p className="text-[10px] text-slate-500">{p.payment_date} • {p.payment_method} {p.reference_number && `• ${p.reference_number}`}</p>
                </div>
                <span className="text-sm font-bold font-mono text-brand">{profile.currency} {p.amount.toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {showPaymentForm && (
        <Modal title="Record Payment" onClose={() => setShowPaymentForm(false)}>
          <div className="space-y-3">
            <Field label="Supplier">
              <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={payForm.supplier_id} onChange={e => setPayForm({...payForm, supplier_id: e.target.value})}>
                <option value="">Select supplier...</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <Field label={`Amount (${profile.currency})`}>
              <input type="number" className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={payForm.amount} onChange={e => setPayForm({...payForm, amount: Number(e.target.value)})} />
            </Field>
            <Field label="Payment Method">
              <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={payForm.payment_method} onChange={e => setPayForm({...payForm, payment_method: e.target.value as any})}>
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cheque">Cheque</option>
                <option value="easypaisa">EasyPaisa</option>
              </select>
            </Field>
            <Field label="Reference # (optional)">
              <input type="text" className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={payForm.reference_number} onChange={e => setPayForm({...payForm, reference_number: e.target.value})} />
            </Field>
            <button onClick={handleAddPayment} className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold cursor-pointer">Record Payment</button>
          </div>
        </Modal>
      )}

      {showPurchaseForm && (
        <Modal title="Add Supplier Purchase (Credit)" onClose={() => setShowPurchaseForm(false)}>
          <div className="space-y-3">
            <Field label="Supplier">
              <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={purForm.supplier_id} onChange={e => setPurForm({...purForm, supplier_id: e.target.value})}>
                <option value="">Select supplier...</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
            <Field label="Supplier Invoice #">
              <input type="text" className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={purForm.invoice_number} onChange={e => setPurForm({...purForm, invoice_number: e.target.value})} />
            </Field>
            <Field label={`Total Amount (${profile.currency})`}>
              <input type="number" className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={purForm.total_amount} onChange={e => setPurForm({...purForm, total_amount: Number(e.target.value)})} />
            </Field>
            <Field label="Due Date (optional)">
              <input type="date" className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={purForm.due_date} onChange={e => setPurForm({...purForm, due_date: e.target.value})} />
            </Field>
            <button onClick={handleAddPurchase} className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold cursor-pointer">Add Purchase</button>
          </div>
        </Modal>
      )}

      {/* ============================================================ */}
      {/* PURCHASE ORDER HISTORY (DB-backed, cross-device)              */}
      {/* Clickable to expand all items + Print button per PO           */}
      {/* ============================================================ */}
      {dbPurchaseOrders.length > 0 && (
        <div className="immersive-card rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
            <Package className="h-4 w-4 text-brand" />
            Purchase Order History (DB-backed)
          </h3>
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {dbPurchaseOrders.map(po => (
              <POCard key={po.id} po={po} currency={profile.currency} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// 3. EXPIRY ALERTS VIEW
// ============================================================
export function ExpiryAlertsView() {
  const [alerts, setAlerts] = useState<ExpiryAlert[]>([]);
  const [scanning, setScanning] = useState(false);
  const [activeWindow, setActiveWindow] = useState<'30' | '60' | '90' | '150'>('30');
  const profile = getProfile();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAlerts(generateExpiryAlerts());
  }, []);

  const handleScan = () => {
    setScanning(true);
    setTimeout(() => {
      setAlerts(generateExpiryAlerts());
      setScanning(false);
    }, 500);
  };

  const handleAcknowledge = (id: string) => {
    acknowledgeAlert(id);
    setAlerts(getExpiryAlerts());
  };

  // FEATURE 0: 4 time-windows — cumulative (30d shows ≤30, 60d shows ≤60, etc.)
  // Each alert is classified into the SMALLEST window it falls into.
  const unacknowledged = alerts.filter(a => !a.acknowledged);

  const computeDaysLeft = (expiryDate: string): number => {
    const diff = new Date(expiryDate).getTime() - Date.now();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const window30 = unacknowledged.filter(a => {
    const days = computeDaysLeft(a.expiry_date);
    return days <= 30;
  });
  const window60 = unacknowledged.filter(a => {
    const days = computeDaysLeft(a.expiry_date);
    return days > 30 && days <= 60;
  });
  const window90 = unacknowledged.filter(a => {
    const days = computeDaysLeft(a.expiry_date);
    return days > 60 && days <= 90;
  });
  const window150 = unacknowledged.filter(a => {
    const days = computeDaysLeft(a.expiry_date);
    return days > 90 && days <= 150;
  });

  // Cumulative counts (30d tab shows ≤30, 60d tab shows 31-60, etc. — non-cumulative)
  const windowData: Record<string, { items: typeof unacknowledged; color: string; bg: string; border: string; label: string }> = {
    '30': { items: window30, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', label: '30 Days (Critical)' },
    '60': { items: window60, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20', label: '60 Days (Warning)' },
    '90': { items: window90, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', label: '90 Days (Notice)' },
    '150': { items: window150, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', label: '150 Days (Early Warning)' },
  };

  const totalValueAtRisk = unacknowledged.reduce((a, al) => a + al.value_at_risk, 0);
  const currentItems = windowData[activeWindow].items;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Expiry Alerts Automation</h2>
          <p className="text-xs text-slate-400">4 time-windows: 30d (Critical) → 60d (Warning) → 90d (Notice) → 150d (Early Warning)</p>
        </div>
        <button onClick={handleScan} disabled={scanning} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
          {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Re-scan Inventory
        </button>
      </div>

      {/* 4 summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <button onClick={() => setActiveWindow('30')} className={`immersive-card p-4 rounded-xl border ${activeWindow === '30' ? 'border-red-500/40 ring-1 ring-red-500/20' : 'border-red-500/20'} cursor-pointer transition-all hover:bg-red-500/5`}>
          <span className="text-[10px] text-slate-400 uppercase font-mono block">🔴 30 Days</span>
          <span className="text-lg font-bold text-red-400 font-mono">{window30.length}</span>
        </button>
        <button onClick={() => setActiveWindow('60')} className={`immersive-card p-4 rounded-xl border ${activeWindow === '60' ? 'border-orange-500/40 ring-1 ring-orange-500/20' : 'border-orange-500/20'} cursor-pointer transition-all hover:bg-orange-500/5`}>
          <span className="text-[10px] text-slate-400 uppercase font-mono block">🟠 60 Days</span>
          <span className="text-lg font-bold text-orange-400 font-mono">{window60.length}</span>
        </button>
        <button onClick={() => setActiveWindow('90')} className={`immersive-card p-4 rounded-xl border ${activeWindow === '90' ? 'border-yellow-500/40 ring-1 ring-yellow-500/20' : 'border-yellow-500/20'} cursor-pointer transition-all hover:bg-yellow-500/5`}>
          <span className="text-[10px] text-slate-400 uppercase font-mono block">🟡 90 Days</span>
          <span className="text-lg font-bold text-yellow-400 font-mono">{window90.length}</span>
        </button>
        <button onClick={() => setActiveWindow('150')} className={`immersive-card p-4 rounded-xl border ${activeWindow === '150' ? 'border-blue-500/40 ring-1 ring-blue-500/20' : 'border-blue-500/20'} cursor-pointer transition-all hover:bg-blue-500/5`}>
          <span className="text-[10px] text-slate-400 uppercase font-mono block">🔵 150 Days</span>
          <span className="text-lg font-bold text-blue-400 font-mono">{window150.length}</span>
        </button>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Value at Risk</span>
          <span className="text-lg font-bold text-red-400 font-mono">{profile.currency} {totalValueAtRisk.toLocaleString()}</span>
        </div>
      </div>

      {/* Active window label */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400">Showing:</span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded ${windowData[activeWindow].bg} ${windowData[activeWindow].color} border ${windowData[activeWindow].border}`}>
          {windowData[activeWindow].label}
        </span>
        <span className="text-[10px] text-slate-500">({currentItems.length} items)</span>
      </div>

      {currentItems.length === 0 ? (
        <div className="immersive-card rounded-xl p-12 text-center">
          <CheckCircle className="h-12 w-12 mx-auto mb-3 text-brand" />
          <p className="text-sm text-brand font-bold">No items in this window. All clear!</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {currentItems.map(alert => {
            const daysLeft = computeDaysLeft(alert.expiry_date);
            const cfg = windowData[activeWindow];
            return (
              <div key={alert.id} className={`immersive-card rounded-xl p-4 border ${cfg.border}`}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-slate-200">{alert.medicine_name}</p>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold ${cfg.bg} ${cfg.color} ${cfg.border} border`}>{cfg.label}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-[10px] text-slate-400">
                      <span>Batch: <span className="text-slate-300 font-mono">{alert.batch_number}</span></span>
                      <span>Expiry: <span className="text-slate-300 font-mono">{alert.expiry_date}</span></span>
                      <span>Qty: <span className="text-slate-300 font-mono">{alert.quantity}</span></span>
                      <span>Value: <span className="text-red-400 font-mono">{profile.currency} {alert.value_at_risk.toLocaleString()}</span></span>
                    </div>
                    <p className={`text-xs mt-1.5 font-bold ${cfg.color}`}>
                      {daysLeft <= 0 ? '⚠️ ALREADY EXPIRED!' : `⏰ ${daysLeft} days remaining`}
                    </p>
                  </div>
                  <button onClick={() => handleAcknowledge(alert.id)} className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded text-[10px] font-semibold cursor-pointer ml-2">
                    Acknowledge
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================
// 4. MULTI-BRANCH VIEW (with Stock Transfers)
// ============================================================
export function BranchesView() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [activeBranch, setActiveBranch] = useState<Branch | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'branches' | 'transfers'>('branches');
  const [formData, setFormData] = useState({ name: '', address: '', city: '', phone: '', manager_name: '' });

  // Stock transfer state
  const [transfers, setTransfers] = useState<StockTransfer[]>([]);
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [transferForm, setTransferForm] = useState({
    from_branch_id: '', to_branch_id: '', medicine_id: '', quantity: 1, notes: '',
  });
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [transferError, setTransferError] = useState('');
  const [actionResult, setActionResult] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const refreshAll = () => {
    const brs = getBranches();
    setBranches(brs);
    setActiveBranch(getActiveBranch());
    setTransfers(getStockTransfers());
    setMedicines(getMedicines().filter(m => m.total_stock > 0));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshAll();
  }, []);

  const handleSwitch = (id: string) => {
    setActiveBranchId(id);
    setActiveBranch(getBranches().find(b => b.id === id) || null);
    setActionResult({ type: 'success', msg: `Switched to: ${getBranches().find(b => b.id === id)?.name}` });
    setTimeout(() => setActionResult(null), 2500);
  };

  const handleAdd = () => {
    if (!formData.name) { alert('Branch name required'); return; }
    const newBranch: Branch = {
      id: `br-${Date.now().toString(36)}`,
      ...formData,
      is_active: true,
      is_main: false,
    };
    const updated = [...branches, newBranch];
    saveBranches(updated);
    refreshAll();
    setShowForm(false);
    setFormData({ name: '', address: '', city: '', phone: '', manager_name: '' });
  };

  const handleDelete = (id: string) => {
    const branch = branches.find(b => b.id === id);
    if (branch?.is_main) { alert('Main branch delete nahi ho sakti'); return; }
    if (!confirm('Delete this branch? Related stock aur sellers reassign honge.')) return;
    const updated = branches.filter(b => b.id !== id);
    saveBranches(updated);
    refreshAll();
  };

  // ---- Stock Transfer handlers ----
  const handleCreateTransfer = () => {
    setTransferError('');
    if (!transferForm.from_branch_id || !transferForm.to_branch_id) {
      setTransferError('Source aur destination branch dono select karein'); return;
    }
    if (transferForm.from_branch_id === transferForm.to_branch_id) {
      setTransferError('Source aur destination branch same nahi ho sakte'); return;
    }
    if (!transferForm.medicine_id) {
      setTransferError('Medicine select karein'); return;
    }
    if (transferForm.quantity < 1) {
      setTransferError('Quantity kam az kam 1 honi chahiye'); return;
    }
    // Check source branch has enough stock
    const sourceStock = getBranchStockForMedicineId(transferForm.from_branch_id, transferForm.medicine_id);
    if (transferForm.quantity > sourceStock) {
      setTransferError(`Source branch mein sirf ${sourceStock} packs hain. ${transferForm.quantity} required.`); return;
    }
    const fromBranch = branches.find(b => b.id === transferForm.from_branch_id)!;
    const toBranch = branches.find(b => b.id === transferForm.to_branch_id)!;
    const med = medicines.find(m => m.id === transferForm.medicine_id)!;
    const account = getCurrentAccount();
    createStockTransfer({
      from_branch_id: transferForm.from_branch_id,
      from_branch_name: fromBranch.name,
      to_branch_id: transferForm.to_branch_id,
      to_branch_name: toBranch.name,
      medicine_id: transferForm.medicine_id,
      medicine_name: med.name,
      quantity: transferForm.quantity,
      requested_by: account?.owner_name || 'Owner',
      notes: transferForm.notes || undefined,
    }, { id: account?.id || 'owner', name: account?.owner_name || 'Owner', role: 'owner' });
    setShowTransferForm(false);
    setTransferForm({ from_branch_id: '', to_branch_id: '', medicine_id: '', quantity: 1, notes: '' });
    refreshAll();
    setActionResult({ type: 'success', msg: 'Stock transfer request created — approval pending' });
    setTimeout(() => setActionResult(null), 3000);
  };

  // Helper: get stock for a medicine at a SPECIFIC branch (not active branch)
  const getBranchStockForMedicineId = (branchId: string, medicineId: string): number => {
    const allInv = getInventory();
    return allInv
      .filter(inv => inv.medicine_id === medicineId && (inv.branch_id || null) === (branchId || null))
      .reduce((sum, inv) => sum + inv.quantity, 0);
  };

  const handleApprove = (id: string) => {
    const account = getCurrentAccount();
    const result = approveStockTransfer(id, { id: account?.id || 'owner', name: account?.owner_name || 'Owner', role: 'owner' });
    if (result.success) {
      refreshAll();
      setActionResult({ type: 'success', msg: 'Transfer approved — ab "Complete" karein stock move karne ke liye' });
    } else {
      setActionResult({ type: 'error', msg: result.error || 'Approve failed' });
    }
    setTimeout(() => setActionResult(null), 3000);
  };

  const handleReject = (id: string) => {
    const reason = prompt('Reject reason (optional):') || undefined;
    const account = getCurrentAccount();
    const result = rejectStockTransfer(id, { id: account?.id || 'owner', name: account?.owner_name || 'Owner', role: 'owner' }, reason);
    if (result.success) {
      refreshAll();
      setActionResult({ type: 'success', msg: 'Transfer rejected' });
    } else {
      setActionResult({ type: 'error', msg: result.error || 'Reject failed' });
    }
    setTimeout(() => setActionResult(null), 3000);
  };

  const handleComplete = (id: string) => {
    const account = getCurrentAccount();
    const result = completeStockTransfer(id, { id: account?.id || 'owner', name: account?.owner_name || 'Owner', role: 'owner' });
    if (result.success) {
      refreshAll();
      setActionResult({ type: 'success', msg: 'Stock moved successfully! Destination branch inventory updated.' });
    } else {
      setActionResult({ type: 'error', msg: result.error || 'Complete failed' });
    }
    setTimeout(() => setActionResult(null), 4000);
  };

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      approved: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
      rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
      completed: 'bg-brand/10 text-brand border-brand/20',
    };
    return colors[status] || colors.pending;
  };

  const pendingTransfers = transfers.filter(t => t.status === 'pending');
  const approvedTransfers = transfers.filter(t => t.status === 'approved');
  const completedTransfers = transfers.filter(t => t.status === 'completed');

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2">
            Multi-Branch Management
            <span className="inline-flex items-center gap-1 bg-brand/10 text-brand border border-brand/20 px-2 py-0.5 rounded-md text-[10px] font-bold">
              <Building2 className="h-3 w-3" /> {getActiveBranchLabel()}
            </span>
          </h2>
          <p className="text-xs text-slate-400">Branch-level data isolation, stock transfers, aur consolidated reports</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'transfers' && (
            <button onClick={() => setShowTransferForm(true)} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
              <Plus className="h-4 w-4" /> New Transfer
            </button>
          )}
          <button onClick={() => setShowForm(true)} className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors">
            <Plus className="h-4 w-4" /> Add Branch
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-1 bg-slate-950/50 border border-slate-800 rounded-lg p-1 w-fit">
        <button
          onClick={() => setActiveTab('branches')}
          className={`px-4 py-1.5 rounded text-[11px] font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${activeTab === 'branches' ? 'bg-brand text-[#050a15]' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Building2 className="h-3.5 w-3.5" /> Branches ({branches.length})
        </button>
        <button
          onClick={() => setActiveTab('transfers')}
          className={`px-4 py-1.5 rounded text-[11px] font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${activeTab === 'transfers' ? 'bg-brand text-[#050a15]' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Truck className="h-3.5 w-3.5" /> Stock Transfers
          {pendingTransfers.length > 0 && <span className="bg-amber-500 text-[#050a15] px-1 rounded text-[9px]">{pendingTransfers.length}</span>}
        </button>
      </div>

      {/* Action Result Toast */}
      {actionResult && (
        <div className={`rounded-lg p-3 text-xs font-bold flex items-center gap-2 ${actionResult.type === 'success' ? 'bg-brand/10 text-brand border border-brand/30' : 'bg-red-500/10 text-red-400 border border-red-500/30'}`}>
          {actionResult.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {actionResult.msg}
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB: BRANCHES                                                */}
      {/* ============================================================ */}
      {activeTab === 'branches' && (
        <>
          {/* BRANCH SELECTOR DROPDOWN — select any branch to switch active context */}
          <div className="immersive-card rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-brand/10 p-2.5 rounded-lg text-brand border border-brand/15">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-mono uppercase">Active Branch (Select to Switch)</p>
                <p className="text-sm font-bold text-slate-200">{activeBranch ? `${activeBranch.name}${activeBranch.city ? ' — ' + activeBranch.city : ''}` : 'All Branches (Consolidated)'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={getActiveBranchId() || 'all'}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'all') {
                    setActiveBranchId('all');
                    setActiveBranch(null);
                  } else {
                    handleSwitch(val);
                  }
                }}
                className="flex-1 sm:flex-none bg-slate-950 border border-slate-700 text-slate-100 px-3 py-2 rounded-lg text-xs font-bold focus:outline-none focus:border-brand cursor-pointer"
              >
                <option value="all">🌐 All Branches (Consolidated View)</option>
                {branches.map(br => (
                  <option key={br.id} value={br.id}>
                    {br.name}{br.is_main ? ' (Main)' : ''}{br.city ? ' — ' + br.city : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {branches.map(br => {
              const brStock = getInventory().filter(inv => (inv.branch_id || null) === (br.id || null));
              const brStockValue = brStock.reduce((s, i) => s + i.quantity * (i.purchase_price || 0), 0);
              return (
                <div key={br.id} className={`immersive-card rounded-xl p-4 space-y-2 ${activeBranch?.id === br.id ? 'border-brand/40 shadow-[0_0_15px_rgba(2,195,154,0.1)]' : ''}`}>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div className="bg-brand/10 p-2 rounded-lg text-brand border border-brand/15"><Building2 className="h-4 w-4" /></div>
                      <div>
                        <p className="text-sm font-semibold text-slate-200">{br.name}</p>
                        {br.is_main && <span className="text-[8px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1 py-0.5 rounded font-bold">MAIN</span>}
                      </div>
                    </div>
                    {activeBranch?.id === br.id && <span className="text-[8px] bg-brand text-[#050a15] px-1.5 py-0.5 rounded font-bold">ACTIVE</span>}
                  </div>
                  <div className="space-y-1 text-[11px] text-slate-400 pt-2 border-t border-slate-800/50">
                    {br.address && <p className="flex items-center gap-1.5"><MapPin className="h-3 w-3" /> {br.address}, {br.city}</p>}
                    {br.phone && <p className="flex items-center gap-1.5"><Phone className="h-3 w-3" /> {br.phone}</p>}
                    {br.manager_name && <p className="flex items-center gap-1.5"><Shield className="h-3 w-3" /> {br.manager_name}</p>}
                    <p className="flex items-center gap-1.5"><Package className="h-3 w-3" /> {brStock.length} batches • Rs {brStockValue.toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2 pt-2">
                    {activeBranch?.id !== br.id && (
                      <button onClick={() => handleSwitch(br.id)} className="flex-1 glow-btn py-1.5 rounded text-[10px] font-bold cursor-pointer">Switch to this</button>
                    )}
                    {!br.is_main && (
                      <button onClick={() => handleDelete(br.id)} className="px-2 py-1.5 bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 rounded cursor-pointer"><Trash2 className="h-3 w-3" /></button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ============================================================ */}
      {/* TAB: STOCK TRANSFERS                                         */}
      {/* ============================================================ */}
      {activeTab === 'transfers' && (
        <div className="space-y-4">
          {branches.length < 2 ? (
            <div className="immersive-card rounded-xl p-12 text-center text-slate-500 text-xs">
              <Truck className="h-10 w-10 mx-auto mb-2 opacity-50" />
              Stock transfers ke liye kam az kam 2 branches chahiye.
              <br />Pehle "Add Branch" se ek aur branch add karein.
            </div>
          ) : (
            <>
              {/* Summary cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="immersive-card p-3 rounded-xl">
                  <span className="text-[9px] text-slate-400 uppercase font-mono block">Pending</span>
                  <span className="text-lg font-bold text-amber-400 font-mono">{pendingTransfers.length}</span>
                </div>
                <div className="immersive-card p-3 rounded-xl">
                  <span className="text-[9px] text-slate-400 uppercase font-mono block">Approved</span>
                  <span className="text-lg font-bold text-sky-400 font-mono">{approvedTransfers.length}</span>
                </div>
                <div className="immersive-card p-3 rounded-xl">
                  <span className="text-[9px] text-slate-400 uppercase font-mono block">Completed</span>
                  <span className="text-lg font-bold text-brand font-mono">{completedTransfers.length}</span>
                </div>
                <div className="immersive-card p-3 rounded-xl">
                  <span className="text-[9px] text-slate-400 uppercase font-mono block">Total</span>
                  <span className="text-lg font-bold text-slate-100 font-mono">{transfers.length}</span>
                </div>
              </div>

              {transfers.length === 0 ? (
                <div className="immersive-card rounded-xl p-12 text-center text-slate-500 text-xs">
                  <Truck className="h-10 w-10 mx-auto mb-2 opacity-50" />
                  No stock transfers yet. "New Transfer" button se pehla transfer create karein.
                </div>
              ) : (
                <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                  {transfers.map(t => (
                    <div key={t.id} className="immersive-card rounded-xl p-4">
                      <div className="flex justify-between items-start mb-2 flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <div className="bg-slate-800 p-2 rounded-lg text-slate-300"><Truck className="h-4 w-4" /></div>
                          <div>
                            <p className="text-sm font-bold text-slate-200">{t.medicine_name}</p>
                            <p className="text-[10px] text-slate-500 font-mono">{t.id.slice(-8)} • {new Date(t.requested_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <span className={`text-[8px] px-2 py-0.5 rounded border font-bold uppercase ${statusBadge(t.status)}`}>{t.status}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-2 flex-wrap">
                        <span className="bg-red-500/10 text-red-400 px-2 py-0.5 rounded">{t.from_branch_name}</span>
                        <span className="text-slate-500">→</span>
                        <span className="bg-brand/10 text-brand px-2 py-0.5 rounded">{t.to_branch_name}</span>
                        <span className="text-slate-300 font-bold ml-2">{t.quantity} packs</span>
                      </div>
                      {t.notes && <p className="text-[10px] text-slate-500 italic mb-2">"{t.notes}"</p>}
                      {t.approved_by && <p className="text-[9px] text-slate-600">Approved by: {t.approved_by}</p>}

                      {/* Action buttons */}
                      <div className="flex gap-2 pt-2 border-t border-slate-800/50">
                        {t.status === 'pending' && (
                          <>
                            <button onClick={() => handleApprove(t.id)} className="flex-1 bg-brand/10 hover:bg-brand/20 text-brand border border-brand/30 py-1.5 rounded text-[10px] font-bold cursor-pointer flex items-center justify-center gap-1"><CheckCircle className="h-3 w-3" /> Approve</button>
                            <button onClick={() => handleReject(t.id)} className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 py-1.5 rounded text-[10px] font-bold cursor-pointer flex items-center justify-center gap-1"><X className="h-3 w-3" /> Reject</button>
                          </>
                        )}
                        {t.status === 'approved' && (
                          <button onClick={() => handleComplete(t.id)} className="flex-1 glow-btn py-1.5 rounded text-[10px] font-bold cursor-pointer flex items-center justify-center gap-1"><Truck className="h-3 w-3" /> Complete Transfer (Move Stock)</button>
                        )}
                        {t.status === 'completed' && (
                          <span className="text-[10px] text-brand flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Stock moved to destination</span>
                        )}
                        {t.status === 'rejected' && (
                          <span className="text-[10px] text-red-400">Rejected</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Add Branch Modal */}
      {showForm && (
        <Modal title="Add New Branch" onClose={() => setShowForm(false)}>
          <div className="space-y-3">
            <Field label="Branch Name *"><input className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Branch 3 - Johar Town" /></Field>
            <Field label="Address"><input className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} /></Field>
            <Field label="City"><input className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} /></Field>
            <Field label="Phone"><input className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} /></Field>
            <Field label="Manager Name"><input className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.manager_name} onChange={e => setFormData({...formData, manager_name: e.target.value})} /></Field>
            <button onClick={handleAdd} className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold cursor-pointer">Add Branch</button>
          </div>
        </Modal>
      )}

      {/* New Transfer Modal */}
      {showTransferForm && (
        <Modal title="New Stock Transfer" onClose={() => { setShowTransferForm(false); setTransferError(''); }}>
          <div className="space-y-3">
            {transferError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-[11px] p-2 rounded flex items-center gap-1.5"><AlertCircle className="h-3.5 w-3.5" /> {transferError}</div>
            )}
            <Field label="From Branch (Source) *">
              <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={transferForm.from_branch_id} onChange={e => setTransferForm({...transferForm, from_branch_id: e.target.value, medicine_id: ''})}>
                <option value="">Select source branch</option>
                {branches.map(br => <option key={br.id} value={br.id}>{br.name}{br.is_main ? ' (Main)' : ''}</option>)}
              </select>
            </Field>
            <Field label="To Branch (Destination) *">
              <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={transferForm.to_branch_id} onChange={e => setTransferForm({...transferForm, to_branch_id: e.target.value})}>
                <option value="">Select destination branch</option>
                {branches.filter(b => b.id !== transferForm.from_branch_id).map(br => <option key={br.id} value={br.id}>{br.name}{br.is_main ? ' (Main)' : ''}</option>)}
              </select>
            </Field>
            <Field label="Medicine *">
              <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={transferForm.medicine_id} onChange={e => setTransferForm({...transferForm, medicine_id: e.target.value})}>
                <option value="">Select medicine</option>
                {transferForm.from_branch_id && medicines.map(m => {
                  const stock = getBranchStockForMedicineId(transferForm.from_branch_id, m.id);
                  if (stock <= 0) return null;
                  return <option key={m.id} value={m.id}>{m.name} (Stock: {stock} packs)</option>;
                })}
              </select>
            </Field>
            {transferForm.medicine_id && transferForm.from_branch_id && (
              <p className="text-[10px] text-slate-500">
                Available at source: <strong className="text-brand">{getBranchStockForMedicineId(transferForm.from_branch_id, transferForm.medicine_id)} packs</strong>
              </p>
            )}
            <Field label="Quantity (packs) *">
              <input type="number" min="1" className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={transferForm.quantity} onChange={e => setTransferForm({...transferForm, quantity: parseInt(e.target.value) || 1})} />
            </Field>
            <Field label="Notes (optional)"><input className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={transferForm.notes} onChange={e => setTransferForm({...transferForm, notes: e.target.value})} placeholder="e.g. Urgent restock request" /></Field>
            <button onClick={handleCreateTransfer} className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold cursor-pointer">Create Transfer Request</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ============================================================
// 5. ONLINE ORDERS VIEW
// ============================================================
export function OnlineOrdersView() {
  const [orders, setOrders] = useState<OnlineOrder[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [custForm, setCustForm] = useState({ customer_name: '', customer_phone: '', customer_address: '', payment_method: 'cash_on_delivery' as const, delivery_charges: 0, notes: '' });
  const profile = getProfile();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrders(getOnlineOrders());
     
    setMedicines(getMedicines());
  }, []);

  const addToCart = (med: Medicine) => {
    const existing = cart.find(i => i.medicine_id === med.id);
    if (existing) {
      setCart(cart.map(i => i.medicine_id === med.id ? {...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.unit_price} : i));
    } else {
      setCart([...cart, { medicine_id: med.id, medicine_name: med.name, quantity: 1, unit_price: med.sale_price, discount: 0, total: med.sale_price }]);
    }
  };

  const handleCreate = () => {
    if (!custForm.customer_name || !custForm.customer_phone || cart.length === 0) { alert('Customer info aur items required'); return; }
    const subtotal = cart.reduce((a, i) => a + i.total, 0);
    const order = createOnlineOrder({
      ...custForm,
      items: cart,
      total_amount: subtotal + (custForm.delivery_charges || 0),
    });
    setOrders([order, ...orders]);
    setShowForm(false);
    setCart([]);
    setCustForm({ customer_name: '', customer_phone: '', customer_address: '', payment_method: 'cash_on_delivery', delivery_charges: 0, notes: '' });
  };

  const handleStatusUpdate = (id: string, status: OnlineOrder['status']) => {
    updateOnlineOrderStatus(id, status);
    setOrders(getOnlineOrders());
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    confirmed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    preparing: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    out_for_delivery: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    delivered: 'bg-brand/10 text-brand border-brand/20',
    cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
  };

  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const totalRevenue = orders.filter(o => o.status === 'delivered').reduce((a, o) => a + o.total_amount, 0);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Online Orders</h2>
          <p className="text-xs text-slate-400">Customer orders receive karein, prepare karein, deliver karein — full lifecycle</p>
        </div>
        <button onClick={() => setShowForm(true)} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <Plus className="h-4 w-4" /> New Order
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="immersive-card p-4 rounded-xl"><span className="text-[10px] text-slate-400 uppercase font-mono block">Pending Orders</span><span className="text-lg font-bold text-amber-400 font-mono">{pendingCount}</span></div>
        <div className="immersive-card p-4 rounded-xl"><span className="text-[10px] text-slate-400 uppercase font-mono block">Total Orders</span><span className="text-lg font-bold text-slate-100 font-mono">{orders.length}</span></div>
        <div className="immersive-card p-4 rounded-xl"><span className="text-[10px] text-slate-400 uppercase font-mono block">Delivered Revenue</span><span className="text-lg font-bold text-brand font-mono">{profile.currency} {totalRevenue.toLocaleString()}</span></div>
      </div>

      <div className="space-y-2">
        {orders.length === 0 ? (
          <div className="immersive-card rounded-xl p-12 text-center text-slate-500 text-xs">
            <ShoppingBag className="h-10 w-10 mx-auto mb-2 opacity-50" /> No online orders yet
          </div>
        ) : orders.map(o => (
          <div key={o.id} className="immersive-card rounded-xl p-4">
            <div className="flex justify-between items-start mb-2">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-slate-200 font-mono">{o.order_number}</p>
                  <span className={`text-[8px] px-1.5 py-0.5 rounded border font-bold ${statusColors[o.status]}`}>{o.status.replace(/_/g, ' ').toUpperCase()}</span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">{o.customer_name} • {o.customer_phone}</p>
                {o.customer_address && <p className="text-[10px] text-slate-500"><MapPin className="h-3 w-3 inline" /> {o.customer_address}</p>}
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-brand font-mono">{profile.currency} {o.total_amount.toLocaleString()}</p>
                <p className="text-[9px] text-slate-500">{o.items.length} items • {o.payment_method.replace(/_/g, ' ')}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/50">
              {o.status === 'pending' && <button onClick={() => handleStatusUpdate(o.id, 'confirmed')} className="bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2 py-1 rounded text-[9px] font-bold cursor-pointer">Confirm</button>}
              {o.status === 'confirmed' && <button onClick={() => handleStatusUpdate(o.id, 'preparing')} className="bg-purple-500/10 border border-purple-500/20 text-purple-400 px-2 py-1 rounded text-[9px] font-bold cursor-pointer">Start Preparing</button>}
              {o.status === 'preparing' && <button onClick={() => handleStatusUpdate(o.id, 'out_for_delivery')} className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-2 py-1 rounded text-[9px] font-bold cursor-pointer">Out for Delivery</button>}
              {o.status === 'out_for_delivery' && <button onClick={() => handleStatusUpdate(o.id, 'delivered')} className="glow-btn px-2 py-1 rounded text-[9px] font-bold cursor-pointer">Mark Delivered</button>}
              {['pending', 'confirmed'].includes(o.status) && <button onClick={() => handleStatusUpdate(o.id, 'cancelled')} className="bg-red-500/10 border border-red-500/20 text-red-400 px-2 py-1 rounded text-[9px] font-bold cursor-pointer">Cancel</button>}
            </div>
          </div>
        ))}
      </div>

      {showForm && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-lg w-full my-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white">New Online Order</h3>
              <button onClick={() => setShowForm(false)} className="text-slate-500 hover:text-slate-300 cursor-pointer"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Customer Name *"><input className="form-inp" value={custForm.customer_name} onChange={e => setCustForm({...custForm, customer_name: e.target.value})} /></Field>
                <Field label="Phone *"><input className="form-inp" value={custForm.customer_phone} onChange={e => setCustForm({...custForm, customer_phone: e.target.value})} /></Field>
              </div>
              <Field label="Delivery Address"><input className="form-inp" value={custForm.customer_address} onChange={e => setCustForm({...custForm, customer_address: e.target.value})} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Payment Method"><select className="form-inp" value={custForm.payment_method} onChange={e => setCustForm({...custForm, payment_method: e.target.value as any})}><option value="cash_on_delivery">Cash on Delivery</option><option value="online_paid">Online Paid</option><option value="card_on_delivery">Card on Delivery</option></select></Field>
                <Field label={`Delivery Charges (${profile.currency})`}><input type="number" className="form-inp" value={custForm.delivery_charges} onChange={e => setCustForm({...custForm, delivery_charges: Number(e.target.value)})} /></Field>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Add Medicines</label>
                <select className="form-inp" onChange={e => { const med = medicines.find(m => m.id === e.target.value); if (med) addToCart(med); e.target.value = ''; }}>
                  <option value="">Select medicine to add...</option>
                  {medicines.map(m => <option key={m.id} value={m.id}>{m.name} — {profile.currency} {m.sale_price}</option>)}
                </select>
              </div>
              {cart.length > 0 && (
                <div className="space-y-1.5 bg-slate-950/40 p-2 rounded border border-slate-800/50">
                  {cart.map((item, i) => (
                    <div key={i} className="flex justify-between text-xs">
                      <span className="text-slate-300">{item.medicine_name} × {item.quantity}</span>
                      <span className="font-mono text-brand">{profile.currency} {item.total.toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-xs font-bold pt-1 border-t border-slate-800">
                    <span className="text-slate-200">Total + Delivery</span>
                    <span className="font-mono text-brand">{profile.currency} {(cart.reduce((a, i) => a + i.total, 0) + custForm.delivery_charges).toLocaleString()}</span>
                  </div>
                </div>
              )}
              <button onClick={handleCreate} className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold cursor-pointer">Create Order</button>
            </div>
            <style jsx>{`:global(.form-inp){width:100%;background:#020617;border:1px solid #1e293b;color:#f1f5f9;padding:0.5rem 0.75rem;border-radius:0.375rem;font-size:0.75rem;outline:none}:global(.form-inp:focus){border-color:#02c39a}`}</style>
          </div>
        </div>
      , document.body)}
    </div>
  );
}

// ============================================================
// 6. MEDICINE INTERACTION CHECKER VIEW
// ============================================================
export function InteractionCheckerView() {
  const [allMedicines] = useState<Medicine[]>(() => getMedicines());
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Filtered + capped results (max 30 shown for speed)
  const filteredMeds = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return allMedicines.slice(0, 30);
    // Use simple includes for speed — no fuzzy search on this page
    const results: Medicine[] = [];
    for (const m of allMedicines) {
      if (results.length >= 30) break;
      if (m.name.toLowerCase().includes(q) ||
          (m.generic_name || '').toLowerCase().includes(q) ||
          (m.manufacturer || '').toLowerCase().includes(q)) {
        results.push(m);
      }
    }
    return results;
  }, [allMedicines, debouncedQuery]);

  const handleToggle = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    setAnalysis(null);
  };

  const handleCheck = async () => {
    if (selected.length < 2) { setError(' kam se kam 2 medicines select karein'); return; }
    setError(null); setLoading(true); setAnalysis(null);
    try {
      const medsData = selected.map(id => allMedicines.find(m => m.id === id)).filter(Boolean);
      const res = await authFetch('/api/pharma/interaction-checker', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medicines: medsData }),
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
      if (!json.success) throw new Error(json.error);
      setAnalysis(json.analysis);
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  const riskConfig: Record<string, {color: string, bg: string, label: string}> = {
    safe: { color: 'text-brand', bg: 'bg-brand/10 border-brand/20', label: '✓ SAFE' },
    caution: { color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20', label: 'CAUTION' },
    moderate: { color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', label: 'MODERATE RISK' },
    high_risk: { color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20', label: 'HIGH RISK' },
    dangerous: { color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20', label: '⚠ DANGEROUS' },
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-gradient-to-r from-brand/10 via-slate-950/70 to-slate-950/40 border border-brand/25 rounded-xl p-5 flex items-center gap-4">
        <div className="bg-brand/10 p-3 rounded-xl text-brand border border-brand/20 animate-pulse-glow"><Brain className="h-6 w-6" /></div>
        <div>
          <h2 className="text-lg font-bold text-slate-200">Medicine Interaction Checker</h2>
          <p className="text-xs text-slate-400">AI check karega ke yeh medicines saath lein safe hain ya nahi — drug interactions, contraindications</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 immersive-card rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-200">Select Medicines ({selected.length})</h3>
          <p className="text-xs text-slate-400">Kam se kam 2 medicines select karein interaction check karne ke liye</p>

          {/* Search input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search medicines..."
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 pl-10 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="space-y-1.5 max-h-[400px] overflow-y-auto">
            {filteredMeds.length === 0 ? (
              <p className="text-center text-slate-500 text-xs py-4">No medicines found</p>
            ) : filteredMeds.map(m => (
              <button
                key={m.id}
                onClick={() => handleToggle(m.id)}
                className={`w-full text-left p-2.5 rounded-lg border transition-all cursor-pointer ${
                  selected.includes(m.id) ? 'bg-brand/10 border-brand/40' : 'bg-slate-950/40 border-slate-800/50 hover:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{m.name}</p>
                    <p className="text-[9px] text-slate-500">{m.generic_name} • {m.category}</p>
                  </div>
                  {selected.includes(m.id) && <CheckCircle className="h-4 w-4 text-brand" />}
                </div>
              </button>
            ))}
          </div>
          <p className="text-[9px] text-slate-500 text-center">Showing {filteredMeds.length} of {allMedicines.length} medicines</p>
          <button onClick={handleCheck} disabled={loading || selected.length < 2} className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> AI Checking...</> : <><Zap className="h-4 w-4" /> Check Interactions</>}
          </button>
          {error && <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 text-[10px] text-red-400">{error}</div>}
        </div>

        <div className="lg:col-span-7 immersive-card rounded-xl p-5 min-h-[500px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-brand mb-3" />
              <p className="text-xs text-slate-400">AI analyzing drug interactions...</p>
            </div>
          ) : !analysis ? (
            <div className="text-center py-16 text-slate-500 text-xs">
              <Shield className="h-10 w-10 mx-auto mb-3 opacity-50" />
              Select medicines aur "Check Interactions" dabayein
            </div>
          ) : (
            <div className="space-y-4">
              <div className={`rounded-xl p-4 border ${riskConfig[analysis.overall_risk]?.bg || 'bg-slate-800'}`}>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-[10px] text-slate-400 font-mono uppercase">Overall Risk</p>
                    <p className={`text-xl font-bold ${riskConfig[analysis.overall_risk]?.color}`}>{riskConfig[analysis.overall_risk]?.label}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400 font-mono uppercase">Risk Score</p>
                    <p className={`text-2xl font-bold font-mono ${riskConfig[analysis.overall_risk]?.color}`}>{analysis.risk_score}/10</p>
                  </div>
                </div>
              </div>

              {analysis.general_advice && (
                <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
                  <p className="text-[10px] text-slate-500 font-mono uppercase mb-1">General Advice</p>
                  <p className="text-xs text-slate-200">{analysis.general_advice}</p>
                </div>
              )}

              {analysis.interactions && analysis.interactions.length > 0 ? (
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  <p className="text-xs font-semibold text-slate-200">Interactions Found ({analysis.interactions.length})</p>
                  {analysis.interactions.map((int: any, i: number) => (
                    <div key={i} className={`rounded-lg p-3 border ${
                      int.severity === 'contraindicated' ? 'bg-red-500/5 border-red-500/20' :
                      int.severity === 'severe' ? 'bg-orange-500/5 border-orange-500/20' :
                      int.severity === 'moderate' ? 'bg-amber-500/5 border-amber-500/20' :
                      'bg-slate-950/40 border-slate-800/50'
                    }`}>
                      <div className="flex justify-between items-start mb-1">
                        <p className="text-xs font-semibold text-slate-200">{int.medicine_a} ↔ {int.medicine_b}</p>
                        <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold ${
                          int.severity === 'contraindicated' ? 'bg-red-500/10 text-red-400' :
                          int.severity === 'severe' ? 'bg-orange-500/10 text-orange-400' :
                          int.severity === 'moderate' ? 'bg-amber-500/10 text-amber-400' :
                          'bg-slate-700/30 text-slate-300'
                        }`}>{int.severity.toUpperCase()}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mb-1">{int.description}</p>
                      <p className="text-[10px] text-amber-400"><strong>Effect:</strong> {int.clinical_effect}</p>
                      <p className="text-[10px] text-brand"><strong>Recommendation:</strong> {int.recommendation}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-brand text-xs"><CheckCircle className="h-8 w-8 mx-auto mb-2" />No interactions found — safe to take together</div>
              )}

              {analysis.patient_warnings && analysis.patient_warnings.length > 0 && (
                <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-3">
                  <p className="text-[10px] text-amber-400 font-mono uppercase mb-1">Patient Warnings</p>
                  <ul className="space-y-1">
                    {analysis.patient_warnings.map((w: string, i: number) => <li key={i} className="text-[10px] text-slate-300">• {w}</li>)}
                  </ul>
                </div>
              )}

              {analysis.timing_recommendations && (
                <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-3">
                  <p className="text-[10px] text-blue-400 font-mono uppercase mb-1">Timing Recommendations</p>
                  <p className="text-xs text-slate-200">{analysis.timing_recommendations}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// 7. SELLER MANAGEMENT & ACCOUNTABILITY
// ============================================================
export function SellerManagementView() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [stats, setStats] = useState<SellerStats[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState<'seller' | 'manager'>('seller');
  const [formData, setFormData] = useState({
    seller_code: '', full_name: '', pin_hash: '', role: 'seller' as const,
    shift: 'morning' as const, discount_limit: 5, commission_rate: 0, sales_target: 0,
    branch_id: '' as string,
  });
  const profile = getProfile();
  const [branchList, setBranchList] = useState<Branch[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSellers(getSellers());
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStats(getAllSellerStats());
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBranchList(getBranches());
  }, []);

  const openSellerForm = () => {
    setFormMode('seller');
    setFormData({ seller_code: '', full_name: '', pin_hash: '', role: 'seller', shift: 'morning', discount_limit: 5, commission_rate: 0, sales_target: 0, branch_id: '' });
    setShowForm(true);
  };

  const openManagerForm = () => {
    setFormMode('manager');
    setFormData({ seller_code: '', full_name: '', pin_hash: '', role: 'manager', shift: 'full_day', discount_limit: 15, commission_rate: 0, sales_target: 0, branch_id: '' });
    setShowForm(true);
  };

  const handleAdd = () => {
    if (!formData.seller_code || !formData.full_name || !formData.pin_hash) {
      alert(`${formMode === 'manager' ? 'Manager' : 'Seller'} code, name aur PIN required`);
      return;
    }
    if (formData.pin_hash.length < 4) {
      alert('PIN kam se kam 4 digits ka ho');
      return;
    }
    addSeller({
      ...formData,
      branch_id: formData.branch_id || undefined,
      role: formMode === 'manager' ? 'manager' : formData.role,
      is_active: true,
    });
    setSellers(getSellers());
    setStats(getAllSellerStats());
    setShowForm(false);
    setFormData({ seller_code: '', full_name: '', pin_hash: '', role: 'seller', shift: 'morning', discount_limit: 5, commission_rate: 0, sales_target: 0, branch_id: '' });
  };

  const handleDelete = (id: string) => {
    if (!confirm('Confirm delete? Account data reh jayega lekin login nahi kar sakega.')) return;
    deleteSeller(id);
    setSellers(getSellers());
    setStats(getAllSellerStats());
  };

  const handleLoadDemo = () => {
    loadDemoStaff();
    setSellers(getSellers());
    setStats(getAllSellerStats());
  };

  const managers = sellers.filter(s => s.role === 'manager' || s.role === 'admin');
  const pureSellers = sellers.filter(s => s.role !== 'manager' && s.role !== 'admin');

  const roleBadge = (role: string) => {
    if (role === 'manager' || role === 'admin') {
      return <span className="text-[8px] px-1.5 py-0.5 rounded font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center gap-1"><UserCog className="h-2.5 w-2.5" /> MANAGER</span>;
    }
    if (role === 'senior_seller') {
      return <span className="text-[8px] px-1.5 py-0.5 rounded font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">SENIOR</span>;
    }
    return <span className="text-[8px] px-1.5 py-0.5 rounded font-bold bg-brand/10 text-brand border border-brand/15 flex items-center gap-1"><User className="h-2.5 w-2.5" /> SELLER</span>;
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Staff & Accountability</h2>
          <p className="text-xs text-slate-400">Sellers aur Managers alag se add karein. Discount limit per seller LOCKED hoti hai.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {sellers.length === 0 && (
            <button onClick={handleLoadDemo} className="px-3 py-2 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-all">
              <Sparkles className="h-3.5 w-3.5" /> Load Demo Staff
            </button>
          )}
          <button onClick={openManagerForm} className="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-sky-500/10 text-sky-400 border border-sky-500/30 hover:bg-sky-500/20 transition-all">
            <UserCog className="h-4 w-4" /> Add Manager
          </button>
          <button onClick={openSellerForm} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Plus className="h-4 w-4" /> Add Seller
          </button>
        </div>
      </div>

      {sellers.length === 0 ? (
        <div className="immersive-card rounded-xl p-12 text-center">
          <Users className="h-12 w-12 mx-auto mb-3 text-slate-500" />
          <p className="text-sm text-slate-400 font-semibold">Abhi koi staff nahi hai</p>
          <p className="text-xs text-slate-500 mt-1">Separately Sellers aur Managers add karein — har ek ka apna code + PIN hoga</p>
          <div className="flex flex-wrap gap-2 justify-center mt-4">
            <button onClick={openManagerForm} className="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-sky-500/10 text-sky-400 border border-sky-500/30 hover:bg-sky-500/20 transition-all">
              <UserCog className="h-4 w-4" /> Add First Manager
            </button>
            <button onClick={openSellerForm} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
              <Plus className="h-4 w-4" /> Add First Seller
            </button>
            <button onClick={handleLoadDemo} className="px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-all">
              <Sparkles className="h-4 w-4" /> Load Demo Staff
            </button>
          </div>
          <div className="mt-4 text-[10px] text-slate-500 font-mono bg-slate-950/50 p-2 rounded border border-slate-800 inline-block">
            Demo: Manager M001/4567 • Sellers S001/1234, S002/2345
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {/* MANAGERS SECTION */}
          {managers.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <UserCog className="h-4 w-4 text-sky-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">Managers ({managers.length})</h3>
                <span className="text-[9px] text-slate-500">Full store access • Discount up to 100%</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {managers.map(seller => {
                  const stat = stats.find(st => st.seller_id === seller.id);
                  return (
                    <div key={seller.id} className="immersive-card rounded-xl p-4 space-y-3 border-sky-500/15">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="bg-sky-500/10 p-2.5 rounded-lg text-sky-400 border border-sky-500/15">
                            <UserCog className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-200">{seller.full_name}</p>
                            <p className="text-[10px] text-slate-500 font-mono">{seller.seller_code} • {seller.shift} shift</p>
                            {branchList.length > 1 && (
                              <p className="text-[9px] text-brand font-bold mt-0.5 flex items-center gap-1"><Building2 className="h-2.5 w-2.5" />{seller.branch_id ? branchList.find(b => b.id === seller.branch_id)?.name || 'Unassigned' : 'All Branches'}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {roleBadge(seller.role)}
                          <button onClick={() => handleDelete(seller.id)} className="p-1 bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 rounded cursor-pointer">
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-400 pt-2 border-t border-slate-800/50">
                        <span className="flex items-center gap-1"><Award className="h-3 w-3" /> Discount Limit: {seller.discount_limit}% (Manager override)</span>
                        <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold ${seller.is_active ? 'bg-brand/10 text-brand' : 'bg-slate-700/20 text-slate-500'}`}>
                          {seller.is_active ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SELLERS SECTION */}
          {pureSellers.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <User className="h-4 w-4 text-brand" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand">Sellers ({pureSellers.length})</h3>
                <span className="text-[9px] text-slate-500">Billing access • Discount LOCKED per seller</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pureSellers.map(seller => {
                  const stat = stats.find(st => st.seller_id === seller.id);
                  return (
                    <div key={seller.id} className="immersive-card rounded-xl p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="bg-brand/10 p-2.5 rounded-lg text-brand border border-brand/15">
                            <User className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-200">{seller.full_name}</p>
                            <p className="text-[10px] text-slate-500 font-mono">{seller.seller_code} • {seller.shift} shift</p>
                            {branchList.length > 1 && (
                              <p className="text-[9px] text-brand font-bold mt-0.5 flex items-center gap-1"><Building2 className="h-2.5 w-2.5" />{seller.branch_id ? branchList.find(b => b.id === seller.branch_id)?.name || 'Unassigned' : 'All Branches'}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {roleBadge(seller.role)}
                          <button onClick={() => handleDelete(seller.id)} className="p-1 bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 rounded cursor-pointer">
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      {stat && (
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/50">
                          <div className="text-center">
                            <p className="text-[8px] text-slate-500 font-mono uppercase">Invoices</p>
                            <p className="text-sm font-bold text-slate-200 font-mono">{stat.total_invoices}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[8px] text-slate-500 font-mono uppercase">Revenue</p>
                            <p className="text-sm font-bold text-brand font-mono">{profile.currency} {stat.total_revenue.toLocaleString()}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[8px] text-slate-500 font-mono uppercase">Returns</p>
                            <p className="text-sm font-bold text-red-400 font-mono">{stat.total_returns}</p>
                          </div>
                        </div>
                      )}
                      <div className="flex justify-between items-center text-[10px] text-slate-400 pt-2 border-t border-slate-800/50">
                        <span className="flex items-center gap-1"><Lock className="h-3 w-3 text-amber-400" /> Discount LOCKED: {seller.discount_limit}%</span>
                        <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> Comm: {seller.commission_rate}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Fraud Prevention Info */}
      <div className="immersive-card rounded-xl p-5">
        <div className="flex items-start gap-3">
          <div className="bg-amber-500/10 p-2 rounded-lg text-amber-400 border border-amber-500/15 flex-shrink-0">
            <AlertOctagon className="h-4 w-4" />
          </div>
          <div className="text-xs text-slate-300 space-y-1">
            <p className="font-semibold text-slate-200">Fraud Prevention System:</p>
            <p className="text-slate-400">• Har seller ka apna code + 4-digit PIN — bina login ke billing nahi ho sakti</p>
            <p className="text-slate-400">• Har sale record mein seller ka naam/code save hota hai</p>
            <p className="text-slate-400">• Discount limit per seller — zyada discount nahi de sakte</p>
            <p className="text-slate-400">• Returns bhi seller-attributed — kaunse seller zyada returns karta hai</p>
            <p className="text-slate-400">• Commission rate se seller ki kamai track — profit/loss calculation</p>
            <p className="text-slate-400">• 3 ghalat PIN attempts pe account lock ho jata hai</p>
          </div>
        </div>
      </div>

      {showForm && (
        <Modal title={formMode === 'manager' ? 'Add Manager' : 'Add Seller'} onClose={() => setShowForm(false)}>
          <div className="space-y-3">
            {/* Role badge — LOCKED based on which button was clicked */}
            <div className={`rounded-lg p-2.5 text-center border ${formMode === 'manager' ? 'bg-sky-500/10 border-sky-500/20 text-sky-400' : 'bg-brand/10 border-brand/20 text-brand'}`}>
              <p className="text-[11px] font-bold flex items-center justify-center gap-1.5">
                {formMode === 'manager' ? <UserCog className="h-4 w-4" /> : <User className="h-4 w-4" />}
                Adding as: {formMode === 'manager' ? 'MANAGER' : 'SELLER'}
                <Lock className="h-3 w-3 ml-1" />
              </p>
              <p className="text-[9px] text-slate-400 mt-0.5">
                {formMode === 'manager'
                  ? 'Manager ko poore store ka access milega (13 pages) • Discount up to 100%'
                  : 'Seller ko billing + limited pages ka access milega • Discount LOCKED at limit'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={`${formMode === 'manager' ? 'Manager' : 'Seller'} Code *`}><input className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" placeholder={formMode === 'manager' ? 'M001' : 'S001'} value={formData.seller_code} onChange={e => setFormData({...formData, seller_code: e.target.value.toUpperCase()})} /></Field>
              <Field label="4-Digit PIN *"><input className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs font-mono focus:outline-none focus:border-brand" placeholder="1234" maxLength={4} value={formData.pin_hash} onChange={e => setFormData({...formData, pin_hash: e.target.value.replace(/[^0-9]/g, '')})} /></Field>
            </div>
            <Field label="Full Name *"><input className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" placeholder={formMode === 'manager' ? 'Ahmed Khan' : 'Imran Qureshi'} value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} /></Field>
            {branchList.length > 1 && (
              <Field label="Branch Assignment (Multi-Branch)">
                <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.branch_id} onChange={e => setFormData({...formData, branch_id: e.target.value})}>
                  <option value="">All Branches (no restriction)</option>
                  {branchList.map(br => <option key={br.id} value={br.id}>{br.name}{br.is_main ? ' (Main)' : ''}</option>)}
                </select>
                <p className="text-[9px] text-slate-500 mt-1">Seller sirf assigned branch ka data dekh sakta hai. "All Branches" = koi restriction nahi.</p>
              </Field>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Role (Locked)">
                <select disabled className="w-full bg-slate-950/50 border border-slate-800 text-slate-500 p-2 rounded text-xs cursor-not-allowed" value={formMode === 'manager' ? 'manager' : 'seller'}>
                  {formMode === 'manager' ? <option value="manager">Manager</option> : <option value="seller">Seller</option>}
                </select>
              </Field>
              <Field label="Shift">
                <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.shift} onChange={e => setFormData({...formData, shift: e.target.value as any})}>
                  <option value="morning">Morning</option>
                  <option value="evening">Evening</option>
                  <option value="night">Night</option>
                  <option value="full_day">Full Day</option>
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label={formMode === 'manager' ? 'Discount Limit %' : 'Discount Limit % (LOCKED)'}><input type="number" className={`w-full bg-slate-950 border text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand ${formMode === 'manager' ? 'border-slate-800' : 'border-amber-500/30'}`} value={formData.discount_limit} onChange={e => setFormData({...formData, discount_limit: Number(e.target.value)})} /></Field>
              <Field label="Commission %"><input type="number" className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.commission_rate} onChange={e => setFormData({...formData, commission_rate: Number(e.target.value)})} /></Field>
              <Field label="Sales Target"><input type="number" className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.sales_target} onChange={e => setFormData({...formData, sales_target: Number(e.target.value)})} /></Field>
            </div>
            {formMode === 'seller' ? (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-2 text-[10px] text-amber-400 flex items-center gap-1.5">
                <Lock className="h-3 w-3" /> Yeh discount limit billing par LOCK hogi — seller is se zyada discount nahi de sakta
              </div>
            ) : (
              <div className="bg-sky-500/10 border border-sky-500/20 rounded-lg p-2 text-[10px] text-sky-400">
                Manager ko billing par full discount authority milegi (up to 100%)
              </div>
            )}
            <button onClick={handleAdd} className={`w-full py-2.5 rounded-lg text-sm font-bold cursor-pointer ${formMode === 'manager' ? 'bg-sky-500 hover:bg-sky-400 text-slate-950' : 'glow-btn'}`}>Add {formMode === 'manager' ? 'Manager' : 'Seller'}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ============================================================
// CUSTOMERS (UDHAAR) MANAGEMENT VIEW
// ============================================================
// Add/list/edit customers. Shows outstanding balance per customer.
// Role access: Sellers can view + create credit sales; Owner/Manager
// can edit credit limits and delete customers.
// The `currentRole` prop controls which actions are available.
// ============================================================

export function CustomersView({ currentRole }: { currentRole: 'owner' | 'manager' | 'seller' }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    name: '', phone: '', cnic: '', address: '', city: '',
    credit_limit: 0, notes: '', is_active: true,
  });
  const profile = getProfile();
  const canEditLimits = currentRole === 'owner' || currentRole === 'manager';

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCustomers(getCustomers());
  }, []);

  const handleSave = () => {
    if (!form.name.trim() || !form.phone.trim()) {
      alert('Name aur phone required hain');
      return;
    }
    if (editId) {
      updateCustomer(editId, form);
    } else {
      addCustomer(form);
    }
    setCustomers(getCustomers());
    setShowForm(false);
    setEditId(null);
    setForm({ name: '', phone: '', cnic: '', address: '', city: '', credit_limit: 0, notes: '', is_active: true });
  };

  const handleEdit = (c: Customer) => {
    setEditId(c.id);
    setForm({
      name: c.name, phone: c.phone, cnic: c.cnic || '', address: c.address || '',
      city: c.city || '', credit_limit: c.credit_limit, notes: c.notes || '',
      is_active: c.is_active,
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Yeh customer delete karein? Iska udhaar record reh jayega lekin customer list se hat jayega.')) {
      deleteCustomer(id);
      setCustomers(getCustomers());
    }
  };

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    (c.cnic || '').includes(search)
  );

  // PERF: Batch-compute all outstanding balances ONCE instead of per-customer N+1 reads
  const outstandingMap = useMemo(() => getAllCustomerOutstandings(), [customers]);
  const totalOutstanding = useMemo(() => {
    let sum = 0;
    for (const v of outstandingMap.values()) sum += v;
    return sum;
  }, [outstandingMap]);
  const totalCreditLimit = customers.reduce((sum, c) => sum + c.credit_limit, 0);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Customers (Udhaar Management)</h2>
          <p className="text-xs text-slate-400">Grahak ki list, unka outstanding udhaar, aur credit limits manage karein</p>
        </div>
        <button onClick={() => { setEditId(null); setForm({ name: '', phone: '', cnic: '', address: '', city: '', credit_limit: 0, notes: '', is_active: true }); setShowForm(true); }} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <Plus className="h-4 w-4" /> Add Customer
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Customers</span>
          <span className="text-lg font-bold text-slate-100 font-mono">{customers.length}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Outstanding Udhaar</span>
          <span className="text-lg font-bold text-red-400 font-mono">{profile.currency} {totalOutstanding.toLocaleString()}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Credit Limits</span>
          <span className="text-lg font-bold text-amber-400 font-mono">{profile.currency} {totalCreditLimit.toLocaleString()}</span>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search by name, phone, or CNIC..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 text-slate-100 pl-10 pr-3 py-2 rounded-lg text-sm focus:outline-none focus:border-brand"
        />
      </div>

      {/* Customer List */}
      <div className="immersive-card rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-3">Customer List</h3>
        {filtered.length === 0 ? (
          <p className="text-center py-8 text-slate-500 text-xs">
            {customers.length === 0 ? 'Abhi koi customer nahi hai. "Add Customer" button se naya customer banayein.' : 'No customers match your search.'}
          </p>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filtered.map(c => {
              const outstanding = outstandingMap.get(c.id) || 0;
              const overLimit = c.credit_limit > 0 && outstanding > c.credit_limit;
              return (
                <div key={c.id} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-xs font-semibold text-slate-200">{c.name}</p>
                        {overLimit && (
                          <span className="text-[9px] bg-red-500/20 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded font-bold">OVER LIMIT</span>
                        )}
                        {!c.is_active && (
                          <span className="text-[9px] bg-slate-700/40 text-slate-400 border border-slate-700 px-1.5 py-0.5 rounded font-bold">INACTIVE</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-500">
                        <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{c.phone}</span>
                        {c.cnic && <span>CNIC: {c.cnic}</span>}
                        {c.city && <span>{c.city}</span>}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold font-mono ${outstanding > 0 ? 'text-red-400' : 'text-brand'}`}>{profile.currency} {outstanding.toLocaleString()}</p>
                      <p className="text-[9px] text-slate-500">
                        {c.credit_limit > 0 ? `Limit: ${profile.currency} ${c.credit_limit.toLocaleString()}` : 'No limit'}
                      </p>
                    </div>
                  </div>
                  {canEditLimits && (
                    <div className="flex gap-1.5 mt-2 pt-2 border-t border-slate-800/50">
                      <button onClick={() => handleEdit(c)} className="text-[10px] bg-slate-800/50 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded flex items-center gap-1 cursor-pointer">
                        <Edit className="h-3 w-3" /> Edit
                      </button>
                      <button onClick={() => handleDelete(c.id)} className="text-[10px] bg-red-500/10 hover:bg-red-500/20 text-red-400 px-2 py-1 rounded flex items-center gap-1 cursor-pointer">
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Customer Modal */}
      {showForm && (
        <Modal title={editId ? 'Edit Customer' : 'Add New Customer'} onClose={() => { setShowForm(false); setEditId(null); }}>
          <div className="space-y-3">
            <Field label="Customer Name *">
              <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                placeholder="e.g. Ahmed Khan"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" />
            </Field>
            <Field label="Phone *">
              <input type="tel" required value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                placeholder="0300-1234567"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="CNIC (optional)">
                <input type="text" value={form.cnic} onChange={e => setForm({...form, cnic: e.target.value})}
                  placeholder="35202-1234567-1"
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" />
              </Field>
              <Field label={`Credit Limit (${profile.currency})`}>
                <input type="number" value={form.credit_limit} onChange={e => setForm({...form, credit_limit: Number(e.target.value)})}
                  placeholder="0 = no limit"
                  disabled={!canEditLimits}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand disabled:opacity-50" />
                {!canEditLimits && <p className="text-[9px] text-slate-500 mt-0.5">Only Owner/Manager can set credit limits</p>}
              </Field>
            </div>
            <Field label="Address (optional)">
              <input type="text" value={form.address} onChange={e => setForm({...form, address: e.target.value})}
                placeholder="House #, Street, Area"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" />
            </Field>
            <Field label="City (optional)">
              <input type="text" value={form.city} onChange={e => setForm({...form, city: e.target.value})}
                placeholder="Lahore"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" />
            </Field>
            <Field label="Notes (optional)">
              <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})}
                placeholder="Any notes about this customer..."
                rows={2}
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand resize-none" />
            </Field>
            <button onClick={handleSave} className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold cursor-pointer">
              {editId ? 'Update Customer' : 'Add Customer'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ============================================================
// CUSTOMER LEDGER VIEW
// ============================================================
// Shows a selected customer's transaction history (credit sales +
// payments), outstanding balance, and a "Record Payment" button.
// Role access: All roles can view; Owner/Manager see full totals.
// ============================================================

export function CustomerLedgerView({ currentRole }: { currentRole: 'owner' | 'manager' | 'seller' }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [payForm, setPayForm] = useState({ amount: 0, payment_method: 'cash' as const, reference_number: '', notes: '' });
  const profile = getProfile();

  useEffect(() => {
    const list = getCustomers();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCustomers(list);
    if (list.length > 0 && !selectedId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedId(list[0].id);
    }
  }, []);

  const selected = customers.find(c => c.id === selectedId);
  // PERF: Batch-compute all outstanding balances ONCE
  const outstandingMap = useMemo(() => getAllCustomerOutstandings(), [customers]);
  const outstanding = selected ? (outstandingMap.get(selected.id) || 0) : 0;
  const creditSales = selected ? getCustomerCreditSales(selected.id) : [];
  const payments = selected ? getCustomerPaymentsById(selected.id) : [];

  // Build unified transaction list (sales + payments) sorted by date desc
  const transactions: Array<{
    date: string; type: 'sale' | 'payment'; description: string;
    debit: number; credit: number; ref: string;
  }> = [
    ...creditSales.map(s => ({
      date: s.sale_date, type: 'sale' as const,
      description: `Sale ${s.invoice_number} (${s.items?.length || 0} items)`,
      debit: s.amount_due || s.total_amount, credit: 0, ref: s.invoice_number,
    })),
    ...payments.map(p => ({
      date: p.payment_date, type: 'payment' as const,
      description: `Payment received (${p.payment_method})${p.reference_number ? ' ref: ' + p.reference_number : ''}`,
      debit: 0, credit: p.amount, ref: p.id,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // ============================================================
  // 45-DAY CONSOLIDATED LEDGER DATA
  // ============================================================
  // For each customer, compute their debit (sales) and credit (payments)
  // in the last 45 days. Used by the consolidated ledger table.
  const { customers45d, totalDebit45d, totalCredit45d } = useMemo(() => {
    const cutoff = Date.now() - 45 * 24 * 60 * 60 * 1000;
    const result: Array<Customer & { debit45d: number; credit45d: number }> = [];
    let tDebit = 0;
    let tCredit = 0;
    for (const c of customers) {
      // Filter by archived status
      if (showArchived ? c.is_active : !c.is_active) continue;
      const cSales = getCustomerCreditSales(c.id);
      const cPays = getCustomerPaymentsById(c.id);
      const debit = cSales
        .filter(s => new Date(s.sale_date).getTime() >= cutoff)
        .reduce((sum, s) => sum + (s.amount_due || s.total_amount), 0);
      const credit = cPays
        .filter(p => new Date(p.payment_date).getTime() >= cutoff)
        .reduce((sum, p) => sum + p.amount, 0);
      // Only include customers with activity OR outstanding in the period
      if (debit > 0 || credit > 0 || (outstandingMap.get(c.id) || 0) > 0) {
        result.push({ ...c, debit45d: debit, credit45d: credit });
        tDebit += debit;
        tCredit += credit;
      }
    }
    // Sort by net activity (debit - credit) descending
    result.sort((a, b) => (b.debit45d - b.credit45d) - (a.debit45d - a.credit45d));
    return { customers45d: result, totalDebit45d: tDebit, totalCredit45d: tCredit };
  }, [customers, showArchived, outstandingMap]);

  const handleRecordPayment = () => {
    if (!selected) return;
    if (payForm.amount <= 0) { alert('Amount 0 se zyada honi chahiye'); return; }
    if (payForm.amount > outstanding) {
      if (!confirm(`Amount (${payForm.amount}) outstanding (${outstanding}) se zyada hai. Phir bhi record karein?`)) return;
    }
    addCustomerPayment({
      customer_id: selected.id,
      customer_name: selected.name,
      amount: payForm.amount,
      payment_date: new Date().toISOString().split('T')[0],
      payment_method: payForm.payment_method,
      reference_number: payForm.reference_number,
      notes: payForm.notes,
    });
    setCustomers(getCustomers()); // refresh to update outstanding
    setShowPaymentForm(false);
    setPayForm({ amount: 0, payment_method: 'cash', reference_number: '', notes: '' });
  };

  // Reports: customers sorted by highest outstanding (uses batched Map)
  const customersByOutstanding = customers
    .map(c => ({ ...c, outstanding: outstandingMap.get(c.id) || 0 }))
    .filter(c => c.outstanding > 0)
    .sort((a, b) => b.outstanding - a.outstanding);

  const totalOutstanding = useMemo(() => {
    let sum = 0;
    for (const v of outstandingMap.values()) sum += v;
    return sum;
  }, [outstandingMap]);
  const today = new Date();
  // Overdue: credit sales with due_date < today and still outstanding
  const overdueSales = creditSales.filter(s =>
    s.due_date && new Date(s.due_date) < today && (s.amount_due || s.total_amount) > 0
  );

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Customer Ledger (Udhaar Book)</h2>
          <p className="text-xs text-slate-400">Grahak ka transaction history, outstanding balance, aur payments record karein</p>
        </div>
        {selected && outstanding > 0 && (
          <button onClick={() => setShowPaymentForm(true)} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Wallet className="h-4 w-4" /> Record Payment
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Selected Customer Outstanding</span>
          <span className={`text-lg font-bold font-mono ${outstanding > 0 ? 'text-red-400' : 'text-brand'}`}>{profile.currency} {outstanding.toLocaleString()}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Udhaar (All Customers)</span>
          <span className="text-lg font-bold text-red-400 font-mono">{profile.currency} {totalOutstanding.toLocaleString()}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Overdue Invoices</span>
          <span className="text-lg font-bold text-amber-400 font-mono">{overdueSales.length}</span>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 45-DAY CONSOLIDATED UDHAAR LEDGER                            */}
      {/* Shows all udhaar customers with their last 45 days of        */}
      {/* transactions in a single consolidated list.                 */}
      {/* ============================================================ */}
      <div className="immersive-card rounded-xl p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Clock className="h-4 w-4 text-sky-400" />
            45-Day Consolidated Udhaar Ledger
            <span className="text-[10px] bg-sky-500/20 text-sky-400 px-2 py-0.5 rounded-full font-bold">
              {customers45d.length} customers
            </span>
          </h3>
          <button
            onClick={() => setShowArchived(!showArchived)}
            className="text-[10px] text-slate-400 hover:text-brand font-semibold cursor-pointer"
          >
            {showArchived ? '↩ Active Customers' : '📁 Show Archived'}
          </button>
        </div>

        {customers45d.length === 0 ? (
          <p className="text-center py-6 text-slate-500 text-xs">
            Pichle 45 din mein koi udhaar transaction nahi mila.
          </p>
        ) : (
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-950 z-10">
                <tr className="text-left text-[10px] text-slate-400 uppercase font-mono border-b border-slate-800">
                  <th className="p-2">Customer</th>
                  <th className="p-2 text-right">Debit (Sales)</th>
                  <th className="p-2 text-right">Credit (Payments)</th>
                  <th className="p-2 text-right">Net Activity</th>
                  <th className="p-2 text-right">Outstanding</th>
                  {(currentRole === 'owner') && <th className="p-2 text-center">Action</th>}
                </tr>
              </thead>
              <tbody>
                {customers45d.map(c => {
                  const isArchived = !c.is_active;
                  return (
                    <tr key={c.id} className={`border-b border-slate-800/50 hover:bg-slate-950/40 ${isArchived ? 'opacity-50' : ''}`}>
                      <td className="p-2">
                        <p className="font-semibold text-slate-200">
                          {c.name} {isArchived && <span className="text-[9px] text-slate-500">(Archived)</span>}
                        </p>
                        <p className="text-[10px] text-slate-500">{c.phone}</p>
                      </td>
                      <td className="p-2 text-right font-mono text-red-400">
                        {profile.currency} {(c.debit45d || 0).toLocaleString()}
                      </td>
                      <td className="p-2 text-right font-mono text-emerald-400">
                        {profile.currency} {(c.credit45d || 0).toLocaleString()}
                      </td>
                      <td className={`p-2 text-right font-mono ${(c.debit45d - c.credit45d) > 0 ? 'text-amber-400' : 'text-brand'}`}>
                        {profile.currency} {(c.debit45d - c.credit45d).toLocaleString()}
                      </td>
                      <td className="p-2 text-right font-mono font-bold text-red-400">
                        {profile.currency} {(outstandingMap.get(c.id) || 0).toLocaleString()}
                      </td>
                      {(currentRole === 'owner') && (
                        <td className="p-2 text-center">
                          {(() => {
                            const custOutstanding = outstandingMap.get(c.id) || 0;
                            if (isArchived) {
                              return (
                                <button
                                  onClick={() => {
                                    updateCustomer(c.id, { is_active: true });
                                    setCustomers(getCustomers());
                                  }}
                                  className="text-[10px] text-brand hover:underline cursor-pointer"
                                >
                                  Restore
                                </button>
                              );
                            }
                            if (custOutstanding === 0) {
                              return (
                                <button
                                  onClick={() => {
                                    if (confirm(`${c.name} ko archive karein? Yeh customer ka data rehta hai lekin active list se hat jayega.`)) {
                                      updateCustomer(c.id, { is_active: false });
                                      setCustomers(getCustomers());
                                    }
                                  }}
                                  className="text-[10px] text-amber-400 hover:underline cursor-pointer"
                                >
                                  Archive
                                </button>
                              );
                            }
                            return <span className="text-[10px] text-slate-600">—</span>;
                          })()}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="sticky bottom-0 bg-slate-950">
                <tr className="border-t border-slate-700 font-bold">
                  <td className="p-2 text-slate-200">TOTAL</td>
                  <td className="p-2 text-right font-mono text-red-400">{profile.currency} {totalDebit45d.toLocaleString()}</td>
                  <td className="p-2 text-right font-mono text-emerald-400">{profile.currency} {totalCredit45d.toLocaleString()}</td>
                  <td className="p-2 text-right font-mono text-amber-400">{profile.currency} {(totalDebit45d - totalCredit45d).toLocaleString()}</td>
                  <td className="p-2 text-right font-mono text-red-400">{profile.currency} {totalOutstanding.toLocaleString()}</td>
                  {(currentRole === 'owner') && <td className="p-2"></td>}
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        <p className="text-[10px] text-slate-500 mt-2">
          💡 Pichle 45 din ka data. Archive option sirf un customers ke liye hai jin ka outstanding = 0 hai.
        </p>
      </div>

      {/* Customer Selector */}
      <div className="immersive-card rounded-xl p-4">
        <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Select Customer</label>
        <select
          value={selectedId}
          onChange={e => setSelectedId(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-sm focus:outline-none focus:border-brand"
        >
          <option value="">-- Select Customer --</option>
          {customers.map(c => {
            const out = outstandingMap.get(c.id) || 0;
            return (
              <option key={c.id} value={c.id}>
                {c.name} — {c.phone} {out > 0 ? `(Udhaar: ${profile.currency} ${out.toLocaleString()})` : '(Clear)'}
              </option>
            );
          })}
        </select>
      </div>

      {selected ? (
        <>
          {/* Customer Info */}
          <div className="immersive-card rounded-xl p-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-bold text-slate-200">{selected.name}</p>
                <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-500">
                  <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{selected.phone}</span>
                  {selected.cnic && <span>CNIC: {selected.cnic}</span>}
                  {selected.city && <span>{selected.city}</span>}
                </div>
                {selected.credit_limit > 0 && (
                  <p className="text-[10px] text-amber-400 mt-1">Credit Limit: {profile.currency} {selected.credit_limit.toLocaleString()}</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-400 uppercase font-mono">Outstanding</p>
                <p className={`text-xl font-bold font-mono ${outstanding > 0 ? 'text-red-400' : 'text-brand'}`}>{profile.currency} {outstanding.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Transaction History */}
          <div className="immersive-card rounded-xl p-5">
            <h3 className="text-sm font-semibold text-slate-200 mb-3">Transaction History</h3>
            {transactions.length === 0 ? (
              <p className="text-center py-8 text-slate-500 text-xs">Abhi koi transaction nahi hai. POS se udhaar sale karein ya payment record karein.</p>
            ) : (
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-[10px] text-slate-400 uppercase font-mono">
                      <th className="text-left p-2">Date</th>
                      <th className="text-left p-2">Description</th>
                      <th className="text-right p-2 text-red-400">Debit (Udhaar)</th>
                      <th className="text-right p-2 text-brand">Credit (Payment)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((t, i) => (
                      <tr key={i} className="border-b border-slate-800/30">
                        <td className="p-2 text-slate-400 font-mono text-[10px]">{new Date(t.date).toLocaleDateString()}</td>
                        <td className="p-2 text-slate-200">{t.description}</td>
                        <td className="p-2 text-right text-red-400 font-mono">{t.debit > 0 ? t.debit.toLocaleString() : '-'}</td>
                        <td className="p-2 text-right text-brand font-mono">{t.credit > 0 ? t.credit.toLocaleString() : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-700">
                      <td colSpan={2} className="p-2 text-right font-bold text-slate-300">Balance:</td>
                      <td colSpan={2} className={`p-2 text-right font-bold font-mono ${outstanding > 0 ? 'text-red-400' : 'text-brand'}`}>{profile.currency} {outstanding.toLocaleString()}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="immersive-card rounded-xl p-8 text-center">
          <Users className="h-10 w-10 mx-auto mb-3 text-slate-600" />
          <p className="text-xs text-slate-400">Customer select karein ya naya customer banayein.</p>
        </div>
      )}

      {/* Reports: Customers by Outstanding */}
      {customersByOutstanding.length > 0 && (
        <div className="immersive-card rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-amber-400" /> Customers by Outstanding Udhaar (Report)
          </h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {customersByOutstanding.map((c, i) => (
              <div key={c.id} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-2.5 flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-slate-500 font-mono">#{i + 1}</span>
                  <span className="text-xs font-semibold text-slate-200 ml-2">{c.name}</span>
                  <span className="text-[10px] text-slate-500 ml-2">{c.phone}</span>
                </div>
                <span className="text-sm font-bold font-mono text-red-400">{profile.currency} {c.outstanding.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {showPaymentForm && selected && (
        <Modal title={`Record Payment — ${selected.name}`} onClose={() => setShowPaymentForm(false)}>
          <div className="space-y-3">
            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 text-center">
              <p className="text-[10px] text-slate-400 uppercase font-mono">Current Outstanding</p>
              <p className="text-xl font-bold text-red-400 font-mono">{profile.currency} {outstanding.toLocaleString()}</p>
            </div>
            <Field label={`Payment Amount (${profile.currency})`}>
              <input type="number" value={payForm.amount} onChange={e => setPayForm({...payForm, amount: Number(e.target.value)})}
                placeholder="Enter amount"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-sm focus:outline-none focus:border-brand" />
            </Field>
            <Field label="Payment Method">
              <select value={payForm.payment_method} onChange={e => setPayForm({...payForm, payment_method: e.target.value as any})}
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand">
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="upi">UPI / Transfer</option>
                <option value="easypaisa">EasyPaisa</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </Field>
            <Field label="Reference # (optional)">
              <input type="text" value={payForm.reference_number} onChange={e => setPayForm({...payForm, reference_number: e.target.value})}
                placeholder="Transaction ID / Receipt #"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" />
            </Field>
            <Field label="Notes (optional)">
              <input type="text" value={payForm.notes} onChange={e => setPayForm({...payForm, notes: e.target.value})}
                placeholder="Any notes..."
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" />
            </Field>
            <button onClick={handleRecordPayment} className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold cursor-pointer">
              Record Payment
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ============================================================
// ============================================================
// FBR TIER-1 POS INTEGRATION (Settings + Reporting)
// ============================================================
// HONEST SCOPE: This is a configurable module. Store owners enter their
// own FBR credentials (NTN, STRN, POS ID, API token) once they have them.
// Without credentials, the system works normally (FBR reporting is skipped).
// The actual FBR API call cannot be tested without real FBR registration.
// ============================================================

export function FBRSettingsView() {
  const [profile, setProfile] = useState(getProfile());
  const [fbrEnabled, setFbrEnabled] = useState(!!profile.fbr_ntn);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const handleSave = () => {
    setSaving(true);
    saveProfile(profile);
    setFbrEnabled(!!profile.fbr_ntn);
    setTimeout(() => {
      setSaving(false);
      alert('FBR settings saved. ' + (profile.fbr_ntn ? 'FBR reporting is now ACTIVE.' : 'FBR reporting is DISABLED.'));
    }, 500);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h2 className="text-lg font-bold text-slate-200">FBR Tier-1 POS Integration</h2>
        <p className="text-xs text-slate-400">Pakistan Federal Board of Revenue — real-time invoice reporting (optional per store)</p>
      </div>

      {/* Status Banner */}
      <div className={`immersive-card rounded-xl p-4 border ${fbrEnabled ? 'border-brand/30 bg-brand/5' : 'border-slate-700 bg-slate-950/40'}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-lg ${fbrEnabled ? 'bg-brand/10 text-brand' : 'bg-slate-800 text-slate-400'}`}>
            <CheckCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-200">
              {fbrEnabled ? 'FBR Reporting: ACTIVE' : 'FBR Reporting: DISABLED'}
            </p>
            <p className="text-[10px] text-slate-400">
              {fbrEnabled
                ? `NTN: ${profile.fbr_ntn} | POS ID: ${profile.fbr_pos_id || 'Not set'} | Type: ${profile.fbr_pos_type || 'tier-1'}`
                : 'System works normally without FBR. Configure credentials below to enable.'}
            </p>
          </div>
        </div>
      </div>

      {/* Important Note */}
      <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-3">
        <p className="text-[10px] text-amber-400 font-bold mb-1">⚠️ IMPORTANT — Read before configuring:</p>
        <ul className="text-[10px] text-slate-400 space-y-0.5 list-disc list-inside">
          <li>FBR Tier-1 integration requires your business to be NTN/STRN registered with FBR.</li>
          <li>You must enroll your POS at FBR's portal and get an API token.</li>
          <li>Each invoice will be reported to FBR in real-time with a unique FBR invoice number + QR code.</li>
          <li>This is an OPTIONAL module — not all stores need Tier-1 compliance immediately.</li>
          <li>The API endpoint URL may need updating based on FBR's latest documentation.</li>
        </ul>
      </div>

      {/* FBR Credentials Form */}
      <div className="immersive-card rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-200">FBR Credentials</h3>
        <Field label="NTN (National Tax Number) *">
          <input
            type="text"
            value={profile.fbr_ntn || ''}
            onChange={e => setProfile({...profile, fbr_ntn: e.target.value})}
            placeholder="e.g. 1234567-8"
            className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand font-mono"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="STRN (Sales Tax Reg. No.)">
            <input
              type="text"
              value={profile.fbr_strn || ''}
              onChange={e => setProfile({...profile, fbr_strn: e.target.value})}
              placeholder="e.g. 1234567890123"
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand font-mono"
            />
          </Field>
          <Field label="POS ID (from FBR)">
            <input
              type="text"
              value={profile.fbr_pos_id || ''}
              onChange={e => setProfile({...profile, fbr_pos_id: e.target.value})}
              placeholder="e.g. POS-001234"
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand font-mono"
            />
          </Field>
        </div>
        <Field label="API Token (from FBR portal)">
          <input
            type="password"
            value={profile.fbr_api_token || ''}
            onChange={e => setProfile({...profile, fbr_api_token: e.target.value})}
            placeholder="Enter FBR API token"
            className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand font-mono"
          />
        </Field>
        <Field label="POS Type">
          <select
            value={profile.fbr_pos_type || 'tier-1'}
            onChange={e => setProfile({...profile, fbr_pos_type: e.target.value as 'tier-1' | 'tier-2'})}
            className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand"
          >
            <option value="tier-1">Tier-1 (Real-time reporting — integrated POS)</option>
            <option value="tier-2">Tier-2 (Periodic reporting — standalone POS)</option>
          </select>
        </Field>
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold cursor-pointer disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save FBR Settings'}
        </button>
      </div>

      {/* Test Connection */}
      {fbrEnabled && (
        <div className="immersive-card rounded-xl p-4">
          <h3 className="text-sm font-semibold text-slate-200 mb-2">Test FBR Connection</h3>
          <p className="text-[10px] text-slate-400 mb-2">Sends a test request to verify credentials. NOTE: Will fail with placeholder API URL — real FBR URL needed.</p>
          <button
            onClick={async () => {
              setTestResult('Testing...');
              try {
                const res = await authFetch('/api/pharma/fbr', {
                  method: 'POST',
                  body: JSON.stringify({
                    profile,
                    sale: { invoice_number: 'TEST-001', invoice_date: new Date().toISOString(), total_amount: 0, tax_amount: 0, items: [] },
                  }),
                });
                const json = await res.json();
                setTestResult(JSON.stringify(json, null, 2));
              } catch (err: any) {
                setTestResult('Error: ' + err.message);
              }
            }}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
          >
            Send Test Request
          </button>
          {testResult && (
            <pre className="mt-2 bg-slate-950 border border-slate-800 p-2 rounded text-[10px] text-slate-400 max-h-40 overflow-y-auto whitespace-pre-wrap">{testResult}</pre>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// INVENTORY FINANCING (Data/Reporting Layer + Coming Soon)
// ============================================================
// HONEST SCOPE: "Inventory Financing" (short-term credit/loans to buy
// stock) requires a real financial partner (bank, NBFC, fintech). This
// is NOT something that can be "coded" alone.
//
// What IS built: A data/reporting layer showing metrics a future lending
// partner would want to see (inventory turnover, monthly revenue, stock
// value). Plus an honest "Coming Soon" placeholder.
//
// What is NOT built: No fake "Apply for Financing" buttons that don't
// connect to anything real — that would mislead customers.
// ============================================================

export function InventoryFinancingView() {
  const [sales] = useState(getSales());
  const [medicines] = useState(getMedicines());
  const [inventory] = useState(getInventoryForActiveBranch());
  const profile = getProfile();
  const currency = profile.currency || 'PKR';

  // Calculate financing-eligibility metrics
  const metrics = useMemo(() => {
    const totalStockValue = inventory.reduce((s, i) => s + (i.quantity * i.purchase_price), 0);
    const totalRevenue = sales.reduce((s, sale) => s + sale.total_amount, 0);

    // Monthly average revenue (last 3 months or all available)
    const now = Date.now();
    const threeMonthsAgo = now - (90 * 24 * 60 * 60 * 1000);
    const recentSales = sales.filter(s => new Date(s.sale_date).getTime() > threeMonthsAgo);
    const recentRevenue = recentSales.reduce((s, sale) => s + sale.total_amount, 0);
    const avgMonthlyRevenue = recentSales.length > 0 ? recentRevenue / 3 : 0;

    // Inventory turnover (cost of goods sold / average inventory)
    // Simplified: monthly sales / stock value
    const monthlyCOGS = recentRevenue * 0.85; // approximate COGS as 85% of revenue
    const inventoryTurnover = totalStockValue > 0 ? (monthlyCOGS / totalStockValue) : 0;

    // Active SKUs (medicines with stock > 0)
    const activeSKUs = medicines.filter(m => m.total_stock > 0).length;

    // Days of inventory remaining (stock value / daily COGS)
    const dailyCOGS = monthlyCOGS / 30;
    const daysOfInventory = dailyCOGS > 0 ? Math.round(totalStockValue / dailyCOGS) : 0;

    return {
      totalStockValue,
      totalRevenue,
      avgMonthlyRevenue,
      inventoryTurnover: inventoryTurnover.toFixed(2),
      activeSKUs,
      daysOfInventory,
      totalSales: sales.length,
    };
  }, [sales, medicines, inventory]);

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h2 className="text-lg font-bold text-slate-200">Inventory Financing</h2>
        <p className="text-xs text-slate-400">Business health metrics for lending partners + future financing roadmap</p>
      </div>

      {/* Coming Soon Banner */}
      <div className="bg-gradient-to-r from-brand/5 via-slate-950/70 to-slate-950/40 border border-brand/20 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <div className="bg-brand/10 p-3 rounded-xl text-brand border border-brand/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-slate-100">Inventory Financing — Coming Soon</h3>
            <p className="text-[10px] text-slate-400 mt-1">
              We're building partnerships with banks and fintechs to offer short-term inventory credit based on your
              pharmacy's sales history and stock value. This is a <span className="text-amber-400 font-semibold">future roadmap item</span> —
              not a working feature yet. No applications can be submitted at this time.
            </p>
          </div>
        </div>
      </div>

      {/* Financing Eligibility Data (what a lender would want to see) */}
      <div className="immersive-card rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-1">Business Health Metrics</h3>
        <p className="text-[10px] text-slate-400 mb-4">These are the metrics a lending partner would evaluate. Keep your data accurate for future eligibility.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Current Stock Value</span>
            <span className="text-lg font-bold text-slate-100 font-mono">{currency} {metrics.totalStockValue.toLocaleString()}</span>
            <span className="text-[9px] text-slate-500 block">At cost price</span>
          </div>
          <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Avg Monthly Revenue</span>
            <span className="text-lg font-bold text-brand font-mono">{currency} {Math.round(metrics.avgMonthlyRevenue).toLocaleString()}</span>
            <span className="text-[9px] text-slate-500 block">Last 3 months average</span>
          </div>
          <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Inventory Turnover</span>
            <span className="text-lg font-bold text-amber-400 font-mono">{metrics.inventoryTurnover}x</span>
            <span className="text-[9px] text-slate-500 block">Monthly (higher = faster selling)</span>
          </div>
          <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Active SKUs</span>
            <span className="text-lg font-bold text-slate-100 font-mono">{metrics.activeSKUs}</span>
            <span className="text-[9px] text-slate-500 block">Medicines in stock</span>
          </div>
          <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Days of Inventory</span>
            <span className="text-lg font-bold text-slate-100 font-mono">{metrics.daysOfInventory}</span>
            <span className="text-[9px] text-slate-500 block">Est. days until restock needed</span>
          </div>
          <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Sales (All Time)</span>
            <span className="text-lg font-bold text-slate-100 font-mono">{metrics.totalSales}</span>
            <span className="text-[9px] text-slate-500 block">Invoices processed</span>
          </div>
        </div>
      </div>

      {/* What's Next */}
      <div className="immersive-card rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-2">What's Coming</h3>
        <div className="space-y-2">
          <div className="flex items-start gap-2 text-[10px] text-slate-400">
            <CheckCircle className="h-3.5 w-3.5 text-brand mt-0.5 flex-shrink-0" />
            <span><span className="text-slate-200 font-semibold">Data layer built:</span> Your inventory value, sales history, and turnover are now tracked — ready to share with a lending partner.</span>
          </div>
          <div className="flex items-start gap-2 text-[10px] text-slate-400">
            <Clock className="h-3.5 w-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
            <span><span className="text-slate-200 font-semibold">Partner integration:</span> We're in discussions with Pakistani fintechs and banks to offer inventory credit lines.</span>
          </div>
          <div className="flex items-start gap-2 text-[10px] text-slate-400">
            <Clock className="h-3.5 w-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
            <span><span className="text-slate-200 font-semibold">Application flow:</span> Once a partner is secured, you'll be able to apply for financing directly from this page.</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-800">
          <p className="text-[10px] text-slate-500 italic">
            Note: We do NOT offer fake "Apply Now" buttons. When financing is genuinely available, this page will be updated with a real application flow connected to our lending partner.
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PURCHASE ORDER CARD — clickable to expand all items + Print
// ============================================================
function POCard({ po, currency }: { po: any; currency: string }) {
  const [expanded, setExpanded] = useState(false);

  const handlePrint = (e: React.MouseEvent) => {
    e.stopPropagation();
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) return;
    const itemsHtml = po.items.map((it: any, i: number) => `
      <tr>
        <td>${i + 1}</td>
        <td>${it.medicine_name || 'Unknown'}</td>
        <td style="text-align:center">${it.current_stock ?? '-'}</td>
        <td style="text-align:center">${it.suggested_quantity || 0}</td>
        <td style="text-align:right">${currency} ${(it.estimated_cost || 0).toLocaleString()}</td>
      </tr>
    `).join('');
    printWindow.document.write(`
      <html><head><title>PO ${po.id.slice(-8)}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; color: #1a1a1a; }
        h1 { font-size: 20px; margin-bottom: 5px; }
        .header { display: flex; justify-content: space-between; margin-bottom: 20px; border-bottom: 2px solid #333; padding-bottom: 10px; }
        .info { font-size: 12px; color: #555; margin-bottom: 15px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th { background: #f0f0f0; padding: 8px; text-align: left; font-size: 12px; border: 1px solid #ddd; }
        td { padding: 6px 8px; font-size: 11px; border: 1px solid #ddd; }
        .total { font-weight: bold; font-size: 14px; margin-top: 15px; text-align: right; }
        .notes { font-size: 10px; color: #777; margin-top: 10px; font-style: italic; }
        .status { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: bold; }
      </style>
      </head><body>
      <div class="header">
        <div>
          <h1>Purchase Order</h1>
          <div class="info">PO #: ${po.id.slice(-8)} | Date: ${po.po_date}</div>
        </div>
        <div>
          <span class="status" style="background:${po.status === 'pending-delivery' ? '#fef3c7' : po.status === 'delivered' ? '#d1fae5' : '#fee2e2'}; color:${po.status === 'pending-delivery' ? '#92400e' : po.status === 'delivered' ? '#065f46' : '#991b1b'}">${po.status}</span>
        </div>
      </div>
      <div class="info">Expected Delivery: ${po.expected_delivery_date || 'N/A'}</div>
      <table>
        <thead><tr><th>#</th><th>Medicine Name</th><th>Current Stock</th><th>Order Qty</th><th>Est. Cost</th></tr></thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <div class="total">Grand Total: ${currency} ${po.grand_total.toLocaleString()}</div>
      ${po.notes ? `<div class="notes">${po.notes}</div>` : ''}
      <script>window.onload = () => window.print();</script>
      </body></html>
    `);
    printWindow.document.close();
  };

  return (
    <div
      className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 cursor-pointer hover:border-brand/40 transition-colors"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex justify-between items-start mb-2">
        <div>
          <span className="text-xs font-bold text-slate-200">PO #{po.id.slice(-8)}</span>
          <span className="ml-2 text-[10px] text-slate-400">{po.po_date}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded flex items-center gap-1 cursor-pointer"
            title="Print this Purchase Order"
          >
            <Printer className="h-3 w-3" /> Print
          </button>
          <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
            po.status === 'pending-delivery' ? 'bg-amber-500/20 text-amber-300' :
            po.status === 'delivered' ? 'bg-emerald-500/20 text-emerald-300' :
            'bg-red-500/20 text-red-300'
          }`}>{po.status}</span>
        </div>
      </div>
      <div className="text-[10px] text-slate-400 mb-1">
        {po.items.length} items | Total: {currency} {po.grand_total.toLocaleString()}
        <span className="ml-2 text-brand">{expanded ? '▲ Click to collapse' : '▼ Click to view all items'}</span>
      </div>
      {/* Collapsed: show first 3 items */}
      {!expanded && (
        <div className="space-y-1">
          {po.items.slice(0, 3).map((it: any, i: number) => (
            <div key={i} className="text-[10px] text-slate-300 flex justify-between">
              <span>{it.medicine_name} × {it.suggested_quantity}</span>
              <span className="text-slate-400">{currency} {(it.estimated_cost || 0).toLocaleString()}</span>
            </div>
          ))}
          {po.items.length > 3 && <span className="text-[10px] text-slate-500">+{po.items.length - 3} more items (click to expand)</span>}
        </div>
      )}
      {/* Expanded: show ALL items in a table */}
      {expanded && (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-[10px]">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="text-left p-1">#</th>
                <th className="text-left p-1">Medicine Name</th>
                <th className="text-center p-1">Stock</th>
                <th className="text-center p-1">Qty</th>
                <th className="text-center p-1">Supplier</th>
                <th className="text-right p-1">Cost</th>
              </tr>
            </thead>
            <tbody>
              {po.items.map((it: any, i: number) => (
                <tr key={i} className="border-b border-slate-800/30">
                  <td className="p-1 text-slate-500">{i + 1}</td>
                  <td className="p-1 text-slate-200">{it.medicine_name || 'Unknown'}</td>
                  <td className="p-1 text-center text-slate-400">{it.current_stock ?? '-'}</td>
                  <td className="p-1 text-center text-slate-200 font-mono">{it.suggested_quantity || 0}</td>
                  <td className="p-1 text-center text-slate-400">{it.supplier_name || '-'}</td>
                  <td className="p-1 text-right text-slate-300 font-mono">{currency} {(it.estimated_cost || 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-700">
                <td colSpan={5} className="p-1 text-right font-bold text-slate-300">Grand Total:</td>
                <td className="p-1 text-right font-bold font-mono text-brand">{currency} {po.grand_total.toLocaleString()}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
      {po.notes && <p className="text-[10px] text-slate-500 italic mt-1">{po.notes}</p>}
    </div>
  );
}

// SHARED COMPONENTS
// ============================================================
function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full my-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 cursor-pointer"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">{label}</label>{children}</div>;
}

// ============================================================
// REORDER DRAFTS VIEW — shows auto-generated reorder drafts
// for owner review/approval
// ============================================================
export function ReorderDraftsView() {
  const [drafts, setDrafts] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  // ISSUE B FIX: Editable quantities for reorder drafts
  const [editedItems, setEditedItems] = useState<Record<string, { reorder_level?: number; suggested_quantity?: number }>>({});
  const profile = getProfile();
  const currency = profile.currency || 'PKR';

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDrafts(getAutoReorderDrafts());
  }, []);

  const handleApprove = (id: string) => {
    if (!confirm('Is reorder draft ko approve karein? Items purchase-order mein add ho jayenge.')) return;
    approveReorderDraft(id);
    setDrafts(getAutoReorderDrafts());
    alert('✅ Reorder draft approved! Purchase order banaya gaya.');
  };

  const handleDismiss = (id: string) => {
    if (!confirm('Is reorder draft ko dismiss karein?')) return;
    dismissReorderDraft(id);
    setDrafts(getAutoReorderDrafts());
  };

  const pendingDrafts = drafts.filter(d => d.status === 'pending-review');
  const reviewedDrafts = drafts.filter(d => d.status !== 'pending-review');

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h2 className="text-lg font-bold text-slate-200">Reorder Drafts (Auto-Generated)</h2>
        <p className="text-xs text-slate-400">System ne low-stock medicines ke liye auto-drafts banaye hain. Review karke approve ya dismiss karein.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Pending Review</span>
          <span className="text-lg font-bold text-amber-400 font-mono">{pendingDrafts.length}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Approved</span>
          <span className="text-lg font-bold text-brand font-mono">{drafts.filter(d => d.status === 'approved').length}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Dismissed</span>
          <span className="text-lg font-bold text-slate-500 font-mono">{drafts.filter(d => d.status === 'dismissed').length}</span>
        </div>
      </div>

      {pendingDrafts.length === 0 && reviewedDrafts.length === 0 ? (
        <div className="immersive-card rounded-xl p-8 text-center">
          <Package className="h-12 w-12 text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-slate-400">Abhi koi reorder draft nahi hai.</p>
          <p className="text-[10px] text-slate-500 mt-1">Low-stock medicines hone par system automatically draft banayega (login pe check hota hai).</p>
        </div>
      ) : (
        <>
          {/* Pending Drafts */}
          {pendingDrafts.map(draft => (
            <div key={draft.id} className="immersive-card rounded-xl p-5 border-amber-500/30">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-200">
                    Draft #{draft.id.substring(0, 8)} — {draft.items.length} items
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    Generated: {new Date(draft.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApprove(draft.id)}
                    className="glow-btn px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    ✓ Approve
                  </button>
                  <button
                    onClick={() => handleDismiss(draft.id)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    ✕ Dismiss
                  </button>
                  <button
                    onClick={() => setExpandedId(expandedId === draft.id ? null : draft.id)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    {expandedId === draft.id ? '▲ Hide' : '▼ Details'}
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center bg-slate-950/60 rounded-lg p-3">
                <span className="text-xs text-slate-400">Grand Total:</span>
                <span className="text-lg font-bold text-amber-400 font-mono">{currency} {draft.grand_total.toLocaleString()}</span>
              </div>
              {expandedId === draft.id && (
                <div className="mt-3 overflow-x-auto max-h-64 overflow-y-auto">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-slate-950">
                      <tr className="text-left text-[10px] text-slate-400 uppercase font-mono border-b border-slate-800">
                        <th className="p-2">Medicine</th>
                        <th className="p-2 text-right">Current Stock</th>
                        <th className="p-2 text-right">Reorder Level</th>
                        <th className="p-2 text-right">Suggested Qty</th>
                        <th className="p-2 text-right">Est. Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {draft.items.map((item: any, i: number) => {
                        const editKey = `${draft.id}-${i}`;
                        const edit = editedItems[editKey] || {};
                        const displayReorder = edit.reorder_level !== undefined ? edit.reorder_level : item.reorder_level;
                        const displayQty = edit.suggested_quantity !== undefined ? edit.suggested_quantity : item.suggested_quantity;
                        const displayCost = displayQty * item.purchase_price;
                        return (
                        <tr key={i} className="border-b border-slate-800/50">
                          <td className="p-2 text-slate-200">{item.medicine_name}</td>
                          <td className="p-2 text-right font-mono text-red-400">{item.current_stock}</td>
                          <td className="p-2 text-right">
                            <input
                              type="number"
                              value={displayReorder}
                              onChange={e => {
                                const val = Math.max(0, Number(e.target.value));
                                setEditedItems(prev => ({ ...prev, [editKey]: { ...prev[editKey], reorder_level: val } }));
                              }}
                              className="w-16 bg-slate-950 border border-slate-700 text-slate-300 text-right p-1 rounded text-xs font-mono focus:outline-none focus:border-brand"
                            />
                          </td>
                          <td className="p-2 text-right">
                            <input
                              type="number"
                              value={displayQty}
                              onChange={e => {
                                const val = Math.max(0, Number(e.target.value));
                                setEditedItems(prev => ({ ...prev, [editKey]: { ...prev[editKey], suggested_quantity: val } }));
                              }}
                              className="w-20 bg-slate-950 border border-slate-700 text-amber-400 text-right p-1 rounded text-xs font-mono focus:outline-none focus:border-brand"
                            />
                          </td>
                          <td className="p-2 text-right font-mono text-slate-300">{currency} {displayCost.toLocaleString()}</td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}

          {/* Reviewed Drafts (collapsed) */}
          {reviewedDrafts.length > 0 && (
            <div className="immersive-card rounded-xl p-4">
              <h3 className="text-xs font-semibold text-slate-400 mb-2">Reviewed Drafts ({reviewedDrafts.length})</h3>
              {reviewedDrafts.map(draft => (
                <div key={draft.id} className="flex justify-between items-center py-2 border-b border-slate-800/50 text-xs">
                  <span className="text-slate-300">Draft #{draft.id.substring(0, 8)}</span>
                  <span className="text-slate-500">{draft.items.length} items · {currency} {draft.grand_total.toLocaleString()}</span>
                  <span className={`font-bold ${draft.status === 'approved' ? 'text-brand' : 'text-slate-500'}`}>
                    {draft.status === 'approved' ? '✓ Approved' : '✕ Dismissed'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ============================================================
// MODULE 3: Substitute Admin Panel (Owner/Manager only)
// View raw margins, manage overrides (pin/hide/weight), view audit logs
// ============================================================
export function SubstituteAdminView() {
  const [overrides, setOverrides] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newOverride, setNewOverride] = useState({ medicine_id: '', medicine_name: '', override_type: 'pin_top', override_value: '' });
  const [searchMed, setSearchMed] = useState('');
  const profile = getProfile();
  const currency = profile.currency || 'PKR';

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = sessionStorage.getItem('po_session_token');
      const [ovRes, logRes] = await Promise.all([
        authFetch('/api/pharma/substitute-switcher/overrides'),
        authFetch('/api/pharma/substitute-switcher?days=30'),
      ]);
      const ovJson = await ovRes.json();
      const logJson = await logRes.json();
      if (ovJson.success) setOverrides(ovJson.overrides);
      if (logJson.success) setLogs(logJson.logs);
    } catch (err) {
      console.error('SubstituteAdmin fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddOverride = async () => {
    if (!newOverride.medicine_id || !newOverride.medicine_name) {
      alert('Medicine select karein');
      return;
    }
    try {
      const token = sessionStorage.getItem('po_session_token');
      const res = await authFetch('/api/pharma/substitute-switcher/overrides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOverride),
      });
      const json = await res.json();
      if (json.success) {
        setShowAddForm(false);
        setNewOverride({ medicine_id: '', medicine_name: '', override_type: 'pin_top', override_value: '' });
        fetchData();
      } else {
        alert(json.error || 'Failed to add override');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteOverride = async (id: string) => {
    if (!confirm('Is override ko remove karein?')) return;
    try {
      await authFetch(`/api/pharma/substitute-switcher/overrides?id=${id}`, { method: 'DELETE' });
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Search medicines for the add-override form
  const meds = getMedicines();
  const filteredMeds = searchMed ? meds.filter(m => 
    m.name.toLowerCase().includes(searchMed.toLowerCase()) ||
    (m.generic_name || '').toLowerCase().includes(searchMed.toLowerCase())
  ).slice(0, 10) : [];

  // Stats from logs
  const totalSearches = logs.length;
  const totalSubstitutesShown = logs.reduce((sum, l) => sum + l.substitutes_returned, 0);
  const topPicks = logs.filter(l => l.top_recommendation_id).length;

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Substitute Switcher — Admin Panel</h2>
          <p className="text-xs text-slate-400">Raw margins, override controls, and audit logs</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Override
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Searches (30d)</span>
          <span className="text-lg font-bold text-brand font-mono">{totalSearches}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Substitutes Shown</span>
          <span className="text-lg font-bold text-slate-200 font-mono">{totalSubstitutesShown}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Top Picks Recommended</span>
          <span className="text-lg font-bold text-amber-400 font-mono">{topPicks}</span>
        </div>
      </div>

      {/* Add Override Form */}
      {showAddForm && (
        <div className="immersive-card rounded-xl p-4 border-brand/30">
          <h3 className="text-sm font-bold text-slate-200 mb-3">Add Override</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Search Medicine</label>
              <input
                type="text"
                value={searchMed}
                onChange={e => setSearchMed(e.target.value)}
                placeholder="Type medicine name..."
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-sm focus:outline-none focus:border-brand"
              />
              {filteredMeds.length > 0 && (
                <div className="mt-1 max-h-40 overflow-y-auto bg-slate-950 border border-slate-800 rounded">
                  {filteredMeds.map(m => (
                    <button
                      key={m.id}
                      onClick={() => {
                        setNewOverride({ ...newOverride, medicine_id: m.id, medicine_name: m.name });
                        setSearchMed(m.name);
                      }}
                      className="w-full text-left p-2 hover:bg-slate-800 text-xs text-slate-200 cursor-pointer"
                    >
                      {m.name} <span className="text-slate-500">({m.generic_name} {m.strength})</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Override Type</label>
              <select
                value={newOverride.override_type}
                onChange={e => setNewOverride({ ...newOverride, override_type: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-sm focus:outline-none focus:border-brand"
              >
                <option value="pin_top">📌 Pin to Top (always show first)</option>
                <option value="hide">🚫 Hide (never show as substitute)</option>
                <option value="weight_adjust">⚖️ Weight Adjust (multiply margin for sorting)</option>
              </select>
            </div>
            {newOverride.override_type === 'weight_adjust' && (
              <div>
                <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Weight Multiplier (e.g., 1.5 = 50% boost)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={newOverride.override_value}
                  onChange={e => setNewOverride({ ...newOverride, override_value: e.target.value })}
                  placeholder="1.5"
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-sm focus:outline-none focus:border-brand"
                />
              </div>
            )}
            <div className="flex gap-2">
              <button
                onClick={handleAddOverride}
                className="flex-1 glow-btn py-2 rounded-lg text-xs font-bold cursor-pointer"
              >
                Add Override
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Overrides */}
      <div className="immersive-card rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-3">Active Overrides ({overrides.length})</h3>
        {overrides.length === 0 ? (
          <p className="text-center py-6 text-slate-500 text-xs">Koi active override nahi hai.</p>
        ) : (
          <div className="space-y-2">
            {overrides.map(o => (
              <div key={o.id} className="flex justify-between items-center bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
                <div>
                  <p className="text-sm font-semibold text-slate-200">{o.medicine_name}</p>
                  <p className="text-[10px] text-slate-500">
                    {o.override_type === 'pin_top' ? '📌 Pin to Top' : o.override_type === 'hide' ? '🚫 Hidden' : `⚖️ Weight: ${o.override_value}x`}
                    {' · '}Added by {o.created_by} · {new Date(o.created_at).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteOverride(o.id)}
                  className="text-red-400 hover:text-red-300 text-xs font-semibold cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audit Logs */}
      <div className="immersive-card rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-3">Search Audit Log (Last 30 Days)</h3>
        {logs.length === 0 ? (
          <p className="text-center py-6 text-slate-500 text-xs">Abhi koi substitute search nahi hui.</p>
        ) : (
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-slate-950 z-10">
                <tr className="text-left text-[10px] text-slate-400 uppercase font-mono border-b border-slate-800">
                  <th className="p-2">Time</th>
                  <th className="p-2">Searched</th>
                  <th className="p-2">Generic</th>
                  <th className="p-2 text-right">Subs</th>
                  <th className="p-2">By</th>
                </tr>
              </thead>
              <tbody>
                {logs.map(l => (
                  <tr key={l.id} className="border-b border-slate-800/50">
                    <td className="p-2 text-slate-500">{new Date(l.searched_at).toLocaleString()}</td>
                    <td className="p-2 text-slate-200">{l.searched_medicine_name}</td>
                    <td className="p-2 text-slate-400">{l.searched_generic} {l.searched_strength}</td>
                    <td className="p-2 text-right font-mono text-brand">{l.substitutes_returned}</td>
                    <td className="p-2 text-slate-400">{l.seller_role}{l.seller_name ? ` (${l.seller_name})` : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// PURCHASE ORDERS VIEW — list, detail, print, status tracking
// ============================================================
export function PurchaseOrdersView() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const profile = getProfile();
  const currency = profile.currency || 'PKR';

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = sessionStorage.getItem('po_session_token');
      const acctId = localStorage.getItem('po_active_account');
      const res = await fetch(`/api/pharma/purchase-orders?account_id=${acctId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const json = await res.json();
      if (json.success) setOrders(json.orders);
    } catch (err) {
      console.error('PO fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const token = sessionStorage.getItem('po_session_token');
      await fetch('/api/pharma/purchase-orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ id, status: newStatus }),
      });
      fetchOrders();
    } catch (err) {
      console.error('Status update error:', err);
    }
  };

  const handlePrint = (order: any) => {
    const printWin = window.open('', '_blank', 'width=800,height=600');
    if (!printWin) return;
    const items = Array.isArray(order.items) ? order.items : JSON.parse(order.items || '[]');
    printWin.document.write(`
      <html><head><title>Purchase Order - ${order.id.substring(0, 8)}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; max-width: 700px; margin: 0 auto; }
        h1 { color: #02c39a; border-bottom: 2px solid #02c39a; padding-bottom: 10px; }
        .header { display: flex; justify-content: space-between; margin-bottom: 20px; }
        .info { background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th { background: #02c39a; color: white; padding: 10px; text-align: left; }
        td { padding: 10px; border-bottom: 1px solid #ddd; }
        .total { text-align: right; font-size: 18px; font-weight: bold; margin-top: 10px; }
        .status { display: inline-block; padding: 5px 15px; border-radius: 20px; font-weight: bold; }
      </style></head><body>
      <h1>Purchase Order</h1>
      <div class="header">
        <div>
          <strong>${profile.pharmacy_name || 'Pharmacy'}</strong><br/>
          ${profile.address || ''} ${profile.city || ''}<br/>
          ${profile.phone || ''}
        </div>
        <div style="text-align: right;">
          <strong>PO ID:</strong> ${order.id.substring(0, 12)}<br/>
          <strong>Date:</strong> ${order.po_date}<br/>
          <strong>Expected Delivery:</strong> ${order.expected_delivery_date}<br/>
          <span class="status" style="background: ${order.status === 'received' ? '#d4edda' : order.status === 'ordered' ? '#cce5ff' : '#fff3cd'}; color: ${order.status === 'received' ? '#155724' : order.status === 'ordered' ? '#004085' : '#856404'};">
            ${order.status.toUpperCase()}
          </span>
        </div>
      </div>
      <table>
        <thead><tr><th>#</th><th>Medicine</th><th>Qty</th><th>Unit Cost</th><th>Total</th></tr></thead>
        <tbody>
          ${items.map((item: any, i: number) => `
            <tr>
              <td>${i + 1}</td>
              <td>${item.medicine_name}</td>
              <td>${item.suggested_quantity || item.quantity || 0}</td>
              <td>${currency} ${item.purchase_price || item.unit_price || 0}</td>
              <td>${currency} ${item.estimated_cost || item.total || 0}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div class="total">Grand Total: ${currency} ${order.grand_total.toLocaleString()}</div>
      ${order.notes ? `<p style="margin-top: 20px; color: #666;"><strong>Notes:</strong> ${order.notes}</p>` : ''}
      <p style="margin-top: 30px; text-align: center; color: #999; font-size: 12px;">
        Generated by PharmaOS on ${new Date().toLocaleString()}
      </p>
      </body></html>
    `);
    printWin.document.close();
    setTimeout(() => printWin.print(), 500);
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  const statusColors: Record<string, string> = {
    'pending-delivery': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    'ordered': 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    'received': 'bg-brand/10 text-brand border-brand/20',
    'cancelled': 'bg-red-500/10 text-red-400 border-red-500/20',
  };

  // Stats
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending-delivery').length,
    ordered: orders.filter(o => o.status === 'ordered').length,
    received: orders.filter(o => o.status === 'received').length,
    totalValue: orders.filter(o => o.status !== 'cancelled').reduce((sum, o) => sum + o.grand_total, 0),
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h2 className="text-lg font-bold text-slate-200">Purchase Orders</h2>
        <p className="text-xs text-slate-400">Approved reorder drafts → trackable POs with status management</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="immersive-card p-3 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Total POs</span>
          <span className="text-lg font-bold text-slate-200 font-mono">{stats.total}</span>
        </div>
        <div className="immersive-card p-3 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Pending</span>
          <span className="text-lg font-bold text-amber-400 font-mono">{stats.pending}</span>
        </div>
        <div className="immersive-card p-3 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Ordered</span>
          <span className="text-lg font-bold text-sky-400 font-mono">{stats.ordered}</span>
        </div>
        <div className="immersive-card p-3 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Received</span>
          <span className="text-lg font-bold text-brand font-mono">{stats.received}</span>
        </div>
        <div className="immersive-card p-3 rounded-xl">
          <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Value</span>
          <span className="text-lg font-bold text-slate-200 font-mono">{currency} {stats.totalValue.toLocaleString()}</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'pending-delivery', 'ordered', 'received', 'cancelled'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              filter === s
                ? 'bg-brand text-[#050a15]'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
            }`}
          >
            {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')}
            {s !== 'all' && ` (${orders.filter(o => o.status === s).length})`}
          </button>
        ))}
      </div>

      {/* PO List */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 text-brand animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-400">Purchase orders load ho rahe hain...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="immersive-card rounded-xl p-8 text-center">
          <Package className="h-12 w-12 text-slate-600 mx-auto mb-3" />
          <p className="text-sm text-slate-400">Abhi koi purchase order nahi hai.</p>
          <p className="text-[10px] text-slate-500 mt-1">Reorder Drafts page se draft approve karne par yahan PO automatically ban jayega.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(order => {
            const items = Array.isArray(order.items) ? order.items : JSON.parse(order.items || '[]');
            const isExpanded = expandedId === order.id;
            return (
              <div key={order.id} className="immersive-card rounded-xl p-4">
                {/* PO Header */}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-sm font-bold text-slate-200">PO #{order.id.substring(0, 10)}</p>
                    <p className="text-[10px] text-slate-500">
                      Date: {order.po_date} · Expected: {order.expected_delivery_date}
                      <br />
                      {items.length} items · {currency} {order.grand_total.toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusColors[order.status] || statusColors['pending-delivery']}`}>
                      {order.status.toUpperCase().replace('-', ' ')}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : order.id)}
                    className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                  >
                    {isExpanded ? '▲ Hide Items' : '▼ View Items'}
                  </button>
                  <button
                    onClick={() => handlePrint(order)}
                    className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg font-semibold cursor-pointer flex items-center gap-1"
                  >
                    <Printer className="h-3 w-3" /> Print
                  </button>
                  {order.status === 'pending-delivery' && (
                    <button
                      onClick={() => handleStatusChange(order.id, 'ordered')}
                      className="text-[10px] bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 border border-sky-500/30 px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                    >
                      ✓ Mark as Ordered
                    </button>
                  )}
                  {order.status === 'ordered' && (
                    <button
                      onClick={() => handleStatusChange(order.id, 'received')}
                      className="text-[10px] bg-brand/15 hover:bg-brand/25 text-brand border border-brand/30 px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                    >
                      ✓ Mark as Received
                    </button>
                  )}
                  {order.status !== 'received' && order.status !== 'cancelled' && (
                    <button
                      onClick={() => handleStatusChange(order.id, 'cancelled')}
                      className="text-[10px] bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                    >
                      ✕ Cancel
                    </button>
                  )}
                </div>

                {/* Expanded Items */}
                {isExpanded && (
                  <div className="mt-3 overflow-x-auto max-h-64 overflow-y-auto">
                    <table className="w-full text-xs">
                      <thead className="sticky top-0 bg-slate-950 z-10">
                        <tr className="text-left text-[10px] text-slate-400 uppercase font-mono border-b border-slate-800">
                          <th className="p-2">#</th>
                          <th className="p-2">Medicine</th>
                          <th className="p-2 text-right">Qty</th>
                          <th className="p-2 text-right">Unit Cost</th>
                          <th className="p-2 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item: any, i: number) => (
                          <tr key={i} className="border-b border-slate-800/50">
                            <td className="p-2 text-slate-500">{i + 1}</td>
                            <td className="p-2 text-slate-200">{item.medicine_name}</td>
                            <td className="p-2 text-right font-mono text-amber-400">{item.suggested_quantity || item.quantity || 0}</td>
                            <td className="p-2 text-right font-mono text-slate-400">{currency} {item.purchase_price || item.unit_price || 0}</td>
                            <td className="p-2 text-right font-mono text-slate-300">{currency} {item.estimated_cost || item.total || 0}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {order.notes && (
                  <p className="text-[10px] text-slate-500 mt-2 italic">{order.notes}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
