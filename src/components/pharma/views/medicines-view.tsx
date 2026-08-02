'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Search, Plus, Edit, Trash2, Package, Filter, X,
  AlertTriangle, CheckCircle, Pill, DollarSign, Boxes,
  Sparkles, Loader2
} from 'lucide-react';
import { getMedicinesForActiveBranch as getMedicines, saveMedicines, updateMedicinePrices, adjustMedicineStock, getInventorySummaryForActiveBranch as getInventorySummary, invalidateBranchMedsCache } from '@/lib/pharma/store';
import { getProfile } from '@/lib/pharma/store';
import { logAuditEvent } from '@/lib/pharma/security';
import { authFetch } from '@/lib/pharma/api-client';
import { fuzzySearch } from '@/lib/pharma/fuzzy-search';
import { formatDisplay } from '@/lib/pharma/date-utils';
import { MedicineIcon } from '@/lib/pharma/medicine-icons';
import { DatePicker } from '@/components/pharma/date-picker';
import type { Medicine, MedicineCategory, DosageForm, PackUnit } from '@/lib/pharma/types';

const CATEGORIES: MedicineCategory[] = ['Antibiotic', 'Painkiller', 'Cardiac', 'Diabetes', 'Dermatology', 'Gastro', 'Respiratory', 'Neurology', 'Ophthalmic', 'Vitamins', 'Antifungal', 'Antiviral', 'Hormonal', 'Other'];
const DOSAGE_FORMS: DosageForm[] = ['Tablet', 'Syrup', 'Injection', 'Capsule', 'Cream', 'Drop', 'Ointment', 'Powder', 'Inhaler', 'Suppository'];
const PACK_UNITS: PackUnit[] = ['Strip', 'Bottle', 'Vial', 'Tube', 'Box', 'Sachet', 'Ampoule'];

const emptyMed: Omit<Medicine, 'id'> = {
  name: '', generic_name: '', brand: '', category: 'Other', sub_category: '',
  manufacturer: '', dosage_form: 'Tablet', strength: '', pack_size: 10, unit: 'Strip',
  purchase_price: 0, sale_price: 0, mrp: 0, tax_percentage: 0, reorder_level: 10,
  is_prescription_required: false, is_controlled_substance: false, storage_conditions: '',
  total_stock: 0, nearest_expiry: '', status: 'active', barcode: ''
};

