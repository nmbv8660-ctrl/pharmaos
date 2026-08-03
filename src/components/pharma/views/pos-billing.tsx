'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Search, Plus, Minus, Trash2, ShoppingCart, Printer, X,
  CreditCard, Banknote, Smartphone, Clock, User, Phone,
  CheckCircle, AlertCircle, ScanLine, Lock, Repeat, Award
} from 'lucide-react';
import { getMedicinesForActiveBranch as getMedicines, processSale, getProfile, getBatchesForMedicineInActiveBranch as getBatchesForMedicine, getCustomers, getCustomerOutstanding, getAllCustomerOutstandings, addRefillReminder, getExpiryDiscounts, getInventoryForActiveBranch as getInventory, invalidateBranchMedsCache } from '@/lib/pharma/store';
import { fuzzySearch } from '@/lib/pharma/fuzzy-search';
import { findSubstitutes } from '@/lib/pharma/substitute-matcher';
import { formatDisplay } from '@/lib/pharma/date-utils';
import { MedicineIcon } from '@/lib/pharma/medicine-icons';
import type { Medicine, Sale, SaleItem, SellerRole, Inventory, Customer } from '@/lib/pharma/types';

interface POSBillingProps {
  currentSellerName: string;
  currentSellerId?: string;
  currentSellerDiscountLimit?: number;
  currentSellerRole?: SellerRole;
}

type CartItem = SaleItem;

