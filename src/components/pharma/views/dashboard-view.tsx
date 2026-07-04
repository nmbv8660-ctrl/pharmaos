'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp, AlertTriangle, Calendar, Printer,
  ArrowUpRight, Package, Sparkles, Plus, ShoppingBag,
  Clock, DollarSign, Activity, Download, Monitor
} from 'lucide-react';
import { getSales, getMedicines, getInventory, getExpenses, getProfile } from '@/lib/pharma/store';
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
  const { isInstalled, promptInstall } = usePWAInstall();

  useEffect(() => {
    setSales(getSales());
    setMedicines(getMedicines());
    setInventory(getInventory());
  }, []);

  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todaySales = sales.filter(s => s.sale_date.split('T')[0] === todayStr);
    const totalSalesToday = todaySales.reduce((acc, s) => acc + s.total_amount, 0);

    const lowStockMeds = medicines.filter(m => m.total_stock <= m.reorder_level);
    const outOfStockCount = medicines.filter(m => m.total_stock === 0).length;

    const expiringCount = inventory.filter(inv => {
      const diff = new Date(inv.expiry_date).getTime() - Date.now();
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
      return days > 0 && days <= 90;
    }).length;

    const recentSales = sales.slice(0, 6);
    const totalRevenue = sales.reduce((acc, s) => acc + s.total_amount, 0);
    const totalInventoryValue = inventory.reduce((acc, inv) => acc + (inv.quantity * inv.purchase_price), 0);

    return {
      todaySalesCount: todaySales.length,
      totalSalesToday,
      lowStockMeds,
      outOfStockCount,
      expiringCount,
      recentSales,
      totalRevenue,
      totalInventoryValue,
    };
  }, [sales, medicines, inventory]);

  const { todaySalesCount, totalSalesToday, lowStockMeds, outOfStockCount, expiringCount, recentSales, totalRevenue, totalInventoryValue } = stats;

  // 7-day sales trend
  const trendData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split('T')[0];
      const daySales = sales.filter(s => s.sale_date.split('T')[0] === dateStr);
      const revenue = daySales.reduce((acc, s) => acc + s.total_amount, 0);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return { label, revenue, count: daySales.length };
    });
  }, [sales]);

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
      label: "Today's Sales",
      value: `${currency} ${totalSalesToday.toLocaleString()}`,
      sub: `${todaySalesCount} invoices processed`,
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
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand/10 via-slate-950/70 to-slate-950/40 border border-brand/25 rounded-xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-[0_0_30px_rgba(2,195,154,0.03)] backdrop-blur-md">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-brand animate-pulse" />
            <h2 className="text-xl font-bold text-slate-100 tracking-wide">PharmaOS Workstation</h2>
          </div>
          <p className="text-xs text-slate-400">
            System synchronized. <strong className="text-brand font-bold">{medicines.length} medicine formulas</strong> loaded with live batch inventory.
          </p>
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

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="immersive-card p-5 rounded-xl flex items-center justify-between">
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
              <h3 className="font-semibold text-slate-100 text-sm">Sales Revenue - Last 7 Days</h3>
              <p className="text-[10px] text-slate-500 font-mono">DAILY_REVENUE_VELOCITY</p>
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

      {/* Invoice Detail Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4" onClick={() => setSelectedInvoice(null)}>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start">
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

            <div className="flex gap-2">
              <button onClick={() => window.print()} className="flex-1 glow-btn py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
                <Printer className="h-4 w-4" /> Print
              </button>
              <button onClick={() => setSelectedInvoice(null)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded-lg text-xs font-semibold cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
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
