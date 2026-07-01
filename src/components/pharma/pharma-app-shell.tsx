'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, ShoppingCart, LayoutDashboard, Package,
  DollarSign, BarChart3, Settings, Shield, ShieldAlert,
  LogOut, Clock, Menu, X, Lock, Key, FileText, Truck, Users,
  Activity, Sparkles, RotateCcw, CreditCard, Calendar, Building2,
  ShoppingBag, Brain, Download, User
} from 'lucide-react';
import {
  initDB, loginSeller, logoutSeller, getActiveSeller,
  getMedicines
} from '@/lib/pharma/store';
import type { AppRoute, UserRole, Seller, Prescription } from '@/lib/pharma/types';
import { DashboardView } from './views/dashboard-view';
import { POSBilling } from './views/pos-billing';
import { MedicinesView } from './views/medicines-view';
import { AIAgentsView } from './views/ai-agents-view';
import { OperationsView } from './views/operations-view';
import { BulkImportView } from './views/bulk-import-view';
import { StockReceivingView } from './views/stock-receiving-view';
import { ReturnsView, SupplierPaymentsView, ExpiryAlertsView, BranchesView, OnlineOrdersView, InteractionCheckerView, SellerManagementView } from './views/additional-features';

interface PharmaAppShellProps {
  onLogout?: () => void;
}