export function POSBilling({ currentSellerName, currentSellerId, currentSellerDiscountLimit = 100, currentSellerRole = 'admin' }: POSBillingProps) {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'upi' | 'credit'>('cash');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [discountBlocked, setDiscountBlocked] = useState(false);
  // FLAT DISCOUNT: Fixed Rs. off the total bill (in addition to % discount)
  const [flatDiscountRs, setFlatDiscountRs] = useState(0);
  const [discountMode, setDiscountMode] = useState<'percent' | 'flat'>('percent');
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // UDHAAR (Customer Credit) state — used when paymentMethod === 'credit'
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [creditAmountPaid, setCreditAmountPaid] = useState(0);  // partial payment at sale time
  const [creditDueDate, setCreditDueDate] = useState('');        // optional due date
  const [creditWarning, setCreditWarning] = useState<string | null>(null);
  const [creditOverride, setCreditOverride] = useState(false);    // Owner/Manager override for limit

  // ============================================================
  // MODULE 3: AI Smart Substitute Margin Switcher (1000% Robust)
  // Multi-layer client-side matching against full 23K catalog
  // ============================================================
  const [substituteModal, setSubstituteModal] = useState<{
    open: boolean;
    searchedMed: Medicine | null;
    substitutes: any[];
    loading: boolean;
  }>({ open: false, searchedMed: null, substitutes: [], loading: false });

  const handleFindSubstitutes = async (med: Medicine) => {
    setSubstituteModal({ open: true, searchedMed: med, substitutes: [], loading: true });

    try {
      // STEP 1: Get full medicine catalog + inventory from client-side (23K+ items)
      const allMeds = getMedicines();
      const inventory = getInventory();

      // STEP 2: Fetch admin overrides from server (pin_top, hide, weight_adjust)
      let overrides: any[] = [];
      try {
        const token = typeof window !== 'undefined' ? sessionStorage.getItem('po_session_token') : null;
        const ovRes = await fetch('/api/pharma/substitute-switcher/overrides', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const ovJson = await ovRes.json();
        if (ovJson.success) overrides = ovJson.overrides;
      } catch { /* non-fatal — overrides are optional */ }

      // STEP 3: Run multi-layer matching engine (CLIENT-SIDE — uses static import)
      const results = findSubstitutes(med, allMeds, inventory, overrides);

      // STEP 4: Build response with RBAC masking
      const isFinancialRole = currentSellerRole === 'manager' || currentSellerRole === 'admin';
      const substitutes = results.map(r => {
        const base: any = {
          medicine_id: r.medicine.id,
          name: r.medicine.name,
          brand: r.medicine.brand || '',
          generic_name: r.medicine.generic_name || '',
          strength: r.medicine.strength || '',
          dosage_form: r.medicine.dosage_form || '',
          unit: r.medicine.unit || '',
          sale_price: r.medicine.sale_price,
          stock: r.stock,
          is_top_recommendation: r.is_top_recommendation,
          is_pinned: r.is_pinned,
          match_layer: r.match_layer,
          match_confidence: r.match_confidence,
          match_reason: r.match_reason,
        };

        if (isFinancialRole) {
          // Owner/Manager: full financial data
          base.margin_pct = r.margin_pct;
          base.margin_abs = r.margin_abs;
          base.batch_cost = r.batch_cost;
        }
        // Seller: NO margin data (masked)

        return base;
      });

      setSubstituteModal({
        open: true,
        searchedMed: med,
        substitutes,
        loading: false,
      });

      // STEP 5: Log search to server (for analytics — non-blocking)
      try {
        const token = typeof window !== 'undefined' ? sessionStorage.getItem('po_session_token') : null;
        fetch('/api/pharma/substitute-switcher', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            medicine_id: med.id,
            query: med.name,
            substitutes_found: substitutes.length,
            top_recommendation_id: substitutes.length > 0 ? substitutes[0].medicine_id : null,
            log_only: true, // Flag: this is a log-only call (matching already done client-side)
          }),
        }).catch(() => { /* non-fatal */ });
      } catch { /* non-fatal */ }
    } catch (err: any) {
      setToast(err.message || 'Substitute search failed');
      setSubstituteModal({ open: false, searchedMed: null, substitutes: [], loading: false });
    }
  };

  // Batch selector popup state — for multi-batch medicines (different expiry/price)
  const [batchSelectorMed, setBatchSelectorMed] = useState<Medicine | null>(null);
  const [batchSelectorBatches, setBatchSelectorBatches] = useState<Inventory[]>([]);
  // Per-unit selling popup state — for selling individual tablets/capsules
  const [unitSellMed, setUnitSellMed] = useState<Medicine | null>(null);
  const [unitSellQty, setUnitSellQty] = useState(1);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMedicines(getMedicines());
    // Load customers for udhaar (credit) sales
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCustomers(getCustomers().filter(c => c.is_active));

    // Check for bridged prescription cart (account-scoped)
    const checkBridge = () => {
      if (typeof window !== 'undefined') {
        const acctId = localStorage.getItem('po_active_account') || 'no-acct';
        const bridgeKey = `po_transient_bridge_cart_${acctId}`;
        const bridge = localStorage.getItem(bridgeKey);
        if (bridge) {
          try {
            const items = JSON.parse(bridge);
            setCart(items);
            localStorage.removeItem(bridgeKey);
            setToast('Prescription items loaded into cart');
            setTimeout(() => setToast(null), 3000);
          } catch { /* ignore */ }
        }
      }
    };
    checkBridge();
    window.addEventListener('po-bridge-cart-updated', checkBridge);

    // Keyboard shortcut: focus search with /
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('po-bridge-cart-updated', checkBridge);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  // Debounce search query for fuzzy search (shorter for barcode-like input)
  useEffect(() => {
    // BARCODE SCANNING: If the input looks like a barcode (digits only, 8+ chars),
    // use a shorter debounce (50ms) so the scanner's fast input is processed quickly.
    // Normal text search keeps the 300ms debounce for typing.
    const isBarcodeLike = /^\d{8,}$/.test(searchQuery.trim());
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), isBarcodeLike ? 50 : 150);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // PERF: Batch-compute all customer outstanding balances ONCE (avoids N+1 reads per render)
  const outstandingMap = useMemo(() => getAllCustomerOutstandings(), [customers]);

  // PERF: Pre-compute expiry discounts map ONCE — avoids 48 localStorage reads per render
  // (was calling getActiveExpiryDiscountForMedicine(med.id) twice per card × 24 cards = 48 reads)
  const expiryDiscountMap = useMemo(() => {
    const discounts = getExpiryDiscounts();
    const map = new Map<string, any>();
    for (const d of discounts) {
      if (d.status === 'active') map.set(d.medicine_id, d);
    }
    return map;
  }, [medicines]); // Re-compute when medicines change (after sale/stock update)

  // BARCODE SCANNING: Handle Enter key — if input matches a medicine's barcode
  // exactly, add it to cart instantly (USB scanners send Enter after the code).
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const q = searchQuery.trim();
      if (!q) return;
      // Check for exact barcode match (case-insensitive)
      const barcodeMatch = medicines.find(m =>
        m.barcode && m.barcode.toLowerCase() === q.toLowerCase()
      );
      if (barcodeMatch) {
        e.preventDefault();
        addToCart(barcodeMatch);
        setSearchQuery(''); // Clear input for next scan
        return;
      }
      // Also check if there's exactly ONE search result — auto-add it on Enter
      // (common POS behavior: type name, press Enter, single match adds to cart)
      if (filteredMeds.length === 1) {
        e.preventDefault();
        addToCart(filteredMeds[0]);
        setSearchQuery('');
      }
    }
  };

  const filteredMeds = useMemo(() => {
    const q = debouncedQuery.trim();
    if (!q) return medicines.slice(0, 24);
    // BARCODE: Check for exact barcode match first
    const exactBarcode = medicines.find(m =>
      m.barcode && m.barcode.toLowerCase() === q.toLowerCase()
    );
    if (exactBarcode) return [exactBarcode];

    // ============================================================
    // ⚠️ CRITICAL: DO NOT MODIFY search logic below without running test-suite
    // (see scripts/verify-formulary-search.js). Broken 5+ times previously.
    // ============================================================
    // 3-layer fuzzy-match search (same as Formulary)
    // See medicines-view.tsx for full explanation. Without this, UPD items
    // (75%+ fuzzy-matched from Bulk Processor) won't be findable in POS.
    // To verify: node scripts/verify-formulary-search.js test-data.json
    // DO NOT REMOVE — 2026-08-01
    const qNorm = q.toLowerCase().trim();
    const qWords = qNorm.split(/\s+/).filter(w => w.length >= 2);

    // Step 1: Exact/startsWith matches
    const exactMatches = medicines.filter(m => {
      const name = m.name.toLowerCase();
      const barcode = (m.barcode || '').toLowerCase();
      return name === qNorm || name.startsWith(qNorm + ' ') || name.startsWith(qNorm) ||
             qNorm.startsWith(name + ' ') || qNorm.startsWith(name) || barcode === qNorm;
    });
    const exactIds = new Set(exactMatches.map(m => m.id));

    // Step 2: Word-level contains matches (KEY FIX)
    const wordMatches = medicines.filter(m => {
      if (exactIds.has(m.id)) return false;
      const name = m.name.toLowerCase();
      const generic = (m.generic_name || '').toLowerCase();
      const brand = (m.brand || '').toLowerCase();
      return qWords.some(word => name.includes(word) || generic.includes(word) || brand.includes(word));
    });
    const wordIds = new Set(wordMatches.map(m => m.id));

    // Step 3: Fuzzy search for remaining
    const results = fuzzySearch(medicines, q, [
      { field: (m: Medicine) => m.name, weight: 1, name: 'name' },
      { field: (m: Medicine) => m.generic_name || '', weight: 2, name: 'generic' },
      { field: (m: Medicine) => m.brand || '', weight: 2, name: 'brand' },
      { field: (m: Medicine) => m.manufacturer || '', weight: 3, name: 'manufacturer' },
      { field: (m: Medicine) => m.sub_category || '', weight: 4, name: 'group' },
      { field: (m: Medicine) => m.barcode || '', weight: 1, name: 'barcode' },
    ], 24);
    const fuzzyItems = results.map(r => r.item).filter(m => !exactIds.has(m.id) && !wordIds.has(m.id));

    return [...exactMatches, ...wordMatches, ...fuzzyItems].slice(0, 24);
  }, [medicines, debouncedQuery]);

  const addToCart = (med: Medicine) => {
    if (med.total_stock <= 0) {
      setToast(`${med.name} is out of stock`);
      setTimeout(() => setToast(null), 3000);
      return;
    }

    // Check if this medicine has multiple inventory batches (different expiry/price)
    const batches = getBatchesForMedicine(med.id);
    if (batches.length > 1) {
      // Multi-batch medicine — show batch selector popup
      setBatchSelectorMed(med);
      setBatchSelectorBatches(batches);
      return;
    }

    // Check if this medicine supports per-unit selling (units_per_pack > 1)
    // ISSUE C FIX: Show the sell-mode popup if the medicine has a pack
    // size > 1 AND has a valid sale_price > 0.
    // If pack_size is missing/1 OR sale_price is 0/missing, skip the popup
    // and add directly (per-unit selling doesn't make sense without valid price).
    const upp = med.units_per_pack || med.pack_size || 1;
    const hasValidPrice = (med.sale_price || 0) > 0;
    if (upp > 1 && hasValidPrice) {
      // Show sell-mode popup: Full Pack vs Individual Units
      setUnitSellMed(med);
      setUnitSellQty(1);
      return;
    }

    // Single batch, no per-unit support — add directly with medicine's default price
    setCart(prev => {
      const existing = prev.find(i => i.medicine_id === med.id && !i.batch_id && i.sale_mode !== 'unit');
      if (existing) {
        if (existing.quantity >= med.total_stock) {
          setToast(`Only ${med.total_stock} units available`);
          setTimeout(() => setToast(null), 3000);
          return prev;
        }
        return prev.map(i =>
          i.medicine_id === med.id && !i.batch_id && i.sale_mode !== 'unit'
            ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.unit_price }
            : i
        );
      }
      return [...prev, {
        medicine_id: med.id,
        medicine_name: med.name,
        quantity: 1,
        unit_price: med.sale_price,
        discount: 0,
        total: med.sale_price,
        sale_mode: 'pack' as const,
      }];
    });
  };

  // Add full pack to cart (from sell-mode popup)
  const addFullPackToCart = () => {
    if (!unitSellMed) return;
    const med = unitSellMed;
    setCart(prev => {
      const existing = prev.find(i => i.medicine_id === med.id && i.sale_mode === 'pack');
      if (existing) {
        if (existing.quantity >= med.total_stock) {
          setToast(`Only ${med.total_stock} packs available`);
          setTimeout(() => setToast(null), 3000);
          return prev;
        }
        return prev.map(i =>
          i.medicine_id === med.id && i.sale_mode === 'pack'
            ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.unit_price }
            : i
        );
      }
      return [...prev, {
        medicine_id: med.id,
        medicine_name: med.name,
        quantity: 1,
        unit_price: med.sale_price,
        discount: 0,
        total: med.sale_price,
        sale_mode: 'pack' as const,
      }];
    });
    setUnitSellMed(null);
    setUnitSellQty(1);
  };

  // Add individual units to cart (from sell-mode popup)
  const addUnitsToCart = () => {
    if (!unitSellMed || unitSellQty < 1) return;
    const med = unitSellMed;
    const upp = med.units_per_pack || med.pack_size || 1;
    const perUnitPrice = med.per_unit_price || (upp > 0 ? (med.sale_price || 0) / upp : (med.sale_price || 0));

    // Check if enough units available
    // total_stock is in PACKS. Total units available = total_stock * upp + any loose_units from inventory
    const batches = getBatchesForMedicine(med.id);
    const looseUnits = batches.length > 0 ? (batches[0].loose_units || 0) : 0;
    const fullPackUnits = med.total_stock * upp;
    const totalUnitsAvailable = fullPackUnits + looseUnits;

    if (unitSellQty > totalUnitsAvailable) {
      setToast(`Only ${totalUnitsAvailable} units available (${fullPackUnits} in packs + ${looseUnits} loose)`);
      setTimeout(() => setToast(null), 3000);
      return;
    }

    setCart(prev => {
      const existing = prev.find(i => i.medicine_id === med.id && i.sale_mode === 'unit');
      if (existing) {
        const newTotal = existing.units_sold! + unitSellQty;
        if (newTotal > totalUnitsAvailable) {
          setToast(`Only ${totalUnitsAvailable} units available`);
          setTimeout(() => setToast(null), 3000);
          return prev;
        }
        return prev.map(i =>
          i.medicine_id === med.id && i.sale_mode === 'unit'
            ? { ...i, units_sold: newTotal, total: newTotal * perUnitPrice, quantity: 1 }
            : i
        );
      }
      return [...prev, {
        medicine_id: med.id,
        medicine_name: med.name,
        quantity: 1, // quantity=1 for unit sales (represents 1 "line item")
        unit_price: perUnitPrice,
        discount: 0,
        total: unitSellQty * perUnitPrice,
        sale_mode: 'unit' as const,
        units_sold: unitSellQty,
        units_per_pack: upp,
      }];
    });
    setUnitSellMed(null);
    setUnitSellQty(1);
  };

  // Add a specific batch to cart (from batch selector popup)
  const addBatchToCart = (batch: Inventory) => {
    if (!batchSelectorMed) return;
    const med = batchSelectorMed;
    const batchPrice = batch.sale_price ?? med.sale_price;

    setCart(prev => {
      const existing = prev.find(i => i.medicine_id === med.id && i.batch_id === batch.id);
      if (existing) {
        if (existing.quantity >= batch.quantity) {
          setToast(`Only ${batch.quantity} units in this batch`);
          setTimeout(() => setToast(null), 3000);
          return prev;
        }
        return prev.map(i =>
          i.medicine_id === med.id && i.batch_id === batch.id
            ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.unit_price }
            : i
        );
      }
      return [...prev, {
        medicine_id: med.id,
        medicine_name: med.name,
        quantity: 1,
        unit_price: batchPrice,
        discount: 0,
        total: batchPrice,
        batch_id: batch.id,
        batch_expiry: batch.expiry_date,
      }];
    });
    setBatchSelectorMed(null);
    setBatchSelectorBatches([]);
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.medicine_id !== id) return i;
      const med = medicines.find(m => m.id === id);
      const newQty = i.quantity + delta;
      if (newQty <= 0) return i;
      if (med && newQty > med.total_stock) {
        setToast(`Only ${med.total_stock} units available`);
        setTimeout(() => setToast(null), 3000);
        return i;
      }
      return { ...i, quantity: newQty, total: newQty * i.unit_price };
    }).filter(i => i.quantity > 0));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.medicine_id !== id));
  };

  // PERF: Memoize profile + discount calculations so they DON'T re-run on every keystroke
  const profile = useMemo(() => getProfile(), []);
  const subtotal = useMemo(() => cart.reduce((acc, i) => acc + i.total, 0), [cart]);
  // The discount limit is LOCKED per seller — they can give less but never more than their limit.
  // Owner/Admin/Manager (no active seller shift, or manager role) have full discount authority (up to 100%).
  const isManagerOrAbove = currentSellerRole === 'manager' || currentSellerRole === 'admin';
  const maxDiscount = isManagerOrAbove ? 100 : Math.max(0, Math.min(100, currentSellerDiscountLimit));
  const { clampedDiscount, percentDiscountAmount, afterPercentDiscount, flatDiscountAmount, afterDiscount, totalDiscountAmount, taxAmount, total } = useMemo(() => {
    const cd = Math.min(discountPercent, maxDiscount);
    const pda = Math.round(subtotal * (cd / 100));
    const apd = subtotal - pda;
    const fda = Math.min(flatDiscountRs, apd);
    const ad = apd - fda;
    const tda = pda + fda;
    const tax = Math.round(ad * (profile.tax_rate / 100));
    const tot = ad + tax;
    return { clampedDiscount: cd, percentDiscountAmount: pda, afterPercentDiscount: apd, flatDiscountAmount: fda, afterDiscount: ad, totalDiscountAmount: tda, taxAmount: tax, total: tot };
  }, [subtotal, discountPercent, flatDiscountRs, maxDiscount, profile.tax_rate]);

  const handleCheckout = () => {
    if (cart.length === 0) {
      setToast('Cart is empty');
      setTimeout(() => setToast(null), 3000);
      return;
    }
    // Defensive: enforce the seller's locked discount ceiling
    if (clampedDiscount > maxDiscount) {
      setToast(`Discount limit locked at ${maxDiscount}% for your role`);
      setTimeout(() => setToast(null), 4000);
      setDiscountPercent(maxDiscount);
      return;
    }

    // ============================================================
    // UDHAAR (CREDIT) SALE VALIDATION
    // ============================================================
    let saleCustomerId: string | undefined;
    let saleCustomerName: string | undefined;
    let saleAmountPaid: number | undefined;
    let saleAmountDue: number | undefined;
    let saleDueDate: string | undefined;
    let salePaymentStatus: 'paid' | 'pending' | 'partial' = 'paid';

    if (paymentMethod === 'credit') {
      // Require customer selection for credit sales
      if (!selectedCustomerId) {
        setToast('Udhaar sale ke liye customer select karein');
        setTimeout(() => setToast(null), 4000);
        return;
      }
      const customer = customers.find(c => c.id === selectedCustomerId);
      if (!customer) {
        setToast('Customer nahi mila');
        setTimeout(() => setToast(null), 3000);
        return;
      }

      // ============================================================
      // CREDIT-LIMIT ENFORCEMENT — Tiered (3 levels)
      // ============================================================
      // 1. ≥80% of limit → amber warning (non-blocking, shows gauge)
      // 2. >100% within owner-approval range (≤20% over) → hard block,
      //    requires owner/manager override
      // 3. >100% beyond owner-approval range (>20% over) → hard block,
      //    CANNOT proceed even with override (owner must increase limit)
      // ============================================================
      const currentOutstanding = outstandingMap.get(customer.id) || 0;
      const newTotalOutstanding = currentOutstanding + (total - creditAmountPaid);
      if (customer.credit_limit > 0) {
        const overBy = newTotalOutstanding - customer.credit_limit;
        const utilizationPercent = (newTotalOutstanding / customer.credit_limit) * 100;

        if (newTotalOutstanding > customer.credit_limit) {
          // Over limit — check if within owner-approval range (20% over)
          const ownerApprovalRangePercent = 20; // configurable
          const maxAllowedWithOverride = customer.credit_limit * (1 + ownerApprovalRangePercent / 100);

          if (newTotalOutstanding > maxAllowedWithOverride) {
            // Beyond owner-approval range — CANNOT proceed
            setCreditWarning(`🚫 ${customer.name} ki credit limit (${profile.currency} ${customer.credit_limit.toLocaleString()}) se ${profile.currency} ${overBy.toLocaleString()} zyada ho jayega. Yeh owner-approval range (${ownerApprovalRangePercent}% over = ${profile.currency} ${maxAllowedWithOverride.toLocaleString()}) se bahar hai. Owner ko customer ki credit limit increase karni hogi.`);
            setCreditOverride(false); // Force-clear override
            return;
          }

          // Within owner-approval range — requires override
          if (!creditOverride) {
            setCreditWarning(`⚠️ ${customer.name} ki credit limit (${profile.currency} ${customer.credit_limit.toLocaleString()}) exceed ho jayega by ${profile.currency} ${overBy.toLocaleString()} (${utilizationPercent.toFixed(0)}% utilization). Current outstanding: ${profile.currency} ${currentOutstanding.toLocaleString()}. Sale complete karne ke liye Owner/Manager approval chahiye.`);
            return;
          }
          // Override granted — proceed but keep warning visible
        } else if (utilizationPercent >= 80) {
          // Approaching limit — non-blocking amber warning
          setCreditWarning(`💡 ${customer.name} ki credit utilization ${utilizationPercent.toFixed(0)}% hai (${profile.currency} ${newTotalOutstanding.toLocaleString()} / ${profile.currency} ${customer.credit_limit.toLocaleString()}). Limit ke kareeb hai — payment collect karne ki reminder dein.`);
          // Non-blocking — don't return
        } else {
          // Under 80% — clear any stale warning
          setCreditWarning(null);
        }
      }

      saleCustomerId = customer.id;
      saleCustomerName = customer.name;
      saleAmountPaid = creditAmountPaid;
      saleAmountDue = total - creditAmountPaid;
      saleDueDate = creditDueDate || undefined;

      if (creditAmountPaid <= 0) {
        salePaymentStatus = 'pending';
      } else if (creditAmountPaid < total) {
        salePaymentStatus = 'partial';
      } else {
        // Full payment at sale time — effectively a cash sale labeled as credit
        salePaymentStatus = 'paid';
      }
    }

    const sale = processSale({
      patient_name: patientName || undefined,
      patient_phone: patientPhone || undefined,
      items: cart,
      subtotal,
      tax_amount: taxAmount,
      discount_amount: totalDiscountAmount,
      total_amount: total,
      payment_method: paymentMethod,
      payment_status: salePaymentStatus,
      seller_id: currentSellerId,
      seller_name: currentSellerName,
      // Udhaar fields (only set for credit sales)
      customer_id: saleCustomerId,
      customer_name: saleCustomerName,
      amount_paid: saleAmountPaid,
      amount_due: saleAmountDue,
      due_date: saleDueDate,
    });

    setLastSale(sale);
    setShowInvoice(true);

    // OFFLINE-SALE FEEDBACK — let the user know the sale is saved locally
    // and will auto-sync to Supabase when internet returns. This does NOT
    // touch the sale-processing logic — it only reads navigator.onLine
    // AFTER processSale() has already completed successfully.
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setToast(`✅ Sale saved offline (Invoice ${sale.invoice_number}). Internet aane par auto-sync ho jayegi.`);
      setTimeout(() => setToast(null), 5000);
    }

    setCart([]);
    setPatientName('');
    setPatientPhone('');
    setDiscountPercent(0);
    setFlatDiscountRs(0);
    // Reset credit state
    setSelectedCustomerId('');
    setCreditAmountPaid(0);
    setCreditDueDate('');
    setCreditWarning(null);
    setCreditOverride(false);
    // PERF FIX: Don't call getMedicines() (which re-parses 10MB + re-clones 23K items)
    // after every sale. Instead, just invalidate the cache so the NEXT call gets fresh data.
    // The local state will update on next search/mount.
    invalidateBranchMedsCache();
    setMedicines(getMedicines()); // refresh stock (now uses cache)

    // FEATURE 2: Refill Reminder — if sale has a customer linked (udhaar or regular),
    // create a refill reminder for each item (default 30-day supply)
    if (sale.customer_id && sale.customer_name) {
      const customer = customers.find(c => c.id === sale.customer_id);
      sale.items.forEach(item => {
        addRefillReminder({
          customer_id: sale.customer_id!,
          customer_name: sale.customer_name!,
          customer_phone: customer?.phone || patientPhone || '',
          medicine_name: item.medicine_name,
          sale_date: sale.sale_date.split('T')[0],
          days_supply: 30, // Default: 30-day supply. Could be customized per medicine.
          expected_refill_date: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
          reminder_sent: false,
        });
      });
    }
  };

  const paymentMethods = [
    { id: 'cash' as const, label: 'Cash', icon: Banknote },
    { id: 'card' as const, label: 'Card', icon: CreditCard },
    { id: 'upi' as const, label: 'UPI', icon: Smartphone },
    { id: 'credit' as const, label: 'Credit', icon: Clock },
  ];

  return (
    <div className="space-y-4 animate-fade-in">

      {/* Toast */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 border border-brand/30 text-brand px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 text-xs font-semibold animate-fade-in">
          <AlertCircle className="h-4 w-4" />
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* LEFT: Medicine Search & Grid */}
        <div className="lg:col-span-8 space-y-4">
          {/* Search Bar */}
          <div className="immersive-card rounded-xl p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search by name/generic, or scan barcode... (press / to focus)"
                className="w-full bg-slate-950 border border-slate-800 text-slate-100 pl-10 pr-4 py-3 rounded-lg text-sm focus:outline-none focus:border-brand transition-colors"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
              />
              <ScanLine className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-brand animate-pulse" title="Barcode scanner ready — scan to auto-add to cart" />
            </div>
          </div>

          {/* Medicine Grid */}
          <div className="immersive-card rounded-xl p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold text-slate-200">Medicine Catalog</h3>
              <span className="text-[10px] text-slate-500 font-mono">{filteredMeds.length} items shown</span>
            </div>

            {filteredMeds.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                No medicines found. Try a different search.
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
                {filteredMeds.map(med => (
                  <div
                    key={med.id}
                    onClick={() => med.total_stock > 0 && addToCart(med)}
                    className={`text-left bg-slate-950/40 border rounded-lg p-3 transition-all ${
                      med.total_stock <= 0
                        ? 'border-red-500/20 opacity-60'
                        : 'border-slate-800/50 hover:border-brand/40 hover:bg-slate-900/40 cursor-pointer'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex items-start gap-1.5 flex-1 min-w-0">
                        <MedicineIcon name={med.name} category={med.icon_category} className="h-4 w-4 flex-shrink-0 text-brand mt-0.5" />
                        <p className="text-xs font-semibold text-slate-200 line-clamp-2 leading-tight">
                          {med.name}{med.strength ? ` ${med.strength}` : ''}
                        </p>
                      </div>
                      {/* FEATURE 4: EXPIRY SALE badge — uses pre-computed map (not per-card localStorage read) */}
                      {(() => {
                        const expiryDiscount = expiryDiscountMap.get(med.id);
                        if (!expiryDiscount) return null;
                        return (
                          <span className="text-[8px] bg-red-500/20 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded font-bold whitespace-nowrap">
                            EXPIRY SALE -{expiryDiscount.discount_percent}%
                          </span>
                        );
                      })()}
                    </div>
                    <p className="text-[10px] text-slate-500 mb-2">{med.generic_name || med.category}</p>
                    {med.sub_category && (
                      <span className="inline-block bg-brand/10 text-brand border border-brand/20 px-1.5 py-0.5 rounded text-[9px] font-semibold mb-2">{med.sub_category}</span>
                    )}
                    <div className="flex justify-between items-end">
                      <div>
                        {/* FEATURE 4: Show discounted price if expiry discount active — uses pre-computed map */}
                        {(() => {
                          const expiryDiscount = expiryDiscountMap.get(med.id);
                          if (expiryDiscount) {
                            return (
                              <>
                                <p className="text-sm font-bold text-red-400 font-mono">{profile.currency} {expiryDiscount.discounted_price}</p>
                                <p className="text-[10px] text-slate-500 line-through font-mono">{profile.currency} {expiryDiscount.original_price}</p>
                              </>
                            );
                          }
                          const upp = med.units_per_pack || med.pack_size || 1;
                          const perUnit = upp > 1 ? (med.per_unit_price || (med.sale_price / upp)) : 0;
                          return (
                            <>
                              <p className="text-sm font-bold text-brand font-mono">{profile.currency} {med.sale_price}</p>
                              {upp > 1 && perUnit > 0 && (
                                <p className="text-[9px] text-slate-500 font-mono">per unit: {profile.currency} {perUnit.toFixed(2)}</p>
                              )}
                            </>
                          );
                        })()}
                        <p className={`text-[10px] font-mono ${med.total_stock <= med.reorder_level ? 'text-amber-400' : 'text-slate-500'}`}>
                          Stock: {med.total_stock} {med.unit}
                          {(() => {
                            const upp = med.units_per_pack || med.pack_size || 1;
                            return upp > 1 ? ` (${med.total_stock * upp} units)` : '';
                          })()}
                        </p>
                      </div>
                      {med.is_prescription_required && (
                        <span className="text-[8px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded font-bold">Rx</span>
                      )}
                    </div>
                    {/* MODULE 3: Find Substitute button for out-of-stock medicines */}
                    {med.total_stock <= 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          e.preventDefault();
                          handleFindSubstitutes(med);
                        }}
                        className="mt-2 w-full bg-brand/15 hover:bg-brand/25 text-brand border border-brand/30 rounded-md py-1.5 px-2 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all"
                      >
                        <Repeat className="h-3 w-3" /> Find Substitute
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Cart & Checkout */}
        <div className="lg:col-span-4">
          <div className="immersive-card rounded-xl p-4 sticky top-0">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-brand" />
                Current Cart
              </h3>
              {cart.length > 0 && (
                <button
                  onClick={() => setCart([])}
                  className="text-[10px] text-red-400 hover:text-red-300 font-semibold cursor-pointer"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Patient Info */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="relative">
                <User className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-500" />
                <input
                  type="text"
                  placeholder="Patient name"
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 pl-7 pr-2 py-1.5 rounded text-[11px] focus:outline-none focus:border-brand"
                  value={patientName}
                  onChange={e => setPatientName(e.target.value)}
                />
              </div>
              <div className="relative">
                <Phone className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-500" />
                <input
                  type="text"
                  placeholder="Phone"
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 pl-7 pr-2 py-1.5 rounded text-[11px] focus:outline-none focus:border-brand"
                  value={patientPhone}
                  onChange={e => setPatientPhone(e.target.value)}
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="space-y-2 max-h-64 overflow-y-auto mb-3 pr-1">
              {cart.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">
                  <ShoppingCart className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  Cart is empty. Click medicines to add.
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.medicine_id + (item.sale_mode || 'pack')} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-2.5">
                    <div className="flex justify-between items-start mb-1.5">
                      <div className="flex-1 pr-1">
                        <p className="text-[11px] font-semibold text-slate-200 leading-tight">{item.medicine_name}</p>
                        {/* ISSUE C FIX: Clearly show Pack vs Unit in cart */}
                        {item.sale_mode === 'unit' ? (
                          <span className="text-[9px] bg-amber-500/15 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded font-bold mt-0.5 inline-block">
                            {item.units_sold} Tablet(s) × {profile.currency} {item.unit_price.toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-[9px] bg-brand/10 text-brand border border-brand/20 px-1.5 py-0.5 rounded font-bold mt-0.5 inline-block">
                            {item.quantity} Pack(s)
                          </span>
                        )}
                      </div>
                      <button onClick={() => removeFromCart(item.medicine_id)} className="text-red-400 hover:text-red-300 cursor-pointer flex-shrink-0">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="flex justify-between items-center">
                      {item.sale_mode === 'unit' ? (
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => setCart(prev => prev.map(i => i.medicine_id === item.medicine_id && i.sale_mode === 'unit' ? { ...i, units_sold: Math.max(1, (i.units_sold || 1) - 1), total: Math.max(1, (i.units_sold || 1) - 1) * i.unit_price } : i))} className="bg-slate-800 hover:bg-slate-700 text-slate-300 w-5 h-5 rounded flex items-center justify-center cursor-pointer">
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-mono font-bold text-amber-400 w-8 text-center">{item.units_sold} units</span>
                          <button onClick={() => setCart(prev => prev.map(i => i.medicine_id === item.medicine_id && i.sale_mode === 'unit' ? { ...i, units_sold: (i.units_sold || 1) + 1, total: ((i.units_sold || 1) + 1) * i.unit_price } : i))} className="bg-slate-800 hover:bg-slate-700 text-slate-300 w-5 h-5 rounded flex items-center justify-center cursor-pointer">
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button onClick={() => updateQty(item.medicine_id, -1)} className="bg-slate-800 hover:bg-slate-700 text-slate-300 w-5 h-5 rounded flex items-center justify-center cursor-pointer">
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-mono font-bold text-slate-100 w-6 text-center">{item.quantity}</span>
                          <button onClick={() => updateQty(item.medicine_id, 1)} className="bg-slate-800 hover:bg-slate-700 text-slate-300 w-5 h-5 rounded flex items-center justify-center cursor-pointer">
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                      <span className="text-xs font-bold text-brand font-mono">{profile.currency} {item.total.toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Discount */}
            {cart.length > 0 && (
              <>
                {/* DISCOUNT MODE TOGGLE: % or Flat Rs */}
                <div className="flex gap-1 mb-2 p-0.5 bg-slate-950/60 rounded-lg border border-slate-800">
                  <button
                    onClick={() => setDiscountMode('percent')}
                    className={`flex-1 py-1 rounded text-[10px] font-bold cursor-pointer transition-all ${discountMode === 'percent' ? 'bg-brand text-[#050a15]' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    Discount %
                  </button>
                  <button
                    onClick={() => setDiscountMode('flat')}
                    className={`flex-1 py-1 rounded text-[10px] font-bold cursor-pointer transition-all ${discountMode === 'flat' ? 'bg-brand text-[#050a15]' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    Flat Rs Off
                  </button>
                </div>

                {/* PERCENT DISCOUNT INPUT */}
                {discountMode === 'percent' && (
                  <div className="flex items-center gap-2 mb-3">
                    <label className="text-[10px] text-slate-400 font-mono uppercase">Discount %</label>
                    <input
                      type="number"
                      min="0"
                      max={maxDiscount}
                      className={`flex-1 bg-slate-950 border text-slate-100 px-2 py-1 rounded text-xs font-mono focus:outline-none ${discountBlocked ? 'border-red-500/50' : 'border-slate-800 focus:border-brand'}`}
                      value={discountPercent}
                      onChange={e => {
                        const v = Math.max(0, Number(e.target.value));
                        if (v > maxDiscount) {
                          setDiscountBlocked(true);
                          setToast(`⚠️ Discount locked at ${maxDiscount}% — aap se ziada discount nahi de sakte`);
                          setTimeout(() => setToast(null), 4000);
                          setDiscountPercent(maxDiscount);
                        } else {
                          setDiscountBlocked(false);
                          setDiscountPercent(v);
                        }
                      }}
                    />
                    {!isManagerOrAbove && (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap" title="Discount limit locked per seller">
                        MAX {maxDiscount}%
                      </span>
                    )}
                  </div>
                )}

                {/* FLAT RS DISCOUNT INPUT */}
                {discountMode === 'flat' && (
                  <div className="flex items-center gap-2 mb-3">
                    <label className="text-[10px] text-slate-400 font-mono uppercase">Rs. Off</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      className="flex-1 bg-slate-950 border border-slate-800 text-slate-100 px-2 py-1 rounded text-xs font-mono focus:outline-none focus:border-brand"
                      value={flatDiscountRs || ''}
                      onChange={e => setFlatDiscountRs(Math.max(0, Number(e.target.value)))}
                    />
                    <span className="text-[9px] text-slate-500">{profile.currency}</span>
                  </div>
                )}

                {/* Show total discount when > 0 */}
                {totalDiscountAmount > 0 && (
                  <div className="mb-3 text-[10px] text-amber-400 bg-amber-500/5 border border-amber-500/10 rounded px-2 py-1">
                    Total Discount: {profile.currency} {totalDiscountAmount.toLocaleString()}
                    {percentDiscountAmount > 0 && flatDiscountAmount > 0 && (
                      <span className="text-slate-500 ml-1">({clampedDiscount}% + {profile.currency} {flatDiscountAmount})</span>
                    )}
                  </div>
                )}

                {/* Payment Method */}
                <div className="grid grid-cols-4 gap-1.5 mb-3">
                  {paymentMethods.map(pm => {
                    const Icon = pm.icon;
                    return (
                      <button
                        key={pm.id}
                        onClick={() => { setPaymentMethod(pm.id); setCreditWarning(null); setCreditOverride(false); }}
                        className={`flex flex-col items-center gap-1 py-2 rounded-lg text-[9px] font-semibold cursor-pointer transition-all ${
                          paymentMethod === pm.id
                            ? 'bg-brand text-[#050a15] shadow-[0_0_10px_rgba(2,195,154,0.3)]'
                            : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {pm.label}
                      </button>
                    );
                  })}
                </div>

                {/* UDHAAR (Credit) Sale — Customer Selection */}
                {paymentMethod === 'credit' && (
                  <div className="bg-slate-950/60 border border-amber-500/20 rounded-lg p-3 mb-3 space-y-2">
                    <p className="text-[10px] text-amber-400 font-bold uppercase font-mono flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Udhaar (Credit) Sale
                    </p>
                    {customers.length === 0 ? (
                      <p className="text-[10px] text-red-400">Koi customer nahi mila. Pehle Customers page se customer banayein.</p>
                    ) : (
                      <>
                        <div>
                          <label className="block text-[9px] text-slate-400 mb-1 font-mono uppercase">Select Customer *</label>
                          <select
                            value={selectedCustomerId}
                            onChange={e => { setSelectedCustomerId(e.target.value); setCreditWarning(null); setCreditOverride(false); }}
                            className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-1.5 rounded text-xs focus:outline-none focus:border-brand"
                          >
                            <option value="">-- Select Customer --</option>
                            {customers.map(c => {
                              const out = outstandingMap.get(c.id) || 0;
                              return (
                                <option key={c.id} value={c.id}>
                                  {c.name} — {c.phone} {out > 0 ? `(Udhaar: ${profile.currency} ${out.toLocaleString()})` : ''}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                        {selectedCustomerId && (() => {
                          const cust = customers.find(c => c.id === selectedCustomerId);
                          const custOutstanding = cust ? (outstandingMap.get(cust.id) || 0) : 0;
                          const newOutstanding = custOutstanding + (total - creditAmountPaid);
                          const limit = cust?.credit_limit || 0;
                          const utilPercent = limit > 0 ? Math.min(150, (newOutstanding / limit) * 100) : 0;
                          const gaugeColor = utilPercent >= 100 ? 'bg-red-500' : utilPercent >= 80 ? 'bg-amber-500' : 'bg-brand';
                          return (
                          <>
                            {/* Credit Limit Gauge */}
                            {limit > 0 && (
                              <div className="bg-slate-950/60 border border-slate-800/50 rounded p-2 space-y-1">
                                <div className="flex justify-between text-[9px] text-slate-400">
                                  <span>Credit Limit Usage</span>
                                  <span className={`font-mono font-bold ${utilPercent >= 100 ? 'text-red-400' : utilPercent >= 80 ? 'text-amber-400' : 'text-brand'}`}>
                                    {utilPercent.toFixed(0)}%
                                  </span>
                                </div>
                                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full ${gaugeColor} transition-all`}
                                    style={{ width: `${Math.min(100, utilPercent)}%` }}
                                  />
                                </div>
                                <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                                  <span>{profile.currency} {newOutstanding.toLocaleString()}</span>
                                  <span>Limit: {profile.currency} {limit.toLocaleString()}</span>
                                </div>
                              </div>
                            )}
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="block text-[9px] text-slate-400 mb-1 font-mono uppercase">Amount Paid Now</label>
                                <input
                                  type="number"
                                  value={creditAmountPaid}
                                  onChange={e => {
                                    setCreditAmountPaid(Math.max(0, Number(e.target.value)));
                                    setCreditOverride(false); // Reset override when amount changes
                                    setCreditWarning(null);
                                  }}
                                  placeholder="0 = full udhaar"
                                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-1.5 rounded text-xs focus:outline-none focus:border-brand font-mono"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] text-slate-400 mb-1 font-mono uppercase">Due Date (optional)</label>
                                <input
                                  type="date"
                                  value={creditDueDate}
                                  onChange={e => setCreditDueDate(e.target.value)}
                                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-1.5 rounded text-xs focus:outline-none focus:border-brand font-mono"
                                />
                              </div>
                            </div>
                            <div className="flex justify-between text-[10px] text-slate-400">
                              <span>Remaining Udhaar: </span>
                              <span className="font-mono text-amber-400">{profile.currency} {(total - creditAmountPaid).toLocaleString()}</span>
                            </div>
                          </>
                          );
                        })()}
                        {creditWarning && (
                          <div className="bg-red-500/10 border border-red-500/30 rounded p-2 space-y-1.5">
                            <p className="text-[10px] text-red-400">{creditWarning}</p>
                            {isManagerOrAbove ? (
                              <label className="flex items-center gap-1.5 text-[10px] text-slate-300 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={creditOverride}
                                  onChange={e => setCreditOverride(e.target.checked)}
                                  className="cursor-pointer"
                                />
                                Owner/Manager override — limit exceed karne par bhi sale complete karein
                              </label>
                            ) : (
                              <p className="text-[9px] text-slate-500">Override ke liye Owner/Manager login karein.</p>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Totals */}
                <div className="bg-slate-950/60 rounded-lg p-3 space-y-1.5 mb-3 border border-slate-800/50">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Subtotal</span>
                    <span className="font-mono">{profile.currency} {subtotal.toLocaleString()}</span>
                  </div>
                  {totalDiscountAmount > 0 && (
                    <div className="flex justify-between text-[11px] text-amber-400">
                      <span>Discount{clampedDiscount > 0 ? ` (${clampedDiscount}%)` : ''}</span>
                      <span className="font-mono">- {profile.currency} {totalDiscountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  {taxAmount > 0 && (
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Tax ({profile.tax_rate}%)</span>
                      <span className="font-mono">{profile.currency} {taxAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-brand pt-1.5 border-t border-slate-800">
                    <span>Total</span>
                    <span className="font-mono">{profile.currency} {total.toLocaleString()}</span>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={handleCheckout}
                  className="w-full glow-btn py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle className="h-4 w-4" />
                  Complete Sale
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* MODULE 3: Substitute Switcher Modal (via portal — bypasses   */}
      {/* Framer Motion transform stacking context)                    */}
      {/* ============================================================ */}
      {substituteModal.open && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[60] bg-slate-950/95 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-brand/30 rounded-xl p-6 max-w-2xl w-full my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Repeat className="h-5 w-5 text-brand" />
                  Substitute Recommendations
                </h3>
                {substituteModal.searchedMed && (
                  <p className="text-xs text-slate-400 mt-1">
                    Out of stock: <span className="text-red-400 font-semibold">{substituteModal.searchedMed.name}</span>
                    {substituteModal.searchedMed.generic_name && (
                      <span> · {substituteModal.searchedMed.generic_name} {substituteModal.searchedMed.strength}</span>
                    )}
                  </p>
                )}
              </div>
              <button
                onClick={() => setSubstituteModal({ open: false, searchedMed: null, substitutes: [], loading: false })}
                className="text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {substituteModal.loading ? (
              <div className="text-center py-12">
                <div className="inline-block w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-sm text-slate-400">Substitutes dhoondh rahe hain...</p>
              </div>
            ) : substituteModal.substitutes.length === 0 ? (
              <div className="text-center py-12">
                <AlertCircle className="h-10 w-10 text-amber-400/50 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-300">Koi substitute nahi mila</p>
                <p className="text-xs text-slate-400 mt-2 max-w-xs mx-auto">
                  {substituteModal.searchedMed?.generic_name
                    ? `"${substituteModal.searchedMed.generic_name}" (${substituteModal.searchedMed.strength || 'N/A'}) ka koi aur brand stock mein nahi hai.`
                    : 'Is medicine ka generic data available nahi hai aur koi similar item stock mein nahi mila.'
                  }
                </p>
                <div className="mt-4 bg-slate-950/60 border border-slate-800/50 rounded-lg p-3 text-left max-w-xs mx-auto">
                  <p className="text-[10px] text-slate-500 uppercase font-mono mb-1">Suggested Actions:</p>
                  <ul className="text-[11px] text-slate-400 space-y-1">
                    <li>• Ye dawa manually order karein (Purchase Orders page)</li>
                    <li>• Customer ko doosri jagah refer karein</li>
                    <li>• Stock Receiving (AI) se naya batch add karein</li>
                  </ul>
                </div>
              </div>
            ) : (
              <>
                <p className="text-[10px] text-slate-500 mb-3">
                  💡 {substituteModal.substitutes.length} substitutes found · Sorted by profit margin (highest first)
                  {currentSellerRole === 'seller' && (
                    <span className="block mt-1 text-amber-400/80">⚠️ Margin data hidden for sellers — green badge = top recommendation</span>
                  )}
                </p>
                <div className="space-y-2">
                  {substituteModal.substitutes.map((sub, idx) => (
                    <div
                      key={sub.medicine_id}
                      className={`rounded-lg p-3 border transition-all ${
                        sub.is_top_recommendation
                          ? 'bg-brand/10 border-brand/40 shadow-[0_0_15px_rgba(2,195,154,0.15)]'
                          : 'bg-slate-950/40 border-slate-800/50'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <p className="text-sm font-bold text-slate-100">{sub.name}</p>
                            {sub.is_top_recommendation && (
                              <span className="inline-flex items-center gap-1 bg-brand/20 text-brand border border-brand/40 px-2 py-0.5 rounded-full text-[9px] font-bold">
                                <Award className="h-2.5 w-2.5" /> TOP PICK
                              </span>
                            )}
                            {sub.is_pinned && (
                              <span className="bg-amber-500/20 text-amber-400 border border-amber-500/40 px-2 py-0.5 rounded-full text-[9px] font-bold">
                                📌 PINNED
                              </span>
                            )}
                            {/* Multi-layer match badge */}
                            {sub.match_layer && (
                              <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-bold border ${
                                sub.match_layer === 1 ? 'bg-brand/10 text-brand border-brand/20' :
                                sub.match_layer === 2 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                sub.match_layer === 3 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                sub.match_layer === 4 ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                'bg-slate-500/10 text-slate-400 border-slate-500/20'
                              }`} title={sub.match_reason}>
                                {sub.match_layer === 1 ? 'L1: Exact' :
                                 sub.match_layer === 2 ? 'L2: Normalized' :
                                 sub.match_layer === 3 ? 'L3: Fuzzy' :
                                 sub.match_layer === 4 ? 'L4: Name-based' :
                                 'L5: Category'}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500">
                            {sub.brand} · {sub.dosage_form} · Stock: {sub.stock} {sub.unit}
                            {sub.generic_name && <span> · {sub.generic_name} {sub.strength}</span>}
                          </p>
                          {sub.match_layer && sub.match_layer >= 4 && (
                            <p className="text-[9px] text-slate-600 mt-0.5 italic">{sub.match_reason}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-brand font-mono">{profile.currency} {sub.sale_price}</p>
                          {/* RBAC: Owner/Manager see raw margin, Seller does NOT */}
                          {'margin_pct' in sub && (
                            <p className="text-[10px] text-emerald-400 font-mono font-bold">
                              Margin: {sub.margin_pct}% ({profile.currency} {sub.margin_abs})
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          // Add substitute to cart
                          const medObj = medicines.find(m => m.id === sub.medicine_id);
                          if (medObj) {
                            addToCart(medObj);
                            setSubstituteModal({ open: false, searchedMed: null, substitutes: [], loading: false });
                          }
                        }}
                        className="mt-2 w-full bg-slate-800 hover:bg-brand text-slate-200 hover:text-[#050a15] rounded-md py-1.5 text-[11px] font-bold cursor-pointer transition-all"
                      >
                        Add to Cart
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      , document.body)}

      {/* Invoice Modal */}
      {showInvoice && lastSale && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-xl p-6 max-w-sm w-full space-y-4 print-area">
            <div className="text-center border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold">{profile.pharmacy_name}</h2>
              <p className="text-xs text-slate-500">{profile.address}, {profile.city}</p>
              <p className="text-xs text-slate-500">{profile.phone}</p>
              {profile.license_number && <p className="text-[10px] text-slate-400">License: {profile.license_number}</p>}
            </div>

            <div className="text-xs space-y-1">
              <div className="flex justify-between"><span className="text-slate-500">Invoice:</span><span className="font-bold font-mono">{lastSale.invoice_number}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Date:</span><span>{new Date(lastSale.sale_date).toLocaleString()}</span></div>
              {lastSale.patient_name && <div className="flex justify-between"><span className="text-slate-500">Patient:</span><span>{lastSale.patient_name}</span></div>}
              <div className="flex justify-between"><span className="text-slate-500">Cashier:</span><span>{lastSale.seller_name}</span></div>
            </div>

            <div className="border-t border-b border-slate-200 py-2 space-y-1">
              {lastSale.items.map((item, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <span className="flex-1">{item.medicine_name} × {item.quantity}</span>
                  <span className="font-mono">{profile.currency} {item.total.toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span className="font-mono">{profile.currency} {lastSale.subtotal.toLocaleString()}</span></div>
              {lastSale.discount_amount > 0 && <div className="flex justify-between text-amber-600"><span>Discount</span><span className="font-mono">- {profile.currency} {lastSale.discount_amount.toLocaleString()}</span></div>}
              {lastSale.tax_amount > 0 && <div className="flex justify-between"><span className="text-slate-500">Tax</span><span className="font-mono">{profile.currency} {lastSale.tax_amount.toLocaleString()}</span></div>}
              <div className="flex justify-between text-base font-bold pt-1 border-t border-slate-200"><span>Total</span><span className="font-mono">{profile.currency} {lastSale.total_amount.toLocaleString()}</span></div>
              <div className="flex justify-between text-slate-500"><span>Payment</span><span className="capitalize">{lastSale.payment_method}</span></div>
            </div>

            <p className="text-center text-[10px] text-slate-400 pt-2">Thank you for your purchase!</p>

            <div className="flex gap-2 no-print">
              <button onClick={() => window.print()} className="flex-1 bg-slate-900 text-white py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
                <Printer className="h-4 w-4" /> Print
              </button>
              <button onClick={() => setShowInvoice(false)} className="flex-1 bg-slate-200 text-slate-700 py-2 rounded-lg text-xs font-semibold cursor-pointer">
                New Sale
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* BATCH SELECTOR POPUP — for multi-batch medicines             */}
      {/* Shows when a medicine has multiple batches with different    */}
      {/* expiry dates or prices. Seller selects which batch to sell.  */}
      {/* ============================================================ */}
      {batchSelectorMed && batchSelectorBatches.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => { setBatchSelectorMed(null); setBatchSelectorBatches([]); }}>
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 max-w-md w-full mx-4 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-100">Select Batch</h3>
              <button onClick={() => { setBatchSelectorMed(null); setBatchSelectorBatches([]); }} className="text-slate-400 hover:text-slate-200">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              <span className="font-semibold text-slate-200">{batchSelectorMed.name}</span> has {batchSelectorBatches.length} batches available.
              Select the batch to sell from (FEFO — soonest expiry first):
            </p>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {batchSelectorBatches.map((batch, i) => {
                const batchPrice = batch.sale_price ?? batchSelectorMed.sale_price;
                const expiryDate = new Date(batch.expiry_date);
                const daysToExpiry = Math.ceil((expiryDate.getTime() - Date.now()) / 86400000);
                const isExpiringSoon = daysToExpiry <= 90;
                // FEATURE: Show packaging variant badge if different from default
                const batchUpp = batch.units_per_pack || batchSelectorMed.units_per_pack || batchSelectorMed.pack_size || 1;
                const medUpp = batchSelectorMed.units_per_pack || batchSelectorMed.pack_size || 1;
                const isPackagingVariant = batchUpp !== medUpp;
                return (
                  <button
                    key={batch.id}
                    onClick={() => addBatchToCart(batch)}
                    className={`w-full text-left rounded-lg border p-3 transition-all hover:border-brand/40 hover:bg-brand/5 ${
                      i === 0 ? 'border-brand/30 bg-brand/5' : 'border-slate-700/50 bg-slate-950/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${i === 0 ? 'bg-brand/20 text-brand' : 'bg-slate-800 text-slate-400'}`}>
                          {i === 0 ? 'FEFO' : `Batch ${String.fromCharCode(65 + i)}`}
                        </span>
                        {isPackagingVariant && (
                          <span className="text-[9px] bg-purple-500/15 text-purple-400 border border-purple-500/20 px-1.5 py-0.5 rounded font-bold">
                            {batchUpp}/pack variant
                          </span>
                        )}
                        {isExpiringSoon && (
                          <span className="text-[10px] text-amber-400">⚠ Expires in {daysToExpiry}d</span>
                        )}
                      </div>
                      <span className="text-xs text-slate-500">{batch.batch_number}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
                      <div>
                        <div className="text-slate-500">Qty</div>
                        <div className="text-slate-200 font-semibold">{batch.quantity}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">Expiry</div>
                        <div className="text-slate-200 font-semibold">{formatDisplay(batch.expiry_date)}</div>
                      </div>
                      <div>
                        <div className="text-slate-500">Price</div>
                        <div className="text-slate-200 font-semibold">Rs.{batchPrice.toFixed(2)}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SELL-MODE POPUP — Full Pack vs Individual Units              */}
      {/* Shows when a medicine has units_per_pack > 1 (e.g., 10 tabs  */}
      {/* per strip). Seller chooses: sell full pack or individual    */}
      {/* tablets/capsules with proportional pricing.                  */}
      {/* ============================================================ */}
      {unitSellMed && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => { setUnitSellMed(null); setUnitSellQty(1); }}>
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 max-w-md w-full mx-4 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-100">Sell Mode</h3>
              <button onClick={() => { setUnitSellMed(null); setUnitSellQty(1); }} className="text-slate-400 hover:text-slate-200">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-slate-950/40 border border-slate-700/50 rounded-lg p-3 space-y-1 text-xs">
              <div className="text-slate-200 font-semibold">{unitSellMed.name}</div>
              {(() => {
                const upp = unitSellMed.units_per_pack || unitSellMed.pack_size || 1;
                const packPrice = unitSellMed.sale_price || 0;
                const perUnitPrice = unitSellMed.per_unit_price || (upp > 0 ? packPrice / upp : packPrice);
                return (
                  <>
                    <div className="text-slate-400">
                      Pack Price: <span className="text-brand font-semibold">Rs.{packPrice.toFixed(2)}</span>
                      {' '}({upp} units per pack)
                    </div>
                    <div className="text-slate-400">
                      Per Unit: <span className="text-brand font-semibold">Rs.{perUnitPrice.toFixed(2)}</span>
                    </div>
                    <div className="text-slate-400">
                      Stock: {unitSellMed.total_stock} packs ({unitSellMed.total_stock * upp} units)
                    </div>
                  </>
                );
              })()}
            </div>

            {/* INDIVIDUAL UNITS option — FIRST (unit size pehle, pack size baad mein) */}
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-100">Per Unit (Tablets/Capsules)</div>
                  <div className="text-xs text-slate-400">Sell individual units — pack break hoga</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setUnitSellQty(Math.max(1, unitSellQty - 1))}
                    className="h-7 w-7 rounded border border-slate-600 text-slate-300 hover:bg-slate-800 cursor-pointer"
                  >
                    <Minus className="h-3 w-3 mx-auto" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={unitSellQty}
                    onChange={e => setUnitSellQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 bg-slate-900 border border-slate-700 text-slate-200 text-center rounded px-2 py-1 text-sm"
                  />
                  <button
                    onClick={() => setUnitSellQty(unitSellQty + 1)}
                    className="h-7 w-7 rounded border border-slate-600 text-slate-300 hover:bg-slate-800 cursor-pointer"
                  >
                    <Plus className="h-3 w-3 mx-auto" />
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <div className="text-xs text-slate-400">
                  {unitSellQty} × Rs.{(() => {
                    const upp = unitSellMed.units_per_pack || unitSellMed.pack_size || 1;
                    const pp = unitSellMed.per_unit_price || (upp > 0 ? (unitSellMed.sale_price || 0) / upp : (unitSellMed.sale_price || 0));
                    return pp.toFixed(2);
                  })()}
                </div>
                <div className="text-amber-400 font-bold">
                  Rs.{(() => {
                    const upp = unitSellMed.units_per_pack || unitSellMed.pack_size || 1;
                    const pp = unitSellMed.per_unit_price || (upp > 0 ? (unitSellMed.sale_price || 0) / upp : (unitSellMed.sale_price || 0));
                    return (unitSellQty * pp).toFixed(2);
                  })()}
                </div>
              </div>
              <button
                onClick={addUnitsToCart}
                className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 py-2 rounded-lg text-sm font-bold cursor-pointer"
              >
                Add {unitSellQty} Units to Cart
              </button>
            </div>

            {/* FULL PACK option — SECOND (pack size baad mein) */}
            <button
              onClick={addFullPackToCart}
              className="w-full text-left rounded-lg border border-brand/30 bg-brand/5 p-3 hover:bg-brand/10 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-100">Full Pack (Box)</div>
                  <div className="text-xs text-slate-400">1 pack ({unitSellMed.units_per_pack || unitSellMed.pack_size || 1} units)</div>
                </div>
                <div className="text-brand font-bold">Rs.{(unitSellMed.sale_price || 0).toFixed(2)}</div>
              </div>
            </button>
          </div>
        </div>
      , document.body)}
    </div>
  );
}