export function MedicinesView() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [formData, setFormData] = useState<Omit<Medicine, 'id'>>(emptyMed);
  const [estimating, setEstimating] = useState(false);
  const [priceModal, setPriceModal] = useState<any[] | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 50;

  useEffect(() => {
    setMedicines(getMedicines());
    // PERF: Throttle focus-refresh to avoid re-cloning 23K medicines on
    // every window focus (was causing freezes when switching tabs rapidly).
    // Only refresh if >5 seconds since last refresh.
    let lastRefresh = Date.now();
    const handleFocus = () => {
      if (Date.now() - lastRefresh < 5000) return; // throttle: max 1 refresh per 5s
      lastRefresh = Date.now();
      invalidateBranchMedsCache();
      setMedicines(getMedicines());
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  // Debounce search query for fuzzy search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // AI Price Estimator — for medicines with blank/zero prices
  const handleEstimatePrices = async () => {
    const blankPriceMeds = medicines.filter(m => m.sale_price === 0 || m.mrp === 0);
    if (blankPriceMeds.length === 0) {
      alert('✅ Sab medicines ki prices already set hain!');
      return;
    }
    setEstimating(true);
    try {
      // BUG 2 FIX: authFetch already has a 50s timeout (AI_REQUEST_TIMEOUT_MS).
      // If the server doesn't respond in 50s, authFetch throws a clean error.
      const res = await authFetch('/api/pharma/price-estimator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medicines: blankPriceMeds }),
      });
      // BUG 2 FIX: Guard against HTML error pages (gateway 502/504) before
      // attempting JSON parse — prevents "Unexpected token <" crash that
      // caused infinite loading + JSON parsing error.
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await res.text();
        if (res.status === 502 || res.status === 504 || text.includes('502 Bad Gateway') || text.includes('504 Gateway Time-out')) {
          throw new Error('Server timeout — AI service load par hai. Thodi der baad try karein.');
        }
        throw new Error(`Server error (${res.status}). AI service temporarily unavailable. Thodi der baad try karein.`);
      }
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      setPriceModal(json.estimates);
    } catch (err: any) {
      // BUG 2 FIX: User-friendly error messages instead of raw technical errors
      const msg = err.message || '';
      if (msg.includes('timed out') || msg.includes('timeout')) {
        alert('⏱️ AI service timeout. Prices estimate nahi ho saka. Thodi der baad try karein — ager masla jari rahe to kam medicines select karke retry karein.');
      } else if (msg.includes('Network error') || msg.includes('Failed to fetch')) {
        alert('📡 Network error. Internet connection check karein aur dobara try karein.');
      } else {
        alert('AI error: ' + msg);
      }
    } finally {
      setEstimating(false);
    }
  };

  const handleAcceptPrices = () => {
    if (!priceModal) return;
    updateMedicinePrices(priceModal);
    setMedicines([...getMedicines()]);
    setPriceModal(null);
    alert(`✅ ${priceModal.length} medicines ki prices AI se update ho gayi!`);
  };

  const filteredMeds = useMemo(() => {
    const q = debouncedQuery.trim();
    const preFiltered = medicines.filter(m => {
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
      if (groupFilter !== 'all') {
        // groupFilter is a sub_category group; '' means "General Medicines" (no sub_category)
        if (groupFilter === '__general__') {
          if (m.sub_category) return false;
        } else if (m.sub_category !== groupFilter) return false;
      }
      if (stockFilter === 'low' && m.total_stock > m.reorder_level) return false;
      if (stockFilter === 'out' && m.total_stock !== 0) return false;
      return true;
    });
    if (!q) return preFiltered;
    // ============================================================
    // ⚠️ CRITICAL: DO NOT MODIFY search logic below without running test-suite
    // (see scripts/verify-formulary-search.js). Broken 5+ times previously.
    // ============================================================
    // ROOT CAUSE: When CSV has "Zyloric 100mg" and it fuzzy-matches
    // to catalog "Zyloric", inventory is saved under "Zyloric".
    // But Formulary search for "Zyloric 100mg" fails because
    // fuzzySearch doesn't rank "Zyloric" high enough for that query.
    //
    // FIX: 3-layer search strategy (DO NOT REMOVE — 2026-08-01):
    //   To verify: node scripts/verify-formulary-search.js test-data.json
    //   1. Exact/startsWith matches (highest priority)
    //   2. Word-level contains matches (e.g., "zyloric" in query matches "Zyloric")
    //   3. Fuzzy search for remaining matches
    // ============================================================
    const qNorm = q.toLowerCase().trim();
    const qWords = qNorm.split(/\s+/).filter(w => w.length >= 2);

    // Step 1: Exact/startsWith matches
    const exactMatches = preFiltered.filter(m => {
      const name = m.name.toLowerCase();
      return name === qNorm ||
             name.startsWith(qNorm + ' ') ||
             name.startsWith(qNorm) ||
             qNorm.startsWith(name + ' ') ||
             qNorm.startsWith(name);
    });
    const exactIds = new Set(exactMatches.map(m => m.id));

    // Step 2: Word-level contains matches (KEY FIX for fuzzy-match items)
    // e.g., query "Zyloric 100mg" → word "zyloric" → matches "Zyloric" in catalog
    const wordMatches = preFiltered.filter(m => {
      if (exactIds.has(m.id)) return false;
      const name = m.name.toLowerCase();
      const generic = (m.generic_name || '').toLowerCase();
      const brand = (m.brand || '').toLowerCase();
      // Check if ANY word from query is contained in name/generic/brand
      return qWords.some(word =>
        name.includes(word) ||
        generic.includes(word) ||
        brand.includes(word)
      );
    });
    const wordIds = new Set(wordMatches.map(m => m.id));

    // Step 3: Fuzzy search for remaining matches
    const results = fuzzySearch(preFiltered, q, [
      { field: (m: Medicine) => m.name, weight: 1, name: 'name' },
      { field: (m: Medicine) => m.generic_name || '', weight: 2, name: 'generic' },
      { field: (m: Medicine) => m.brand || '', weight: 2, name: 'brand' },
      { field: (m: Medicine) => m.manufacturer || '', weight: 3, name: 'manufacturer' },
      { field: (m: Medicine) => m.sub_category || '', weight: 4, name: 'group' },
    ], 200);

    // Step 4: Merge — exact first, word matches second, fuzzy third (all deduped)
    const fuzzyItems = results.map(r => r.item).filter(m =>
      !exactIds.has(m.id) && !wordIds.has(m.id)
    );
    return [...exactMatches, ...wordMatches, ...fuzzyItems];
  }, [medicines, debouncedQuery, categoryFilter, groupFilter, stockFilter]);

  // Build dynamic list of product groups (sub_categories) for the Group filter
  const productGroups = useMemo(() => {
    const set = new Set<string>();
    medicines.forEach(m => { if (m.sub_category) set.add(m.sub_category); });
    // Sort with main groups first, then sub-groups
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [medicines]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, debouncedQuery, categoryFilter, groupFilter, stockFilter]);

  // Pagination — only render current page items
  const totalPages = Math.ceil(filteredMeds.length / PAGE_SIZE);
  const paginatedMeds = filteredMeds.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const stats = useMemo(() => {
    // CRITICAL: Use shared getInventorySummary() — only counts actively stocked medicines.
    const invSummary = getInventorySummary();
    return {
      total: medicines.length,
      lowStock: invSummary.low_stock,
      outOfStock: invSummary.out_of_stock,
      totalValue: invSummary.total_inventory_value,
    };
  }, [medicines]);

  const profile = getProfile();
  const currency = profile.currency || 'PKR';

  const handleOpenAdd = () => {
    setEditingMed(null);
    setFormData(emptyMed);
    setShowForm(true);
  };

  const handleOpenEdit = (med: Medicine) => {
    setEditingMed(med);
    const { id, ...rest } = med;
    setFormData(rest);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      alert('Medicine name is required');
      return;
    }
    if (!formData.generic_name?.trim()) {
      alert('Generic name is required — ye Substitute-Switcher ke liye zaroori hai');
      return;
    }
    const meds = getMedicines();
    if (editingMed) {
      const idx = meds.findIndex(m => m.id === editingMed.id);
      if (idx !== -1) {
        meds[idx] = { ...formData, id: editingMed.id };
      }
    } else {
      meds.push({ ...formData, id: `med-${Date.now().toString(36)}` });
    }
    saveMedicines(meds);
    setMedicines([...meds]);
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this medicine? This cannot be undone.')) return;
    const meds = getMedicines().filter(m => m.id !== id);
    saveMedicines(meds);
    setMedicines([...meds]);
  };

  const handleStockAdjust = (id: string, delta: number) => {
    adjustMedicineStock(id, delta, `Manual stock adjustment via Formulary (+${delta})`);
    setMedicines([...getMedicines()]);
  };

  // Inline price edit — directly update sale_price in the table
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState('');
  const [tempStock, setTempStock] = useState('');

  const handlePriceEdit = (med: Medicine) => {
    setEditingPriceId(med.id);
    setTempPrice(String(med.sale_price || 0));
  };

  const handlePriceSave = (id: string) => {
    const newPrice = Number(tempPrice) || 0;
    const meds = getMedicines();
    const idx = meds.findIndex(m => m.id === id);
    if (idx !== -1) {
      const oldPrice = meds[idx].sale_price;
      meds[idx].sale_price = newPrice;
      if (meds[idx].mrp === 0 || meds[idx].mrp < newPrice) {
        meds[idx].mrp = newPrice;
      }
      saveMedicines(meds);
      setMedicines([...meds]);

      // Audit log the price change
      logAuditEvent({
        actor_id: 'system',
        actor_name: 'store_owner',
        actor_role: 'owner',
        action: 'PRICE_EDIT',
        entity_type: 'medicine',
        entity_id: id,
        entity_name: meds[idx].name,
        old_value: { sale_price: oldPrice },
        new_value: { sale_price: newPrice },
        notes: 'Inline price edit from Formulary table',
      });
    }
    setEditingPriceId(null);
  };

  const handleStockEdit = (med: Medicine) => {
    setEditingStockId(med.id);
    setTempStock(String(med.total_stock || 0));
  };

  const handleStockSave = (id: string) => {
    const newStock = Math.max(0, Number(tempStock) || 0);
    const meds = getMedicines();
    const idx = meds.findIndex(m => m.id === id);
    if (idx !== -1) {
      const oldStock = meds[idx].total_stock;
      meds[idx].total_stock = newStock;
      saveMedicines(meds);
      setMedicines([...meds]);

      logAuditEvent({
        actor_id: 'system',
        actor_name: 'store_owner',
        actor_role: 'owner',
        action: 'STOCK_ADJUST',
        entity_type: 'medicine',
        entity_id: id,
        entity_name: meds[idx].name,
        old_value: oldStock,
        new_value: newStock,
        notes: 'Inline stock edit from Formulary table',
      });
    }
    setEditingStockId(null);
  };

  return (
    <div className="space-y-4 animate-fade-in">

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="immersive-card p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Medicines</span>
            <span className="text-lg font-bold text-slate-100 font-mono">{stats.total}</span>
          </div>
          <Package className="h-5 w-5 text-brand" />
        </div>
        <div className="immersive-card p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Low Stock</span>
            <span className="text-lg font-bold text-amber-400 font-mono">{stats.lowStock}</span>
          </div>
          <AlertTriangle className="h-5 w-5 text-amber-400" />
        </div>
        <div className="immersive-card p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Out of Stock</span>
            <span className="text-lg font-bold text-red-400 font-mono">{stats.outOfStock}</span>
          </div>
          <X className="h-5 w-5 text-red-400" />
        </div>
        <div className="immersive-card p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Stock Value</span>
            <span className="text-lg font-bold text-brand font-mono">{currency} {stats.totalValue.toLocaleString()}</span>
          </div>
          <DollarSign className="h-5 w-5 text-brand" />
        </div>
      </div>

      {/* Toolbar */}
      <div className="immersive-card rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search medicines..."
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 pl-10 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:border-brand"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <select
            className="bg-slate-950 border border-slate-800 text-slate-100 px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-brand cursor-pointer"
            value={groupFilter}
            onChange={e => setGroupFilter(e.target.value)}
          >
            <option value="all">All Groups</option>
            {productGroups.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
          <select
            className="bg-slate-950 border border-slate-800 text-slate-100 px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-brand cursor-pointer"
            value={stockFilter}
            onChange={e => setStockFilter(e.target.value as any)}
          >
            <option value="all">All Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
          <button
            onClick={handleEstimatePrices}
            disabled={estimating}
            className="bg-brand/10 border border-brand/30 text-brand hover:bg-brand/20 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-all disabled:opacity-50"
            title="AI se medicines ki khaali prices automatically bharein"
          >
            {estimating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {estimating ? 'AI...' : 'AI Estimate Prices'}
          </button>
          <button
            onClick={handleOpenAdd}
            className="glow-btn px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4" /> Add Medicine
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="immersive-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3 hidden md:table-cell">Group</th>
                <th className="text-left p-3 hidden lg:table-cell">Manufacturer</th>
                <th className="text-right p-3">Price</th>
                <th className="text-center p-3">Stock</th>
                <th className="text-center p-3 hidden sm:table-cell">Expiry</th>
                <th className="text-center p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedMeds.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    <Pill className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    No medicines found
                  </td>
                </tr>
              ) : (
                paginatedMeds.map(med => (
                  <tr key={med.id} className="border-b border-slate-800/30 hover:bg-slate-900/30 transition-colors">
                    <td className="p-3">
                      <div className="flex items-start gap-2">
                        <MedicineIcon name={med.name} category={med.icon_category} className="h-5 w-5 flex-shrink-0 text-brand mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-slate-200">
                            {med.name}{med.strength ? ` ${med.strength}` : ''}
                            {(med.units_per_pack || med.pack_size) && Number(med.units_per_pack || med.pack_size) > 1 && (
                              <span className="ml-1.5 text-[8px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-1 py-0.5 rounded font-bold align-middle">
                                {med.units_per_pack || med.pack_size}/pack
                              </span>
                            )}
                          </p>
                      <p className="text-[10px] text-slate-500">{med.generic_name} {med.strength && `• ${med.strength}`}</p>
                      {med.is_prescription_required && <span className="inline-block text-[8px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1 py-0.5 rounded mt-0.5 font-bold">Rx</span>}
                        </div>
                      </div>
                    </td>
                    <td className="p-3 hidden md:table-cell text-slate-300">
                      {med.sub_category ? (
                        <span className="inline-block bg-brand/10 text-brand border border-brand/20 px-1.5 py-0.5 rounded text-[10px] font-semibold">{med.sub_category}</span>
                      ) : (
                        <span className="text-slate-500 text-[10px]">General Medicine</span>
                      )}
                    </td>
                    <td className="p-3 hidden lg:table-cell text-slate-400">{med.manufacturer || '-'}</td>
                    <td className="p-3 text-right">
                      {editingPriceId === med.id ? (
                        <div className="flex items-center justify-end gap-1">
                          <input
                            type="number"
                            autoFocus
                            value={tempPrice || ''}
                            onChange={e => setTempPrice(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handlePriceSave(med.id);
                              if (e.key === 'Escape') setEditingPriceId(null);
                            }}
                            onBlur={() => handlePriceSave(med.id)}
                            className="w-20 bg-slate-950 border border-brand/40 text-brand font-mono font-bold text-right px-2 py-1 rounded text-xs focus:outline-none"
                            placeholder="0"
                          />
                        </div>
                      ) : (
                        <button
                          onClick={() => handlePriceEdit(med)}
                          className="font-bold text-brand font-mono hover:bg-brand/10 px-2 py-1 rounded cursor-pointer transition-colors"
                          title="Click to edit price"
                        >
                          {currency} {med.sale_price}
                        </button>
                      )}
                      <p className="text-[9px] text-slate-500">MRP: {currency} {med.mrp}</p>
                    </td>
                    <td className="p-3 text-center">
                      {editingStockId === med.id ? (
                        <input
                          type="number"
                          autoFocus
                          value={tempStock || ''}
                          onChange={e => setTempStock(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') handleStockSave(med.id);
                            if (e.key === 'Escape') setEditingStockId(null);
                          }}
                          onBlur={() => handleStockSave(med.id)}
                          className="w-16 bg-slate-950 border border-brand/40 text-slate-100 font-mono font-bold text-center px-2 py-1 rounded text-xs focus:outline-none"
                          placeholder="0"
                        />
                      ) : (
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => handleStockAdjust(med.id, -1)} className="bg-slate-800 hover:bg-slate-700 text-slate-300 w-5 h-5 rounded flex items-center justify-center cursor-pointer">-</button>
                          <button
                            onClick={() => handleStockEdit(med)}
                            className={`font-mono font-bold w-12 text-center px-1 py-0.5 rounded hover:bg-slate-800 cursor-pointer transition-colors ${med.total_stock === 0 ? 'text-red-400' : med.total_stock <= med.reorder_level ? 'text-amber-400' : 'text-slate-200'}`}
                            title="Click to edit stock"
                          >
                            {med.total_stock}
                          </button>
                          <button onClick={() => handleStockAdjust(med.id, 1)} className="bg-slate-800 hover:bg-slate-700 text-slate-300 w-5 h-5 rounded flex items-center justify-center cursor-pointer">+</button>
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-center hidden sm:table-cell text-slate-400 text-[10px]">{formatDisplay(med.nearest_expiry)}</td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => handleOpenEdit(med)} className="p-1.5 bg-slate-800 hover:bg-brand/20 text-slate-300 hover:text-brand rounded cursor-pointer transition-colors">
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => handleDelete(med.id)} className="p-1.5 bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 rounded cursor-pointer transition-colors">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800/50 text-xs">
            <span className="text-slate-400">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredMeds.length)} of {filteredMeds.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 bg-slate-900 border border-slate-800 text-slate-300 rounded disabled:opacity-30 cursor-pointer hover:bg-slate-800 disabled:cursor-not-allowed"
              >
                ← Prev
              </button>
              <span className="px-3 py-1.5 text-slate-400 font-mono">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 bg-slate-900 border border-slate-800 text-slate-300 rounded disabled:opacity-30 cursor-pointer hover:bg-slate-800 disabled:cursor-not-allowed"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal — rendered via portal to bypass Framer Motion transform stacking context */}
      {showForm && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-2xl w-full my-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white">{editingMed ? 'Edit Medicine' : 'Add New Medicine'}</h3>
              <button onClick={() => setShowForm(false)} className="text-slate-500 hover:text-slate-300 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
              <FormField label="Name *" full>
                <input className="form-input" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </FormField>
              <FormField label="Generic Name *">
                <input className="form-input" value={formData.generic_name} onChange={e => setFormData({...formData, generic_name: e.target.value})} placeholder="e.g. Paracetamol" required />
              </FormField>
              <FormField label="Brand">
                <input className="form-input" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} />
              </FormField>
              <FormField label="Category">
                <select className="form-input" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as MedicineCategory})}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </FormField>
              <FormField label="Dosage Form">
                <select className="form-input" value={formData.dosage_form} onChange={e => setFormData({...formData, dosage_form: e.target.value as DosageForm})}>
                  {DOSAGE_FORMS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </FormField>
              <FormField label="Strength">
                <input className="form-input" value={formData.strength} onChange={e => setFormData({...formData, strength: e.target.value})} placeholder="e.g. 500mg" />
              </FormField>
              {/* CRITICAL FIELDS — moved up for visibility (expiry + stock are most important) */}
              <FormField label="Nearest Expiry Date *">
                <DatePicker
                  value={formData.nearest_expiry || ''}
                  onChange={iso => setFormData({...formData, nearest_expiry: iso})}
                  required
                  minYear={2025}
                  maxYear={2035}
                />
              </FormField>
              <FormField label="Current Stock (packs)">
                <input type="number" className="form-input" value={formData.total_stock} onChange={e => setFormData({...formData, total_stock: Number(e.target.value)})} />
              </FormField>
              <FormField label={`Purchase Price (${currency})`}>
                <input type="number" className="form-input" value={formData.purchase_price} onChange={e => setFormData({...formData, purchase_price: Number(e.target.value)})} />
              </FormField>
              <FormField label={`Sale Price (${currency})`}>
                <input type="number" className="form-input" value={formData.sale_price} onChange={e => setFormData({...formData, sale_price: Number(e.target.value)})} />
              </FormField>
              <FormField label={`MRP (${currency})`}>
                <input type="number" className="form-input" value={formData.mrp} onChange={e => setFormData({...formData, mrp: Number(e.target.value)})} />
              </FormField>
              <FormField label="Reorder Level">
                <input type="number" className="form-input" value={formData.reorder_level} onChange={e => setFormData({...formData, reorder_level: Number(e.target.value)})} />
              </FormField>
              <FormField label="Manufacturer">
                <input className="form-input" value={formData.manufacturer} onChange={e => setFormData({...formData, manufacturer: e.target.value})} />
              </FormField>
              <FormField label="Pack Size">
                <input type="number" className="form-input" value={formData.pack_size} onChange={e => setFormData({...formData, pack_size: Number(e.target.value)})} />
              </FormField>
              <FormField label="Pack Unit">
                <select className="form-input" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value as PackUnit})}>
                  {PACK_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </FormField>
              <FormField label="Storage Conditions">
                <input className="form-input" value={formData.storage_conditions} onChange={e => setFormData({...formData, storage_conditions: e.target.value})} />
              </FormField>

              {/* BARCODE FIELD with Generate button */}
              <FormField label="Barcode (for scanner / sticker printing)">
                <div className="flex gap-2">
                  <input
                    className="form-input flex-1 font-mono"
                    value={formData.barcode || ''}
                    onChange={e => setFormData({...formData, barcode: e.target.value})}
                    placeholder="Scan or enter barcode (e.g. 8901234567890)"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      // Generate a self-contained barcode: PHRM- prefix + 10 random digits
                      // This is a simple internal code for sticker printing — NOT an official
                      // EAN/UPC. For official barcodes, use the manufacturer's provided code.
                      const code = 'PHRM' + Math.floor(1000000000 + Math.random() * 9000000000);
                      setFormData({...formData, barcode: code});
                    }}
                    className="px-3 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                    title="Generate an internal barcode code for sticker printing"
                  >
                    Generate
                  </button>
                </div>
                <p className="text-[9px] text-slate-500 mt-1">Scan karne par auto-add to cart. "Generate" se internal code banayein (sticker print ke liye).</p>
              </FormField>

              <div className="col-span-2 flex gap-4 items-center pt-2">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input type="checkbox" checked={formData.is_prescription_required} onChange={e => setFormData({...formData, is_prescription_required: e.target.checked})} className="accent-brand" />
                  Prescription Required
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input type="checkbox" checked={formData.is_controlled_substance} onChange={e => setFormData({...formData, is_controlled_substance: e.target.checked})} className="accent-brand" />
                  Controlled Substance
                </label>
              </div>
            </div>

            <div className="flex gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 glow-btn py-2.5 rounded-lg text-sm font-bold cursor-pointer">
                {editingMed ? 'Update Medicine' : 'Add Medicine'}
              </button>
              <button onClick={() => setShowForm(false)} className="px-6 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 rounded-lg text-sm font-semibold cursor-pointer">
                Cancel
              </button>
            </div>
          </div>
        </div>
      , document.body)}

      <style jsx>{`
        :global(.form-input) {
          width: 100%;
          background-color: #020617;
          border: 1px solid #1e293b;
          color: #f1f5f9;
          padding: 0.5rem 0.75rem;
          border-radius: 0.375rem;
          font-size: 0.75rem;
          outline: none;
          transition: border-color 0.2s;
        }
        :global(.form-input:focus) {
          border-color: #02c39a;
        }
      `}</style>

      {/* AI Price Estimate Modal — rendered via portal */}
      {priceModal && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-brand/30 rounded-xl p-6 max-w-2xl w-full my-8">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-brand" /> AI Price Suggestions
                </h3>
                <p className="text-xs text-slate-400">{priceModal.length} medicines ke liye AI ne prices estimate ki hain</p>
              </div>
              <button onClick={() => setPriceModal(null)} className="text-slate-500 hover:text-slate-300 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-[50vh] overflow-y-auto mb-4">
              {priceModal.map((est: any, i: number) => {
                const med = medicines.find(m => m.id === est.id);
                return (
                  <div key={i} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 flex justify-between items-center">
                    <div>
                      <p className="text-xs font-semibold text-slate-200">{med?.name || 'Unknown'}</p>
                      <p className="text-[9px] text-slate-500">{med?.category} • {med?.manufacturer}</p>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <div className="text-center">
                        <p className="text-[8px] text-slate-500 font-mono uppercase">Buy</p>
                        <p className="font-mono font-bold text-slate-300">PKR {est.purchase_price}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[8px] text-slate-500 font-mono uppercase">Sell</p>
                        <p className="font-mono font-bold text-brand">PKR {est.sale_price}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-[8px] text-slate-500 font-mono uppercase">MRP</p>
                        <p className="font-mono font-bold text-slate-200">PKR {est.mrp}</p>
                      </div>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded border font-bold ${
                        est.confidence === 'high' ? 'bg-brand/10 text-brand border-brand/20' :
                        est.confidence === 'medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                        'bg-red-500/10 text-red-400 border-red-500/20'
                      }`}>{est.confidence}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 mb-4">
              <p className="text-[10px] text-amber-400">
                ⚠ AI ne yeh prices Pakistani market rates ke base par estimate ki hain. Jab actual supplier se maloom ho to override karein.
              </p>
            </div>

            <div className="flex gap-2">
              <button onClick={handleAcceptPrices} className="flex-1 glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer">
                <CheckCircle className="h-4 w-4" /> Accept All Prices
              </button>
              <button onClick={() => setPriceModal(null)} className="px-6 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 rounded-lg text-sm font-semibold cursor-pointer">
                Cancel
              </button>
            </div>
          </div>
        </div>
      , document.body)}
    </div>
  );
}

function FormField({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">{label}</label>
      {children}
    </div>
  );
}