export function PharmaAppShell({ onLogout }: PharmaAppShellProps) {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>('dashboard');
  const [currentTime, setCurrentTime] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [currentRole, setCurrentRole] = useState<UserRole>('admin');
  const [activeSeller, setActiveSeller] = useState<Seller | null>(null);

  // Login modal states
  const [showSellerLogin, setShowSellerLogin] = useState(false);
  const [sellerCode, setSellerCode] = useState('');
  const [sellerPin, setSellerPin] = useState('');
  const [loginError, setLoginError] = useState('');

  const [showOwnerLogin, setShowOwnerLogin] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');

  // Current store account
  const [storeAccount, setStoreAccount] = useState<any>(null);

  // Initialize DB on mount
  useEffect(() => {
    initDB();
     
    setMounted(true);

    // Load current store account
    import('@/lib/pharma/store').then(({ getCurrentAccount }) => {
      const acct = getCurrentAccount();
      if (acct) setStoreAccount(acct);
    });

    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleString('en-US', {
        timeZone: 'America/Los_Angeles',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);

    // Restore active seller session
    const seller = getActiveSeller();
    if (seller) {
      setActiveSeller(seller);
      setCurrentRole('seller');
    }

    return () => clearInterval(timer);
  }, []);

  const handleNavigate = (route: AppRoute) => {
    setCurrentRoute(route);
    setSidebarOpen(false);
  };

  const handleNumPadPress = (num: string) => {
    if (sellerPin.length < 4) {
      setSellerPin(prev => prev + num);
    }
  };

  const handleSellerPINSubmit = () => {
    setLoginError('');
    if (!sellerCode.trim() || sellerPin.length < 4) {
      setLoginError('Enter complete Seller Code and 4-digit PIN');
      return;
    }

    const res = loginSeller(sellerCode, sellerPin);
    if (res.success && res.seller) {
      setActiveSeller(res.seller);
      setCurrentRole('seller');
      setShowSellerLogin(false);
      setSellerPin('');
      setSellerCode('');
      setCurrentRoute('billing');
    } else {
      setLoginError(res.error || 'Authentication Failed');
      setSellerPin('');
    }
  };

  const handleSellerLogout = () => {
    logoutSeller();
    setActiveSeller(null);
    setCurrentRole('admin');
    setCurrentRoute('dashboard');
  };

  const handleOwnerLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ownerEmail === 'owner@pharmacs.com' && ownerPassword === 'owner1234') {
      setCurrentRole('owner');
      setShowOwnerLogin(false);
      setOwnerEmail('');
      setOwnerPassword('');
      setCurrentRoute('dashboard');
    } else {
      setLoginError('Invalid Owner Credentials');
    }
  };

  const handleOwnerLogout = () => {
    setCurrentRole('admin');
    setCurrentRoute('dashboard');
  };

  const handleDispenseRxToPOS = (rx: Prescription) => {
    setCurrentRoute('billing');
    const medList = getMedicines();
    const items = rx.medicines.map(rxMed => {
      const realMed = medList.find(m => m.name.toLowerCase().includes(rxMed.medicine_name.toLowerCase()) || (rxMed.medicine_id && m.id === rxMed.medicine_id));
      return {
        medicine_id: realMed ? realMed.id : `med-bridge-${Math.random().toString(36).substr(2, 5)}`,
        medicine_name: `${rxMed.medicine_name} (Rx)`,
        quantity: rxMed.quantity_prescribed,
        unit_price: realMed ? realMed.sale_price : 100,
        discount: 0,
        total: rxMed.quantity_prescribed * (realMed ? realMed.sale_price : 100)
      };
    });
    if (typeof window !== 'undefined') {
      localStorage.setItem('po_transient_bridge_cart', JSON.stringify(items));
      window.dispatchEvent(new Event('po-bridge-cart-updated'));
    }
  };

  const isOwner = currentRole === 'owner';
  const accentColor = isOwner ? 'text-amber-400' : 'text-brand';
  const accentBg = isOwner ? 'from-amber-500 to-yellow-500' : 'bg-brand';

  const navItems = [
    ...(currentRole !== 'seller' ? [{ route: 'dashboard' as AppRoute, label: 'Dashboard', icon: LayoutDashboard }] : []),
    { route: 'billing' as AppRoute, label: 'POS Cashier Billing', icon: ShoppingCart },
    ...(currentRole !== 'seller' ? [{ route: 'medicines' as AppRoute, label: 'Medicine Formulary', icon: Package }] : []),
    ...(currentRole !== 'seller' ? [{ route: 'stock-receiving' as AppRoute, label: 'Stock Receiving (AI)', icon: Truck }] : []),
    ...(currentRole !== 'seller' ? [{ route: 'online-orders' as AppRoute, label: 'Online Orders', icon: ShoppingBag }] : []),
    { route: 'ai-agents' as AppRoute, label: 'AI Agents Hub', icon: Bot },
    ...(currentRole !== 'seller' ? [{ route: 'interaction-checker' as AppRoute, label: 'Interaction Checker', icon: Brain }] : []),
    ...(currentRole !== 'seller' ? [
      { route: 'seller-management' as AppRoute, label: 'Sellers & Stats', icon: User },
      { route: 'returns' as AppRoute, label: 'Returns & Refunds', icon: RotateCcw },
      { route: 'supplier-payments' as AppRoute, label: 'Supplier Payments', icon: CreditCard },
      { route: 'expiry-alerts' as AppRoute, label: 'Expiry Alerts', icon: Calendar },
      { route: 'branches' as AppRoute, label: 'Branches', icon: Building2 },
      { route: 'prescriptions' as AppRoute, label: 'Operations Panel', icon: Shield },
      { route: 'bulk-import' as AppRoute, label: 'Bulk CSV Import', icon: ShieldAlert },
    ] : []),
  ];

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050a15]">
        <div className="text-center space-y-4">
          <div className="inline-flex bg-brand/10 p-4 rounded-full text-brand border border-brand/20 animate-pulse">
            <Bot className="h-8 w-8" />
          </div>
          <p className="text-slate-400 font-mono text-sm">Initializing PharmaOS Workstation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#050a15] text-slate-100 font-sans selection:bg-brand/30 selection:text-white">

      {/* Top Header */}
      <header className={`h-16 border-b flex items-center justify-between px-4 md:px-6 bg-[#070b19]/80 backdrop-blur-xl transition-colors duration-300 ${
        isOwner ? 'border-amber-500/20' : 'border-[#1e293b]/40'
      }`}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-1.5 hover:bg-slate-800/50 rounded text-slate-300 cursor-pointer transition-colors"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-lg transition-all duration-300 ${
              isOwner
                ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                : 'bg-brand text-[#050a15] shadow-[0_0_15px_rgba(2,195,154,0.3)]'
            }`}>
              <Bot className="h-5 w-5" />
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-sm tracking-widest text-slate-100 uppercase block leading-tight">
                Pharma<span className={accentColor}>OS</span>
              </span>
              {storeAccount && (
                <span className="text-[9px] text-slate-500 font-mono block leading-tight">{storeAccount.store_name}</span>
              )}
            </div>
          </div>
        </div>

        {/* Center Clock */}
        <div className="hidden md:flex items-center gap-2 text-xs font-mono bg-slate-950/80 border border-slate-800/80 px-4 py-1.5 rounded-lg text-slate-300 shadow-inner">
          <Clock className={`h-3.5 w-3.5 animate-pulse ${accentColor}`} />
          <span>{currentTime}</span>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 md:gap-3">
          {currentRole === 'admin' && (
            <div className="flex gap-2">
              <button
                onClick={() => { setShowSellerLogin(true); setLoginError(''); }}
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all duration-200 hover:border-slate-700"
              >
                Seller Login
              </button>
              <button
                onClick={() => { setShowOwnerLogin(true); setLoginError(''); }}
                className="bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all duration-200"
              >
                Owner Portal
              </button>
            </div>
          )}

          {currentRole === 'seller' && activeSeller && (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <span className="text-[10px] uppercase font-mono block text-brand font-bold">Active Shift</span>
                <span className="text-xs font-semibold text-slate-200">{activeSeller.full_name}</span>
              </div>
              <button
                onClick={handleSellerLogout}
                className="p-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded border border-red-500/15 cursor-pointer transition-colors"
                title="Log out Shift"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}

          {currentRole === 'owner' && (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <span className="text-[10px] uppercase font-mono block text-amber-400 font-bold">Owner Suite</span>
                <span className="text-xs font-semibold text-slate-200">Pharmacy Owner</span>
              </div>
              <button
                onClick={handleOwnerLogout}
                className="p-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded border border-red-500/15 cursor-pointer transition-colors"
                title="Exit Owner Suite"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Store Account Logout */}
          {onLogout && (
            <button
              onClick={() => { if (confirm('Store account se logout karein?')) onLogout(); }}
              className="p-1.5 bg-slate-800/50 text-slate-400 hover:bg-red-500/20 hover:text-red-400 rounded border border-slate-700/50 cursor-pointer transition-colors"
              title="Logout Store Account"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main workspace */}
      <div className="flex-1 flex overflow-hidden">

        {/* Sidebar */}
        <aside className={`fixed inset-y-0 left-0 top-16 z-40 w-64 bg-[#070b19]/95 backdrop-blur-xl border-r border-[#1e293b]/40 p-4 flex flex-col justify-between transform transition-transform duration-300 lg:translate-x-0 lg:static lg:top-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="space-y-6">
            <div className="flex justify-between items-center lg:hidden">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Navigation</span>
              <button onClick={() => setSidebarOpen(false)} className="p-1 hover:bg-slate-800 rounded cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-widest px-3.5 block mb-2 font-semibold">Workstation</span>
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentRoute === item.route ||
                  (item.route === 'prescriptions' && ['prescriptions', 'patients', 'suppliers', 'expenses', 'reports', 'settings'].includes(currentRoute));
                return (
                  <button
                    key={item.route}
                    onClick={() => handleNavigate(item.route)}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? isOwner
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-[0_0_15px_rgba(245,158,11,0.25)]'
                          : 'bg-brand text-[#050a15] font-bold shadow-[0_0_15px_rgba(2,195,154,0.25)]'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${item.route === 'ai-agents' ? 'animate-pulse' : ''}`} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status Block */}
          <div className="bg-slate-950/60 p-3.5 rounded-xl border border-brand/10 space-y-2 neon-border">
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${isOwner ? 'bg-amber-400' : 'bg-brand'} animate-pulse shadow-[0_0_8px_currentColor]`} />
              <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${accentColor}`}>SYS_LIVE</span>
            </div>
            <p className="text-[9px] text-slate-400 font-mono leading-relaxed">
              PharmaOS • {currentRole.toUpperCase()} Mode
            </p>
          </div>
        </aside>

        {/* Overlay for mobile sidebar */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 top-16 z-30 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentRoute}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="min-h-full"
            >
              {currentRoute === 'dashboard' && currentRole !== 'seller' && (
                <DashboardView onNavigate={handleNavigate} />
              )}

              {currentRoute === 'billing' && (
                <POSBilling
                  currentSellerName={activeSeller ? activeSeller.full_name : 'System Administrator'}
                  currentSellerId={activeSeller ? activeSeller.id : undefined}
                />
              )}

              {currentRoute === 'medicines' && currentRole !== 'seller' && (
                <MedicinesView />
              )}

              {currentRoute === 'ai-agents' && (
                <AIAgentsView />
              )}

              {currentRoute === 'bulk-import' && currentRole !== 'seller' && (
                <BulkImportView />
              )}

              {currentRoute === 'stock-receiving' && currentRole !== 'seller' && (
                <StockReceivingView />
              )}

              {currentRoute === 'returns' && currentRole !== 'seller' && (
                <ReturnsView />
              )}

              {currentRoute === 'supplier-payments' && currentRole !== 'seller' && (
                <SupplierPaymentsView />
              )}

              {currentRoute === 'expiry-alerts' && currentRole !== 'seller' && (
                <ExpiryAlertsView />
              )}

              {currentRoute === 'branches' && currentRole !== 'seller' && (
                <BranchesView />
              )}

              {currentRoute === 'online-orders' && currentRole !== 'seller' && (
                <OnlineOrdersView />
              )}

              {currentRoute === 'interaction-checker' && (
                <InteractionCheckerView />
              )}

              {currentRoute === 'seller-management' && currentRole !== 'seller' && (
                <SellerManagementView />
              )}

              {['prescriptions', 'patients', 'suppliers', 'expenses', 'reports', 'settings'].includes(currentRoute) && currentRole !== 'seller' && (
                <OperationsView
                  initialTab={currentRoute as any}
                  onDispensePrescription={handleDispenseRxToPOS}
                  onNavigate={handleNavigate}
                  currentRole={currentRole}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Seller PIN Login Modal */}
      {showSellerLogin && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-sm w-full space-y-4 animate-fade-in text-center flex flex-col">
            <div className="space-y-1">
              <div className="inline-flex bg-teal-500/10 p-2.5 rounded-full text-teal-400 border border-teal-500/20 mb-1">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-white">Shift Login</h3>
              <p className="text-xs text-slate-400">Enter your Seller Code and 4-digit PIN</p>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                placeholder="Seller Code (e.g. S001)"
                className="w-full bg-slate-950 border border-slate-700 text-slate-100 p-2 rounded text-xs text-center font-mono focus:outline-none focus:border-teal-500"
                value={sellerCode}
                onChange={e => setSellerCode(e.target.value)}
              />

              <div className="flex justify-center gap-3.5 py-1.5">
                {[0, 1, 2, 3].map(idx => (
                  <div
                    key={idx}
                    className={`h-3 w-3 rounded-full border transition-all ${
                      idx < sellerPin.length
                        ? 'bg-teal-400 border-teal-400'
                        : 'bg-transparent border-slate-700'
                    }`}
                  />
                ))}
              </div>

              {loginError && (
                <p className="text-[10px] text-red-400 font-semibold bg-red-500/10 p-1.5 rounded border border-red-500/20">
                  {loginError}
                </p>
              )}

              <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto pt-1.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleNumPadPress(num)}
                    className="py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-100 font-mono font-bold rounded-lg cursor-pointer border border-slate-800 transition-colors"
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSellerPin('')}
                  className="py-2.5 bg-slate-950 hover:bg-slate-800 text-red-400 font-semibold rounded-lg cursor-pointer border border-slate-800 transition-colors"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => handleNumPadPress('0')}
                  className="py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-100 font-mono font-bold rounded-lg cursor-pointer border border-slate-800 transition-colors"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handleSellerPINSubmit}
                  className="py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-lg cursor-pointer transition-colors"
                >
                  OK
                </button>
              </div>
            </div>

            <div className="text-[10px] text-slate-500 font-mono bg-slate-950/50 p-2 rounded border border-slate-800">
              Demo: S001 / 1234 &nbsp;|&nbsp; S002 / 2345 &nbsp;|&nbsp; M001 / 4567
            </div>

            <button
              onClick={() => {
                setShowSellerLogin(false);
                setSellerPin('');
                setSellerCode('');
                setLoginError('');
              }}
              className="text-xs text-slate-500 hover:text-slate-300 font-semibold underline cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Owner Login Modal */}
      {showOwnerLogin && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4">
          <form onSubmit={handleOwnerLoginSubmit} className="bg-slate-900 border border-amber-500/20 rounded-xl p-5 max-w-sm w-full space-y-4 animate-fade-in text-center flex flex-col">
            <div className="space-y-1">
              <div className="inline-flex bg-amber-500/10 p-2.5 rounded-full text-amber-400 border border-amber-500/20 mb-1">
                <Key className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-white">Owner Portal</h3>
              <p className="text-xs text-slate-400">Authenticate to access owner dashboard</p>
            </div>

            <div className="space-y-3 text-xs text-left">
              <div>
                <label className="block text-slate-400 mb-1 font-mono text-[10px] uppercase">Owner Email</label>
                <input
                  type="email"
                  placeholder="owner@pharmacs.com"
                  className="w-full bg-slate-950 border border-slate-700 text-slate-100 p-2.5 rounded-lg focus:outline-none focus:border-amber-500"
                  value={ownerEmail}
                  onChange={e => setOwnerEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-mono text-[10px] uppercase">Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-700 text-slate-100 p-2.5 rounded-lg focus:outline-none focus:border-amber-500 font-mono"
                  value={ownerPassword}
                  onChange={e => setOwnerPassword(e.target.value)}
                  required
                />
              </div>

              {loginError && (
                <p className="text-[10px] text-red-400 font-semibold bg-red-500/10 p-1.5 rounded border border-red-500/20">
                  {loginError}
                </p>
              )}

              <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800 text-[10px] text-amber-400 text-center font-mono">
                Hint: owner@pharmacs.com / owner1234
              </div>

              <button
                type="submit"
                className="w-full gold-glow-btn py-2.5 rounded-lg text-xs tracking-wider uppercase cursor-pointer"
              >
                Authenticate Owner
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowOwnerLogin(false);
                setOwnerEmail('');
                setOwnerPassword('');
                setLoginError('');
              }}
              className="text-xs text-slate-500 hover:text-slate-300 font-semibold underline cursor-pointer"
            >
              Cancel
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
