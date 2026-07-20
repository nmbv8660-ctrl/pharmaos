'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  TrendingUp, AlertTriangle, Calendar, Printer,
  ArrowUpRight, Package, Sparkles, Plus, ShoppingBag,
  Clock, DollarSign, Activity, Download, Monitor, Phone,
  CheckCircle, Building2
} from 'lucide-react';
import { getSalesForActiveBranch as getSales, getMedicinesForActiveBranch as getMedicines, getInventoryForActiveBranch as getInventory, getExpensesForActiveBranch as getExpenses, getProfile, getInventorySummaryForActiveBranch as getInventorySummary, getTotalUdhaarOutstanding, getPendingReorderDraftsCount, getAutoReorderDrafts, getRefillsDueWithin, markRefillReminderSent, getLatestDailyReport, markReportViewed, getUnviewedReportsCount, getActiveBranchLabel } from '@/lib/pharma/store';
import { getLicenseDaysRemaining, isLicenseExpiringSoon, getTrialDaysRemaining, getAccountPlan } from '@/lib/pharma/pricing';
import { usePWAInstall } from '@/lib/pharma/use-pwa-install';
import type { Sale, Medicine, Inventory, AppRoute } from '@/lib/pharma/types';

interface DashboardViewProps {
  onNavigate: (route: AppRoute) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const [sales, setSales] = useState<Sale[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Sale | null>(null);
  const [timeRange, setTimeRange] = useState<'1d' | '7d' | '30d' | '90d'>('1d');
  const { isInstalled, promptInstall } = usePWAInstall();

  useEffect(() => {
    // PERF: Only load recent sales (last 200) — not the entire sales history.
    // The dashboard only shows today's sales + 7-day trend + 6 recent invoices.
    // Loading all sales causes unbounded memory growth as invoices accumulate.
    const allSales = getSales();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSales(allSales.slice(0, 200));

    // PERF: Load medicines LAZILY (after initial render) — the 23K medicine
    // array is only needed for the category distribution chart. The KPI cards
    // use getInventorySummary() which doesn't need the full array.
    // This prevents the dashboard from blocking on a 10MB catalog load.
    setTimeout(() => {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMedicines(getMedicines());
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInventory(getInventory());
    }, 100);
  }, []);

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todaySales = sales.filter(s => s.sale_date.split('T')[0] === todayStr);
    const totalSalesToday = todaySales.reduce((acc, s) => acc + s.total_amount, 0);

    // CRITICAL: Use shared getInventorySummary() — only counts actively stocked medicines.
    const invSummary = getInventorySummary();

    const recentSales = sales.slice(0, 6);
    const totalRevenue = sales.reduce((acc, s) => acc + s.total_amount, 0);

    return {
      todaySalesCount: todaySales.length,
      totalSalesToday,
      lowStockMeds: invSummary.low_stock_medicines,
      outOfStockCount: invSummary.out_of_stock,
      expiringCount: invSummary.expiring_soon,
      recentSales,
      totalRevenue,
      totalInventoryValue: invSummary.total_inventory_value,
      totalUdhaar: getTotalUdhaarOutstanding(),
    };
  }, [sales, medicines, inventory]);

  const { todaySalesCount, totalSalesToday, lowStockMeds, outOfStockCount, expiringCount, recentSales, totalRevenue, totalInventoryValue, totalUdhaar } = stats;

  // ============================================================
  // TIME-RANGE FILTERED SALES (Issue 11 — Dashboard time-range toggle)
  // Supports: 1d (today), 7d (last 7 days), 30d (last 30 days), 90d (last 3 months)
  // ============================================================
  const rangeDays = timeRange === '1d' ? 1 : timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
  const rangeLabels: Record<string, string> = { '1d': 'Today', '7d': 'Last 7 Days', '30d': 'Last 30 Days', '90d': 'Last 3 Months' };

  const filteredSales = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - rangeDays);
    cutoff.setHours(0, 0, 0, 0);
    return sales.filter(s => new Date(s.sale_date) >= cutoff);
  }, [sales, rangeDays]);

  const rangeStats = useMemo(() => {
    const totalRevenue = filteredSales.reduce((acc, s) => acc + s.total_amount, 0);
    const invoiceCount = filteredSales.length;
    return { totalRevenue, invoiceCount };
  }, [filteredSales]);

  // Trend chart — adapts to selected time range
  const trendData = useMemo(() => {
    const numPoints = timeRange === '1d' ? 7 : timeRange === '7d' ? 7 : timeRange === '30d' ? 10 : 12;
    const daysPerPoint = Math.ceil(rangeDays / numPoints);
    return Array.from({ length: numPoints }, (_, i) => {
      const endDay = (numPoints - 1 - i) * daysPerPoint;
      const startDay = endDay + daysPerPoint;
      const endDate = new Date();
      endDate.setDate(endDate.getDate() - endDay);
      endDate.setHours(23, 59, 59, 999);
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - startDay);
      startDate.setHours(0, 0, 0, 0);

      const periodSales = sales.filter(s => {
        const d = new Date(s.sale_date);
        return d >= startDate && d <= endDate;
      });
      const revenue = periodSales.reduce((acc, s) => acc + s.total_amount, 0);
      const label = timeRange === '1d'
        ? endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        : `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      return { label, revenue, count: periodSales.length };
    });
  }, [sales, timeRange, rangeDays]);

  const maxRevenue = Math.max(...trendData.map(d => d.revenue), 1000);

  const categoryDistribution = useMemo(() => {
    if (medicines.length === 0) return [];
    const cats: Record<string, number> = {};
    medicines.forEach(m => {
      const g = m.sub_category || 'General Medicines';
      cats[g] = (cats[g] || 0) + 1;
    });
    const colors: Record<string, string> = {
      'General Medicines': '#02c39a',
      'Organic': '#84cc16',
      'Homeopathic': '#34d399',
      'Organic Health': '#10b981',
      'Organic & Herbal': '#22c55e',
      'Personal Care - Skin Care': '#fbbf24',
      'Personal Care - Hair & Nail Care': '#f59e0b',
      'Personal Care - Oral Hygiene': '#facc15',
      'Personal Care - Fragrances': '#fb923c',
      'Oral Hygiene': '#eab308',
      'Baby Care - Baby Nutrition': '#f87171',
      'Baby Care - Baby Bath': '#fca5a5',
      'Baby Care - Baby Essentials': '#fda4af',
      'Lifestyle & Fitness - Daily Well-being': '#60a5fa',
      "Lifestyle & Fitness - Men's & Women's Health": '#3b82f6',
      'Lifestyle & Fitness - Elder Care': '#2563eb',
    };
    return Object.entries(cats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, count]) => ({ name, count, color: colors[name] || '#64748b' }));
  }, [medicines]);

  const profile = getProfile();
  const currency = profile.currency || 'PKR';

  const kpis = [
    {
      label: `${rangeLabels[timeRange]} Sales`,
      value: `${currency} ${rangeStats.totalRevenue.toLocaleString()}`,
      sub: `${rangeStats.invoiceCount} invoices in range`,
      icon: TrendingUp,
      color: 'text-brand',
      bg: 'bg-brand/10',
      border: 'border-brand/15',
      glow: 'shadow-[0_0_12px_rgba(2,195,154,0.1)]',
    },
    {
      label: 'Total Revenue',
      value: `${currency} ${totalRevenue.toLocaleString()}`,
      sub: `${sales.length} total invoices`,
      icon: DollarSign,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/15',
      glow: '',
    },
    {
      label: 'Inventory Value',
      value: `${currency} ${totalInventoryValue.toLocaleString()}`,
      sub: `${medicines.length} medicine formulas`,
      icon: Package,
      color: 'text-slate-300',
      bg: 'bg-slate-700/30',
      border: 'border-slate-700',
      glow: '',
    },
    {
      label: 'Critical Alerts',
      value: `${lowStockMeds.length + expiringCount}`,
      sub: `${lowStockMeds.length} low stock, ${expiringCount} expiring`,
      icon: AlertTriangle,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/15',
      glow: '',
      onClick: () => onNavigate('expiry-alerts'),
    },
    {
      label: 'Outstanding Udhaar',
      value: `${currency} ${totalUdhaar.toLocaleString()}`,
      sub: totalUdhaar > 0 ? 'Customer credit pending' : 'All clear',
      icon: Clock,
      color: totalUdhaar > 0 ? 'text-red-400' : 'text-brand',
      bg: totalUdhaar > 0 ? 'bg-red-500/10' : 'bg-brand/10',
      border: totalUdhaar > 0 ? 'border-red-500/15' : 'border-brand/15',
      glow: '',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">

      {/* ============================================================ */}
      {/* LICENSE COUNTDOWN + RENEWAL REMINDER BANNER                   */}
      {/* Shows when plan is active: days remaining + urgent reminder   */}
      {/* when ≤2 days left                                            */}
      {/* ============================================================ */}
      <LicenseBanner onNavigate={onNavigate} />

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand/10 via-slate-950/70 to-slate-950/40 border border-brand/25 rounded-xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-[0_0_30px_rgba(2,195,154,0.03)] backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Sparkles className="h-5 w-5 text-brand animate-pulse" />
            <h2 className="text-xl font-bold text-slate-100 tracking-wide">{profile.pharmacy_name || 'PharmaOS'} Workstation</h2>
            <span className="inline-flex items-center gap-1 bg-brand/10 text-brand border border-brand/20 px-2 py-0.5 rounded-md text-[10px] font-bold">
              <Building2 className="h-3 w-3" />
              {getActiveBranchLabel()}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            System synchronized. <strong className="text-brand font-bold">{medicines.length} medicine formulas</strong> loaded with live batch inventory.
          </p>
          {/* FEATURE 1: Auto-reorder notification badge */}
          {(() => {
            const pendingCount = getPendingReorderDraftsCount();
            if (pendingCount === 0) return null;
            return (
              <button
                onClick={() => onNavigate('reorder-drafts' as any)}
                className="mt-2 inline-flex items-center gap-2 bg-amber-500/10 text-amber-400 border border-amber-500/30 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer hover:bg-amber-500/20 transition-colors"
              >
                <Package className="h-4 w-4 animate-pulse" />
                {pendingCount} naye reorder-draft{pendingCount > 1 ? 's' : ''} ready hain — Review karein
              </button>
            );
          })()}
        </div>
        <div className="flex gap-2.5 flex-wrap">
          <button
            onClick={() => onNavigate('billing')}
            className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            New Sale
          </button>
          <button
            onClick={() => onNavigate('ai-agents')}
            className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all hover:border-slate-700"
          >
            <Sparkles className="h-4 w-4" />
            AI Assistants
          </button>
          {!isInstalled && (
            <button
              onClick={async () => {
                const result = await promptInstall();
                if (result === 'installed') {
                  alert('PharmaOS installed successfully! Check your desktop for the icon.');
                } else if (result === 'dismissed') {
                  // User dismissed — do nothing
                } else if (result === 'instructions') {
                  // Browser doesn't support in-app install — show manual steps
                  alert(
                    'Install PharmaOS as Desktop App\n\n' +
                    'Chrome/Edge:\n' +
                    '• Address bar ke right side mein install icon (⊕) dhoondein\n' +
                    '• Ya Menu (⋮/⋯) → "Install PharmaOS..." / "Install this site as an app"\n\n' +
                    'Safari (Mac):\n' +
                    '• File menu → "Add to Dock"\n\n' +
                    'Firefox:\n' +
                    '• Address bar → "Install" button\n\n' +
                    'Install karne ke baad PharmaOS desktop app ke tor par khulega bina URL bar ke.'
                  );
                }
              }}
              className="flex items-center gap-1.5 bg-brand/20 text-brand border border-brand/40 hover:bg-brand/30 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all"
            >
              <Download className="h-4 w-4" />
              Install to Desktop
            </button>
          )}
        </div>
      </div>

      {/* Time-Range Toggle (Issue 11) */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Time Range:</span>
        {(['1d', '7d', '30d', '90d'] as const).map(r => (
          <button
            key={r}
            onClick={() => setTimeRange(r)}
            className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              timeRange === r
                ? 'bg-brand text-[#050a15] shadow-[0_0_10px_rgba(2,195,154,0.2)]'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
            }`}
          >
            {rangeLabels[r]}
          </button>
        ))}
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          const isClickable = !!kpi.onClick;
          return (
            <div
              key={idx}
              onClick={kpi.onClick}
              className={`immersive-card p-5 rounded-xl flex items-center justify-between ${isClickable ? 'cursor-pointer hover:border-amber-500/40 hover:bg-amber-500/5 transition-all' : ''}`}
            >
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider block">{kpi.label}</span>
                <span className={`text-xl font-mono font-bold ${kpi.color}`}>{kpi.value}</span>
                <span className="text-[10px] text-slate-500 block">{kpi.sub}</span>
              </div>
              <div className={`${kpi.bg} p-3 rounded-xl ${kpi.color} border ${kpi.border} ${kpi.glow}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Sales Trend Chart */}
        <div className="lg:col-span-8 immersive-card rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">Sales Revenue — {rangeLabels[timeRange]}</h3>
              <p className="text-[10px] text-slate-500 font-mono">REVENUE_TREND</p>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-brand font-mono font-bold">
              <Activity className="h-3 w-3 animate-pulse" />
              LIVE
            </div>
          </div>

          <div className="flex items-end justify-between gap-2 h-48 pt-4">
            {trendData.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="text-[9px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {currency} {d.revenue.toLocaleString()}
                </div>
                <div className="w-full bg-slate-950/50 rounded-t-lg relative flex items-end" style={{ height: '160px' }}>
                  <div
                    className="w-full bg-gradient-to-t from-brand to-emerald-400 rounded-t-lg transition-all duration-500 hover:from-brand-hover hover:to-emerald-300 shadow-[0_0_10px_rgba(2,195,154,0.2)]"
                    style={{ height: `${Math.max((d.revenue / maxRevenue) * 100, 2)}%` }}
                  />
                </div>
                <div className="text-center">
                  <div className="text-[9px] text-slate-500 font-mono">{d.label}</div>
                  <div className="text-[9px] text-slate-600">{d.count} inv</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="lg:col-span-4 immersive-card rounded-xl p-5 space-y-4">
          <h3 className="font-semibold text-slate-100 text-sm">Product Groups</h3>
          <div className="space-y-3">
            {categoryDistribution.map((cat, idx) => {
              const total = medicines.length;
              const pct = (cat.count / total) * 100;
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs gap-2">
                    <span className="text-slate-300 font-medium truncate" title={cat.name}>{cat.name}</span>
                    <span className="font-mono text-slate-400 shrink-0">{cat.count}</span>
                  </div>
                  <div className="h-2 bg-slate-950/60 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: cat.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Sales & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Sales */}
        <div className="lg:col-span-7 immersive-card rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-slate-100 text-sm">Recent Invoices</h3>
            <button
              onClick={() => onNavigate('reports')}
              className="text-[10px] text-brand hover:text-brand-hover font-semibold flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>

          {recentSales.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              <ShoppingBag className="h-8 w-8 mx-auto mb-2 opacity-50" />
              No sales yet. Start billing to see records here.
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {recentSales.map(sale => (
                <div
                  key={sale.id}
                  onClick={() => setSelectedInvoice(sale)}
                  className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 flex justify-between items-center hover:border-brand/30 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-brand/10 p-2 rounded-lg text-brand border border-brand/15">
                      <ShoppingBag className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-200 font-mono">{sale.invoice_number}</p>
                      <p className="text-[10px] text-slate-500">
                        {sale.items.length} items • {new Date(sale.sale_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-brand font-mono">{currency} {sale.total_amount.toLocaleString()}</p>
                    <p className="text-[10px] text-slate-500 capitalize">{sale.payment_method}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-5 immersive-card rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-slate-100 text-sm">Low Stock Alerts</h3>
            <button
              onClick={() => onNavigate('medicines')}
              className="text-[10px] text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              Manage <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>

          {lowStockMeds.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
              All stocks are healthy.
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {lowStockMeds.slice(0, 8).map(med => (
                <div key={med.id} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 flex justify-between items-center">
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{med.name}</p>
                    <p className="text-[10px] text-slate-500">{med.category} • {med.manufacturer}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold font-mono ${med.total_stock === 0 ? 'text-red-400' : 'text-amber-400'}`}>
                      {med.total_stock}
                    </p>
                    <p className="text-[9px] text-slate-600">/ {med.reorder_level} min</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FEATURE 2: Refill Due Section — always visible (shows empty state when no refills) */}
      {(() => {
        const refillsDue = getRefillsDueWithin(3);
        return (
          <div className="immersive-card rounded-xl p-5 border border-sky-500/20">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2">
                <Clock className="h-4 w-4 text-sky-400" />
                Refill Due (Next 3 Days)
                <span className="text-[10px] bg-sky-500/20 text-sky-400 px-2 py-0.5 rounded-full font-bold">{refillsDue.length}</span>
              </h3>
              {refillsDue.length > 0 && (
                <button
                  onClick={() => window.print()}
                  className="text-[10px] text-slate-400 hover:text-brand font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="h-3 w-3" /> Print Slips
                </button>
              )}
            </div>
            {refillsDue.length === 0 ? (
              <div className="text-center py-6">
                <CheckCircle className="h-8 w-8 text-emerald-400/50 mx-auto mb-2" />
                <p className="text-xs text-slate-400">Koi refill due nahi hai.</p>
                <p className="text-[10px] text-slate-500 mt-1">
                  Customer sales ke 3 din pehle yahan refill reminders dikhenge.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {refillsDue.map(r => {
                  const daysLeft = Math.ceil((new Date(r.expected_refill_date).getTime() - Date.now()) / 86400000);
                  const isOverdue = daysLeft < 0;
                  return (
                    <div key={r.id} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 flex justify-between items-center">
                      <div>
                        <p className="text-xs font-semibold text-slate-200">{r.customer_name}</p>
                        <p className="text-[10px] text-slate-500">
                          {r.customer_phone} | {r.medicine_name} | Refill: {r.expected_refill_date}
                        </p>
                        <p className={`text-[10px] font-bold mt-0.5 ${isOverdue ? 'text-red-400' : daysLeft <= 1 ? 'text-orange-400' : 'text-sky-400'}`}>
                          {isOverdue ? `⚠️ ${Math.abs(daysLeft)} days OVERDUE` : `${daysLeft} day${daysLeft !== 1 ? 's' : ''} remaining`}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          markRefillReminderSent(r.id);
                          alert(`Reminder marked as sent for ${r.customer_name} (${r.medicine_name})`);
                          window.location.reload();
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded text-[10px] font-semibold cursor-pointer flex items-center gap-1"
                      >
                        <Phone className="h-3 w-3" /> Call Done
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* FEATURE 3: Daily Summary Report Card */}
      {(() => {
        const report = getLatestDailyReport();
        if (!report) return null;
        return (
          <div className={`immersive-card rounded-xl p-5 ${!report.viewed ? 'border-amber-500/30 bg-amber-500/5' : ''}`}>
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2">
                <Activity className="h-4 w-4 text-amber-400" />
                Daily Summary — {report.report_date}
                {!report.viewed && <span className="text-[9px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full font-bold">NEW</span>}
              </h3>
              {!report.viewed && (
                <button
                  onClick={() => { markReportViewed(report.id); window.location.reload(); }}
                  className="text-[10px] text-slate-500 hover:text-brand cursor-pointer"
                >
                  Dismiss
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-950/40 rounded-lg p-2">
                <span className="text-[9px] text-slate-500 uppercase block">Sales</span>
                <span className="text-sm font-bold text-brand font-mono">{currency} {report.total_sales_amount.toLocaleString()}</span>
                <span className="text-[9px] text-slate-500 block">{report.total_invoices} invoices</span>
              </div>
              <div className="bg-slate-950/40 rounded-lg p-2">
                <span className="text-[9px] text-slate-500 uppercase block">Net Profit</span>
                <span className={`text-sm font-bold font-mono ${report.net_profit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{currency} {report.net_profit.toLocaleString()}</span>
              </div>
              <div className="bg-slate-950/40 rounded-lg p-2">
                <span className="text-[9px] text-slate-500 uppercase block">Low Stock</span>
                <span className="text-sm font-bold text-amber-400 font-mono">{report.low_stock_count}</span>
                <span className="text-[9px] text-slate-500 block">{report.out_of_stock_count} out of stock</span>
              </div>
              <div className="bg-slate-950/40 rounded-lg p-2">
                <span className="text-[9px] text-slate-500 uppercase block">Expiring (30d)</span>
                <span className="text-sm font-bold text-red-400 font-mono">{report.expiring_30_days}</span>
                <span className="text-[9px] text-slate-500 block">{report.expiring_90_days} in 90d</span>
              </div>
              <div className="bg-slate-950/40 rounded-lg p-2">
                <span className="text-[9px] text-slate-500 uppercase block">Udhaar Outstanding</span>
                <span className="text-sm font-bold text-red-400 font-mono">{currency} {report.udhaar_outstanding.toLocaleString()}</span>
                <span className="text-[9px] text-slate-500 block">{report.udhaar_overdue_count} overdue</span>
              </div>
              <div className="bg-slate-950/40 rounded-lg p-2">
                <span className="text-[9px] text-slate-500 uppercase block">Expenses</span>
                <span className="text-sm font-bold text-slate-300 font-mono">{currency} {report.total_expenses.toLocaleString()}</span>
              </div>
              <div className="bg-slate-950/40 rounded-lg p-2">
                <span className="text-[9px] text-slate-500 uppercase block">Fraud Flags</span>
                <span className={`text-sm font-bold font-mono ${report.fraud_flags > 0 ? 'text-red-400' : 'text-brand'}`}>{report.fraud_flags}</span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Invoice Detail Modal */}
      {selectedInvoice && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4" onClick={() => setSelectedInvoice(null)}>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full space-y-4 print-area" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start no-print">
              <div>
                <h3 className="text-lg font-bold text-white">Invoice {selectedInvoice.invoice_number}</h3>
                <p className="text-xs text-slate-400">{new Date(selectedInvoice.sale_date).toLocaleString()}</p>
              </div>
              <button onClick={() => setSelectedInvoice(null)} className="text-slate-500 hover:text-slate-300 cursor-pointer">
                <X />
              </button>
            </div>

            <div className="space-y-2">
              {selectedInvoice.items.map((item, i) => (
                <div key={i} className="flex justify-between text-xs bg-slate-950/40 p-2 rounded border border-slate-800/50">
                  <span className="text-slate-300">{item.medicine_name} × {item.quantity}</span>
                  <span className="font-mono text-slate-200">{currency} {item.total.toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-800 pt-3 space-y-1 text-xs">
              <div className="flex justify-between text-slate-400"><span>Subtotal</span><span className="font-mono">{currency} {selectedInvoice.subtotal.toLocaleString()}</span></div>
              {selectedInvoice.discount_amount > 0 && <div className="flex justify-between text-amber-400"><span>Discount</span><span className="font-mono">- {currency} {selectedInvoice.discount_amount.toLocaleString()}</span></div>}
              <div className="flex justify-between text-slate-400"><span>Tax</span><span className="font-mono">{currency} {selectedInvoice.tax_amount.toLocaleString()}</span></div>
              <div className="flex justify-between text-base font-bold text-brand pt-1"><span>Total</span><span className="font-mono">{currency} {selectedInvoice.total_amount.toLocaleString()}</span></div>
            </div>

            <div className="flex gap-2 no-print">
              <button onClick={() => window.print()} className="flex-1 glow-btn py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
                <Printer className="h-4 w-4" /> Print
              </button>
              <button onClick={() => setSelectedInvoice(null)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded-lg text-xs font-semibold cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      , document.body)}
    </div>
  );
}

function X() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18"/><path d="m6 6 12 12"/>
    </svg>
  );
}

// ============================================================
// LICENSE BANNER — shows license countdown + renewal reminder
// ============================================================
// When plan is ACTIVE:
//   - Shows "License: X days remaining" badge (green/amber based on days)
//   - When ≤2 days: shows urgent renewal reminder banner with "Renew Now" button
// When plan is TRIAL:
//   - Shows "Trial: X days left" badge
// Dev account: no banner (unlimited)
// ============================================================

function LicenseBanner({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  const plan = getAccountPlan();
  if (!plan) return null; // old account, no plan info

  // Dev account — no banner
  const isDev = plan.tier === 'pro' && plan.status === 'active' && plan.planEnd === undefined;
  // Actually, let's check properly via the dev-account module
  // But to keep it simple: if status is active and planEnd exists, show countdown

  if (plan.status === 'trial') {
    const daysLeft = getTrialDaysRemaining();
    if (daysLeft <= 0) return null;
    return (
      <div className={`rounded-xl p-4 border flex items-center justify-between gap-4 ${
        daysLeft <= 1
          ? 'bg-red-500/10 border-red-500/40'
          : daysLeft <= 2
          ? 'bg-amber-500/10 border-amber-500/40'
          : 'bg-brand/10 border-brand/25'
      }`}>
        <div className="flex items-center gap-3">
          <Clock className={`h-5 w-5 ${daysLeft <= 1 ? 'text-red-400' : daysLeft <= 2 ? 'text-amber-400' : 'text-brand'}`} />
          <div>
            <p className="text-sm font-bold text-slate-100">
              Free Trial: {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left
            </p>
            <p className="text-[11px] text-slate-400">
              {daysLeft <= 2
                ? '⚠️ Trial jald khatam ho raha hai. Plan renew karein taake access continue rahe.'
                : 'Trial ke baad plan renew karein taake software lock na ho.'}
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('renew-plan')}
          className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
            daysLeft <= 2
              ? 'bg-amber-500 hover:bg-amber-400 text-slate-900'
              : 'bg-brand hover:bg-brand/90 text-[#050a15]'
          }`}
        >
          Renew Plan →
        </button>
      </div>
    );
  }

  if (plan.status === 'active') {
    const daysLeft = getLicenseDaysRemaining();
    const expiringSoon = isLicenseExpiringSoon();

    if (daysLeft <= 0 || daysLeft === 999) return null; // expired or dev account

    return (
      <div className={`rounded-xl p-4 border flex items-center justify-between gap-4 ${
        expiringSoon
          ? 'bg-amber-500/10 border-amber-500/40 animate-pulse'
          : 'bg-emerald-500/10 border-emerald-500/25'
      }`}>
        <div className="flex items-center gap-3">
          <Calendar className={`h-5 w-5 ${expiringSoon ? 'text-amber-400' : 'text-emerald-400'}`} />
          <div>
            <p className="text-sm font-bold text-slate-100">
              {expiringSoon ? '⚠️ Renewal Reminder' : 'License Active'}
            </p>
            <p className="text-[11px] text-slate-400">
              {expiringSoon
                ? `Aapka plan sirf ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} mein expire ho jayega. Abhi renew karein taake software lock na ho.`
                : `Subscription ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} remaining (${plan.tier.toUpperCase()} ${plan.billingCycle}).`}
            </p>
          </div>
        </div>
        {expiringSoon && (
          <button
            onClick={() => onNavigate('renew-plan')}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-900 cursor-pointer whitespace-nowrap"
          >
            Renew Now →
          </button>
        )}
      </div>
    );
  }

  return null;
}
