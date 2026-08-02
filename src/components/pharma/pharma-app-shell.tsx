'use client';

import React, { useState, useEffect, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, ShoppingCart, LayoutDashboard, Package,
  DollarSign, BarChart3, Settings, Shield,
  LogOut, Clock, Menu, X, Lock, Key, FileText, Truck, Users, TrendingUp,
  Activity, Sparkles, RotateCcw, CreditCard, Calendar, Building2,
  ShoppingBag, Brain, Download, User, Repeat, Wand2, Crown, HelpCircle, RefreshCw,
  Loader2
} from 'lucide-react';
import {
  initDB, loginSeller, logoutSeller, getActiveSeller,
  getMedicines, getCurrentAccountId, retryPendingSyncs, getPendingSyncCount as getDbPendingSyncCount,
  getBranches, getActiveBranchId, setActiveBranchId, isMultiBranchEnabled, getActiveBranchLabel
} from '@/lib/pharma/store';
import { isAMCActive, getAMCDaysRemaining, getPendingSyncCount } from '@/lib/pharma/security';
import { useOnlineStatus, isRouteOnlineOnly } from '@/lib/pharma/use-online-status';
import type { AppRoute, UserRole, Seller, Prescription } from '@/lib/pharma/types';

// EAGER: Dashboard + POS + Formulary (most-used, load immediately)
import { DashboardView } from './views/dashboard-view';
import { POSBilling } from './views/pos-billing';
import { MedicinesView } from './views/medicines-view';
// FIX: Direct import (not lazy) for additional-features. The lazy() pattern
// was causing React error #130 because additional-features.tsx has NAMED exports
// (not a default export). lazy() expects { default: Component }, but the module
// has no default export → undefined → "This page couldn't load".
// Direct import is slightly larger bundle but 100% reliable.
import {
  ReturnsView, SupplierPaymentsView, ExpiryAlertsView, BranchesView,
  OnlineOrdersView, InteractionCheckerView, SellerManagementView,
  CustomersView, CustomerLedgerView, FBRSettingsView, InventoryFinancingView,
  ReorderDraftsView, SubstituteAdminView, PurchaseOrdersView
} from './views/additional-features';

// LAZY: All other views loaded on-demand (reduces initial bundle)
const AIAgentsView = lazy(() => import('./views/ai-agents-view').then(m => ({ default: m.AIAgentsView })));
const OperationsView = lazy(() => import('./views/operations-view').then(m => ({ default: m.OperationsView })));
const StockReceivingView = lazy(() => import('./views/stock-receiving-view').then(m => ({ default: m.StockReceivingView })));
const AIFeaturesView = lazy(() => import('./views/ai-features-view').then(m => ({ default: m.AIFeaturesView })));
const SecurityView = lazy(() => import('./views/security-view').then(m => ({ default: m.SecurityView })));
const StoreManagerView = lazy(() => import('./views/store-manager-view').then(m => ({ default: m.StoreManagerView })));
const PricingView = lazy(() => import('./views/pricing-view').then(m => ({ default: m.PricingView })));
const TrialExpiryOverlay = lazy(() => import('./views/trial-expiry-overlay').then(m => ({ default: m.TrialExpiryOverlay })));
const PaymentRequestView = lazy(() => import('./views/payment-request-view').then(m => ({ default: m.PaymentRequestView })));
const MigrationWizard = lazy(() => import('./views/migration-wizard-view').then(m => ({ default: m.MigrationWizard })));
const GrantLifetimeView = lazy(() => import('./views/grant-lifetime-view').then(m => ({ default: m.GrantLifetimeView })));
const InfoModal = lazy(() => import('./info-modal').then(m => ({ default: m.InfoModal })));
const PaymentRequestsPanel = lazy(() => import('./views/payment-requests-panel').then(m => ({ default: m.PaymentRequestsPanel })));

// Loading fallback for lazy components
function LazyFallback() {
  return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="h-8 w-8 animate-spin text-brand" />
    </div>
  );
}
import {
  isTrialExpired, getTrialDaysRemaining, getAccountPlan, initTrial,
  isReadOnly, setAccountPlan, registerDeviceDB, getRegisteredDevicesDB,
  hasFeatureAccess, getMinimumTierForFeature
} from '@/lib/pharma/pricing';
import { isDevAccount, isPlatformAdmin } from '@/lib/pharma/dev-account';
import { ScrollText, History, CreditCard as CreditCardIcon } from 'lucide-react';

interface PharmaAppShellProps {
  onLogout?: () => void;
  initialRole?: UserRole;
  initialSellerName?: string;
}

// ============================================================
// AccessRestrictedView — shown when a user tries to access a
// feature their tier doesn't include (e.g., Starter accessing
// AI Agents Hub). This is the VIEW-RENDER-LEVEL guard that
// complements the nav-item hiding.
// ============================================================
const FEATURE_LABELS: Record<string, { name: string; icon: any }> = {
  aiAgentsHub: { name: 'AI Agents Hub', icon: Bot },
  aiFeaturesHub: { name: 'AI Features Hub', icon: Sparkles },
  aiStoreManager: { name: 'AI Store Manager', icon: Brain },
  fbrIntegration: { name: 'FBR Settings', icon: FileText },
  inventoryFinancing: { name: 'Inventory Financing', icon: TrendingUp },
  bulkProcessor: { name: 'Bulk Medicine Processor', icon: Package },
  smartReorder: { name: 'Smart Reorder Automation', icon: Package },
  dailyReport: { name: 'Daily Owner Report', icon: BarChart3 },
  expiryDiscount: { name: 'Expiry-to-Discount Automation', icon: Calendar },
  multiBranch: { name: 'Multi-Branch Management', icon: Building2 },
  consolidatedReport: { name: 'Consolidated Reports', icon: BarChart3 },
};

function AccessRestrictedView({
  feature,
  onUpgrade,
}: {
  feature: string;
  onUpgrade: () => void;
}) {
  const minTier = getMinimumTierForFeature(feature as any);
  const minTierName = minTier
    ? minTier.charAt(0).toUpperCase() + minTier.slice(1)
    : 'Pro';
  const label = FEATURE_LABELS[feature] || { name: 'This feature', icon: Lock };
  const Icon = label.icon;

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="immersive-card rounded-2xl p-8 max-w-md w-full text-center border-amber-500/30"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-500/15 border border-amber-500/40 mb-4">
          <Lock className="h-8 w-8 text-amber-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-100 mb-2 flex items-center justify-center gap-2">
          <Icon className="h-5 w-5 text-amber-400" />
          {label.name}
        </h2>
        <p className="text-sm text-slate-400 mb-1">
          Yeh feature aapke current plan mein available nahi hai.
        </p>
        <p className="text-xs text-slate-500 mb-6">
          Upgrade to <span className="text-amber-400 font-bold">{minTierName}</span> tier to unlock this feature.
        </p>
        <button
          onClick={onUpgrade}
          className="glow-btn px-6 py-2.5 rounded-lg text-sm font-bold cursor-pointer inline-flex items-center gap-2"
        >
          <CreditCard className="h-4 w-4" />
          View Pricing Plans
        </button>
      </motion.div>
    </div>
  );
}

export function PharmaAppShell({ onLogout, initialRole, initialSellerName }: PharmaAppShellProps) {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>('dashboard');
  const [currentTime, setCurrentTime] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [currentRole, setCurrentRole] = useState<UserRole>(initialRole || 'owner');
  const [activeSeller, setActiveSeller] = useState<Seller | null>(initialSellerName ? {
    id: 'session',
    seller_code: '',
    full_name: initialSellerName,
    pin_hash: '',
    role: 'seller',
    shift: 'full_day',
    discount_limit: 0,
    commission_rate: 0,
    is_active: true,
    is_locked: false,
    failed_attempts: 0,
  } : null);

  // Login modal states
  const [showSellerLogin, setShowSellerLogin] = useState(false);
  const [loginMode, setLoginMode] = useState<'seller' | 'manager'>('seller');
  const [sellerCode, setSellerCode] = useState('');
  const [sellerPin, setSellerPin] = useState('');
  const [loginError, setLoginError] = useState('');

  // AMC + offline state
  const [amcActive, setAmcActive] = useState(false);
  const [amcDays, setAmcDays] = useState(0);
  const isOnline = useOnlineStatus();
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  // Current store account
  const [storeAccount, setStoreAccount] = useState<any>(null);

  // Pricing / trial state
  const [showTrialExpiry, setShowTrialExpiry] = useState(false);
  const [trialDaysLeft, setTrialDaysLeft] = useState<number | null>(null);
  const [showPricingRoute, setShowPricingRoute] = useState(false);
  const [deviceBlocked, setDeviceBlocked] = useState(false);
  // DB Sync indicator — shows when data failed to sync to Supabase
  const [dbSyncPending, setDbSyncPending] = useState(0);
  // MULTI-BRANCH: active branch selector state
  const [branchTick, setBranchTick] = useState(0); // increment to force view re-render
  const [branchList, setBranchList] = useState<{ id: string; name: string; is_main: boolean }[]>([]);
  const [activeBranchId, setActiveBranchIdState] = useState<string | null>(null);
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  // Offline help modal — shows which features are affected when offline
  const [showOfflineHelp, setShowOfflineHelp] = useState(false);
  // Info modal — Screenshots/Help/About (top-right ? icon)
  const [showInfoModal, setShowInfoModal] = useState(false);
  // GRACEFUL FALLBACK: Friendly toast when database is overloaded
  const [dbOverloadToast, setDbOverloadToast] = useState(false);
  // Pending plan selection from Pricing page — passed to Renew Plan page
  const [pendingPlanSelection, setPendingPlanSelection] = useState<{ tier: 'starter' | 'pro' | 'enterprise'; billingCycle: 'monthly' | 'yearly' } | null>(null);

  // DB SYNC: Auto-retry on page focus + online event + sync-status-change
  useEffect(() => {
    const checkPending = () => setDbSyncPending(getDbPendingSyncCount());
    const handleRetry = () => { retryPendingSyncs().then(checkPending); };

    // GRACEFUL FALLBACK: Listen for database-overload events.
    // When the DB pool is exhausted, show a friendly non-alarming toast
    // instead of a scary error. Data is safe in localStorage.
    const handleDbOverload = () => {
      setDbOverloadToast(true);
      // Auto-hide after 5 seconds
      setTimeout(() => setDbOverloadToast(false), 5000);
    };

    // Check on mount
    checkPending();

    // Listen for sync status changes (dispatched by dbSave on failure)
    window.addEventListener('po-sync-status-change', checkPending);
    // Listen for database overload events (dispatched by _dbSaveInternal)
    window.addEventListener('po-db-overload', handleDbOverload);
    // Retry on page focus (user returns to tab)
    window.addEventListener('focus', handleRetry);
    // Retry when network restored
    window.addEventListener('online', handleRetry);

    return () => {
      window.removeEventListener('po-sync-status-change', checkPending);
      window.removeEventListener('po-db-overload', handleDbOverload);
      window.removeEventListener('focus', handleRetry);
      window.removeEventListener('online', handleRetry);
    };
  }, []);

  // MULTI-BRANCH: Refresh branch list + active branch on every route change.
  // This ensures the header Branch Selector stays in sync when branches are
  // added/deleted in the BranchesView.
  useEffect(() => {
    setBranchList(getBranches().map(b => ({ id: b.id, name: b.name, is_main: b.is_main })));
    setActiveBranchIdState(getActiveBranchId());
  }, [currentRoute, branchTick]);

  // Initialize DB on mount
  useEffect(() => {
    initDB();

    setMounted(true);

    // Load current store account — try multiple methods
    import('@/lib/pharma/store').then(({ getCurrentAccount, getStoreAccounts }) => {
      let acct = getCurrentAccount();
      if (!acct) {
        // Fallback: if po_active_account was cleared, try to find it from accounts list
        const accounts = getStoreAccounts();
        if (accounts.length === 1) {
          acct = accounts[0];
          if (typeof window !== 'undefined') {
            window.localStorage.setItem('po_active_account', acct.id);
          }
        }
      }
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

    // Restore active seller/manager session — set role based on the seller's actual role
    const seller = getActiveSeller();
    if (seller) {
      setActiveSeller(seller);
      const restoredRole: UserRole =
        seller.role === 'manager' || seller.role === 'admin' ? 'manager' : 'seller';
      setCurrentRole(restoredRole);
    }

    // Load AMC status
    setAmcActive(isAMCActive());
    setAmcDays(getAMCDaysRemaining());
    setPendingSyncCount(getPendingSyncCount());

    // MULTI-BRANCH: load branches + active branch into state
    setBranchList(getBranches().map(b => ({ id: b.id, name: b.name, is_main: b.is_main })));
    setActiveBranchIdState(getActiveBranchId());

    // ============================================================
    // PRICING SYSTEM — trial check + device registration
    // ============================================================
    // INTERNAL DEV ACCOUNT: skip ALL trial/license/payment/AI-cap checks
    // Normal accounts: run trial init, expiry check, DB sync, device registration
    const currentAcctId = getCurrentAccountId();

    if (isDevAccount(currentAcctId)) {
      // Dev account — unlimited free access, no restrictions at all
      // Skip all trial/license/device checks
    } else if (initialRole === 'owner' || (!initialRole && currentRole === 'owner')) {
      // Normal account — run trial/license/device checks

      // Initialize trial if no plan exists (new account OR first login from new browser)
      let plan = getAccountPlan();
      if (!plan) {
        plan = initTrial();
        setAccountPlan(plan);
        // Also push trial plan to DB so cross-device sync works
        if (currentAcctId) {
          (async () => {
            try {
              await fetch('/api/payments/sync-plan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  account_id: currentAcctId,
                  tier: plan.tier,
                  billing_cycle: plan.billingCycle,
                  status: plan.status,
                  trial_start: plan.trialStart,
                  trial_end: plan.trialEnd,
                }),
              });
            } catch { /* non-fatal */ }
          })();
        }
      }

      // ============================================================
      // MIGRATION: Extend old 3-day trials to 14 days
      // ============================================================
      // Previously TRIAL_DAYS was 3 (now 7). Existing accounts created
      // before this change have trial_end = trialStart + 3 days (or 14),
      // which has already expired while the AMC license is still
      // active. This migration sets the trial_end to 7 days from
      // trialStart so the "Free Trial" badge shows correctly.
      // ============================================================
      if (plan.status === 'trial') {
        const trialStartMs = new Date(plan.trialStart).getTime();
        const trialEndMs = new Date(plan.trialEnd).getTime();
        const oldDuration = trialEndMs - trialStartMs;
        const newDuration = 7 * 24 * 60 * 60 * 1000;
        // If old trial duration doesn't match 7 days, reset it
        if (oldDuration !== newDuration) {
          plan.trialEnd = new Date(trialStartMs + newDuration).toISOString();
          setAccountPlan(plan);
          // Sync updated trial_end to DB
          if (currentAcctId) {
            (async () => {
              try {
                await fetch('/api/payments/sync-plan', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    account_id: currentAcctId,
                    tier: plan.tier,
                    billing_cycle: plan.billingCycle,
                    status: plan.status,
                    trial_start: plan.trialStart,
                    trial_end: plan.trialEnd,
                  }),
                });
              } catch { /* non-fatal */ }
            })();
          }
        }
      }

      // ============================================================
      // CRITICAL: DO NOT lock based on localStorage alone.
      // If localStorage says "expired/read-only" but DB says "active",
      // the user should NOT be locked. DB is source of truth.
      //
      // STRATEGY:
      // 1. If localStorage says "active" → trust it (no lock) until DB says otherwise
      // 2. If localStorage says "trial" → check trial expiry (lock if expired)
      // 3. If localStorage says "read-only/expired" → DO NOT lock immediately.
      //    Instead, fetch DB to confirm. If DB says "active" → unlock.
      //    If DB confirms "expired" → lock. If DB fetch fails → DON'T lock
      //    (graceful fallback — user keeps access, retry later).
      // ============================================================

      const localStatus = plan.status;
      let shouldLock = false;

      if (localStatus === 'active') {
        // localStorage says active — check if plan_end has passed
        if (plan.planEnd) {
          const planEnd = new Date(plan.planEnd).getTime();
          if (Date.now() > planEnd) {
            // Plan end passed — but DON'T lock yet, check DB first
            // (admin may have extended via payment approval)
            shouldLock = 'pending_db_check';
          } else {
            // Plan active and not expired — no lock
            shouldLock = false;
          }
        }
      } else if (localStatus === 'trial') {
        // Trial — check trial expiry
        const trialEnd = new Date(plan.trialEnd).getTime();
        if (Date.now() > trialEnd) {
          // Trial expired — but DON'T lock yet, check DB first
          // (admin may have approved a payment that hasn't synced yet)
          shouldLock = 'pending_db_check';
        } else {
          // Trial still valid — no lock, show countdown
          const daysLeft = Math.ceil(
            (new Date(plan.trialEnd).getTime() - Date.now()) / (24 * 60 * 60 * 1000)
          );
          setTrialDaysLeft(Math.max(0, daysLeft));
        }
      } else if (localStatus === 'read-only' || localStatus === 'expired') {
        // localStorage says locked — but DON'T lock yet, check DB first
        shouldLock = 'pending_db_check';
      }

      // If localStorage clearly says active and not expired → no lock needed
      if (shouldLock === false) {
        setShowTrialExpiry(false);
      }

      // ============================================================
      // DB FETCH — with retry + graceful fallback
      // ============================================================
      // DB is the authoritative source. If DB fetch succeeds:
      //   - DB says "active" → unlock (clear any lock)
      //   - DB says "expired/read-only" → lock
      //   - DB says "trial" → check trial expiry
      // If DB fetch FAILS (network error, server down):
      //   - If localStorage says "active" → keep access (graceful fallback)
      //   - If localStorage says "trial expired" → keep access (DON'T lock on network error)
      //   - Retry 3 times with exponential backoff
      //   - Show a non-blocking warning if DB unreachable
      // ============================================================
      if (shouldLock === 'pending_db_check' && currentAcctId) {
        // Temporarily DON'T lock — wait for DB confirmation
        // Show a loading state instead of immediately locking
        setTrialDaysLeft(null);

        (async () => {
          let dbFetchSuccess = false;
          let dbPlan: any = null;

          // Retry 3 times with exponential backoff
          for (let attempt = 1; attempt <= 3; attempt++) {
            try {
              const res = await fetch(`/api/payments/plan-status?account_id=${currentAcctId}`, {
                signal: AbortSignal.timeout(5000), // 5s timeout per attempt
              });
              if (res.ok) {
                const json = await res.json();
                if (json.success && json.plan) {
                  dbPlan = json.plan;
                  dbFetchSuccess = true;
                  break;
                }
              }
            } catch {
              // Network error or timeout — retry
              if (attempt < 3) {
                await new Promise(r => setTimeout(r, 1000 * attempt)); // 1s, 2s backoff
              }
            }
          }

          if (dbFetchSuccess && dbPlan) {
            // DB fetch succeeded — DB is source of truth
            const localPlan = getAccountPlan();
            if (localPlan) {
              let needsUpdate = false;
              if (dbPlan.status !== localPlan.status) needsUpdate = true;
              if (dbPlan.tier !== localPlan.tier) needsUpdate = true;
              if (dbPlan.plan_end !== localPlan.planEnd) needsUpdate = true;
              if (needsUpdate) {
                localPlan.tier = dbPlan.tier as any;
                localPlan.status = dbPlan.status as any;
                localPlan.planStart = dbPlan.plan_start;
                localPlan.planEnd = dbPlan.plan_end;
                setAccountPlan(localPlan);
              }
              // Store license key in localStorage (from DB StoreAccount.license_number)
              if (dbPlan.license_key) {
                try {
                  window.localStorage.setItem(`po_${currentAcctId}_license_key`, dbPlan.license_key);
                } catch { /* non-fatal */ }
              }
            }

            // Now apply lock/unlock based on DB status
            if (dbPlan.status === 'active') {
              setShowTrialExpiry(false);
              setTrialDaysLeft(null);
            } else if (dbPlan.status === 'trial') {
              const trialEnd = new Date(dbPlan.trial_end).getTime();
              if (Date.now() > trialEnd) {
                setShowTrialExpiry(true); // Trial genuinely expired per DB
              } else {
                setShowTrialExpiry(false);
                const daysLeft = Math.ceil((trialEnd - Date.now()) / (24 * 60 * 60 * 1000));
                setTrialDaysLeft(Math.max(0, daysLeft));
              }
            } else if (dbPlan.status === 'read-only' || dbPlan.status === 'expired') {
              setShowTrialExpiry(true); // Genuinely expired per DB
            }
          } else {
            // DB fetch FAILED after 3 retries — GRACEFUL FALLBACK
            // DO NOT lock the user out if DB is unreachable.
            // If localStorage says "active" → keep access.
            // If localStorage says "trial expired" → still keep access
            //   (user may have paid but DB is temporarily down).
            // Show a non-blocking warning instead of a hard lock.
            console.warn('[License Check] DB unreachable after 3 retries — graceful fallback, no lock applied');
            setShowTrialExpiry(false); // Don't lock on network error
            // Show a subtle warning banner (optional — could use a state variable)
          }
        })();
      } else if (shouldLock === false && currentAcctId) {
        // localStorage says active and valid — still sync from DB in background
        // (admin may have changed something), but don't block the user
        (async () => {
          try {
            const res = await fetch(`/api/payments/plan-status?account_id=${currentAcctId}`, {
              signal: AbortSignal.timeout(5000),
            });
            const json = await res.json();
            if (json.success && json.plan) {
              const dbPlan = json.plan;
              const localPlan = getAccountPlan();
              if (localPlan) {
                let needsUpdate = false;
                if (dbPlan.status !== localPlan.status) needsUpdate = true;
                if (dbPlan.tier !== localPlan.tier) needsUpdate = true;
                if (dbPlan.plan_end !== localPlan.planEnd) needsUpdate = true;
                if (needsUpdate) {
                  localPlan.tier = dbPlan.tier as any;
                  localPlan.status = dbPlan.status as any;
                  localPlan.planStart = dbPlan.plan_start;
                  localPlan.planEnd = dbPlan.plan_end;
                  if (dbPlan.trial_end) localPlan.trialEnd = dbPlan.trial_end;
                  if (dbPlan.trial_start) localPlan.trialStart = dbPlan.trial_start;
                  setAccountPlan(localPlan);
                  if (dbPlan.status === 'active') {
                    setShowTrialExpiry(false);
                    setTrialDaysLeft(null); // Active plan → no trial countdown
                  } else if (dbPlan.status === 'trial' && dbPlan.trial_end) {
                    // Still in trial — show trial countdown
                    const trialEnd = new Date(dbPlan.trial_end).getTime();
                    if (Date.now() < trialEnd) {
                      setShowTrialExpiry(false);
                      const daysLeft = Math.ceil((trialEnd - Date.now()) / (24 * 60 * 60 * 1000));
                      setTrialDaysLeft(Math.max(0, daysLeft));
                    }
                  }
                }
              }
            }
          } catch {
            // Non-fatal — user keeps access from localStorage
          }
        })();
      }

      // Device check is now done in account-gate.tsx at login time
      // (before dashboard renders). No need to repeat here.
    }

    return () => clearInterval(timer);
  }, []);

  // Refresh AMC when store account changes
  useEffect(() => {
    if (storeAccount) {
      setAmcActive(isAMCActive());
      setAmcDays(getAMCDaysRemaining());
    }
  }, [storeAccount]);

  // Track pending sync count (isOnline is now from useOnlineStatus hook).
  // When network is restored, refresh the pending count + auto-retry syncs.
  useEffect(() => {
    const update = () => {
      setPendingSyncCount(getPendingSyncCount());
    };
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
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

  const handleSellerPINSubmit = async () => {
    setLoginError('');
    if (!sellerCode.trim() || sellerPin.length < 4) {
      setLoginError(`Enter complete ${loginMode === 'manager' ? 'Manager' : 'Seller'} Code and 4-digit PIN`);
      return;
    }

    const res = await loginSeller(sellerCode, sellerPin);
    if (res.success && res.seller) {
      const sellerRole = res.seller.role;
      // Validate that the account matches the selected login mode
      const isManagerAccount = sellerRole === 'manager' || sellerRole === 'admin';
      if (loginMode === 'manager' && !isManagerAccount) {
        setLoginError('Yeh account Manager nahi hai. Seller Login use karein.');
        logoutSeller();
        setSellerPin('');
        return;
      }
      if (loginMode === 'seller' && isManagerAccount) {
        setLoginError('Yeh Manager account hai. Manager Login use karein.');
        logoutSeller();
        setSellerPin('');
        return;
      }
      setPreSellerRole(currentRole);
      setActiveSeller(res.seller);
      // MULTI-BRANCH SECURITY: Lock seller to their assigned branch on login.
      // If the seller has a branch_id, set it as the active branch so they can
      // ONLY see/sell their own branch's data. Sellers without a branch_id
      // (managers/admins typically) keep the current branch context.
      if (res.seller.branch_id) {
        setActiveBranchId(res.seller.branch_id);
        setActiveBranchIdState(res.seller.branch_id);
        setBranchTick(t => t + 1);
      }
      // Set the role based on the seller's actual role so the correct nav pages load
      const newRole: UserRole = isManagerAccount ? 'manager' : 'seller';
      setCurrentRole(newRole);
      setShowSellerLogin(false);
      setSellerPin('');
      setSellerCode('');
      setCurrentRoute(newRole === 'manager' ? 'dashboard' : 'billing');
    } else {
      setLoginError(res.error || 'Authentication Failed');
      setSellerPin('');
    }
  };

  // NOTE: preSellerRole is retained for potential future use, but is NO LONGER
  // used in the logout decision. The previous logic checked `initialRole === 'owner'`
  // to return the Owner to their dashboard when they ended a seller shift. This was
  // a CRITICAL SECURITY BUG: anyone using a seller shift session could click "End
  // shift & log out" and immediately see the Owner dashboard without re-authentication
  // — a privilege escalation via logout.
  //
  // FIX: handleSellerLogout now ALWAYS calls onLogout() — every shift-end/logout
  // goes to the login screen, regardless of who started the shift. This enforces
  // strict role isolation: no dashboard of any kind is visible without fresh
  // authentication.
  const [preSellerRole, setPreSellerRole] = useState<UserRole>('owner');

  const handleSellerLogout = () => {
    logoutSeller();
    setActiveSeller(null);
    // ====================================================================
    // CRITICAL SECURITY FIX: ALWAYS call onLogout() — NEVER return to any
    // dashboard directly. Every logout/shift-end must go to the login screen.
    //
    // PREVIOUS BUG: When initialRole === 'owner' (Owner started a seller shift
    // in-app), clicking "End shift & log out" would call setCurrentRole('owner')
    // + setCurrentRoute('dashboard') — giving anyone using the seller shift
    // session immediate access to the Owner dashboard WITHOUT re-authentication.
    // This was a privilege escalation via logout.
    //
    // The user's requirement: "When ANY role (Owner, Manager, or Seller) logs
    // out, they must be taken to the Login/PIN entry screen — no dashboard of
    // any kind should be visible without fresh authentication."
    //
    // The button label itself says "End shift & LOG OUT" — so it must log out
    // to the login screen, not elevate to any dashboard.
    // ====================================================================
    if (onLogout) onLogout();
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
      // Account-scoped transient cart key (prevents any cross-account contamination)
      const acctId = localStorage.getItem('po_active_account') || 'no-acct';
      localStorage.setItem(`po_transient_bridge_cart_${acctId}`, JSON.stringify(items));
      window.dispatchEvent(new Event('po-bridge-cart-updated'));
    }
  };

  const isOwner = currentRole === 'owner';
  const accentColor = isOwner ? 'text-amber-400' : 'text-brand';
  const accentBg = isOwner ? 'from-amber-500 to-yellow-500' : 'bg-brand';

  const navItems = [
    // === SELLER PAGES (Seller sees only these) ===
    ...(currentRole === 'seller' ? [
      { route: 'dashboard' as AppRoute, label: 'Dashboard', icon: LayoutDashboard },
      { route: 'billing' as AppRoute, label: 'POS Cashier Billing', icon: ShoppingCart },
      { route: 'medicines' as AppRoute, label: 'Medicine Formulary', icon: Package },
      { route: 'online-orders' as AppRoute, label: 'Online Orders', icon: ShoppingBag },
      { route: 'interaction-checker' as AppRoute, label: 'Interaction Checker', icon: Brain },
      { route: 'returns' as AppRoute, label: 'Returns & Refunds', icon: RotateCcw },
      { route: 'customers' as AppRoute, label: 'Customers (Udhaar)', icon: Users },
      { route: 'customer-ledger' as AppRoute, label: 'Customer Ledger', icon: CreditCard },
      { route: 'prescriptions' as AppRoute, label: 'Operations Panel', icon: Shield },
    ] : []),

    // === MANAGER PAGES (Manager sees these — includes Seller pages + AI + Expiry + Supplier) ===
    // FEATURE GATING: AI features only visible if tier allows (Pro+)
    ...(currentRole === 'manager' ? [
      { route: 'dashboard' as AppRoute, label: 'Dashboard', icon: LayoutDashboard },
      { route: 'billing' as AppRoute, label: 'POS Cashier Billing', icon: ShoppingCart },
      { route: 'medicines' as AppRoute, label: 'Medicine Formulary', icon: Package },
      { route: 'stock-receiving' as AppRoute, label: 'Stock Receiving (AI)', icon: Truck },
      { route: 'online-orders' as AppRoute, label: 'Online Orders', icon: ShoppingBag },
      // AI features — Pro+ only
      ...(hasFeatureAccess('aiAgentsHub') ? [{ route: 'ai-agents' as AppRoute, label: 'AI Agents Hub', icon: Bot }] : []),
      ...(hasFeatureAccess('aiFeaturesHub') ? [{ route: 'ai-features' as AppRoute, label: 'AI Features Hub', icon: Sparkles }] : []),
      { route: 'interaction-checker' as AppRoute, label: 'Interaction Checker', icon: Brain },
      { route: 'returns' as AppRoute, label: 'Returns & Refunds', icon: RotateCcw },
      { route: 'customers' as AppRoute, label: 'Customers (Udhaar)', icon: Users },
      { route: 'customer-ledger' as AppRoute, label: 'Customer Ledger', icon: CreditCard },
      { route: 'prescriptions' as AppRoute, label: 'Operations Panel', icon: Shield },
      { route: 'expiry-alerts' as AppRoute, label: 'Expiry Alerts', icon: Calendar },
      { route: 'supplier-payments' as AppRoute, label: 'Supplier Payments', icon: CreditCard },
    ] : []),

    // === OWNER PAGES (Owner sees ALL pages — full access) ===
    // Dev John / Platform Admin / Store Owner — sab pages visible
    // FEATURE GATING: Pro+ features (AI, FBR, Financing, Store Manager) hidden from Starter
    ...(currentRole === 'owner' ? [
      { route: 'dashboard' as AppRoute, label: 'Dashboard', icon: LayoutDashboard },
      { route: 'billing' as AppRoute, label: 'POS Cashier Billing', icon: ShoppingCart },
      { route: 'medicines' as AppRoute, label: 'Medicine Formulary', icon: Package },
      { route: 'online-orders' as AppRoute, label: 'Online Orders', icon: ShoppingBag },
      // AI features — Pro+ only
      ...(hasFeatureAccess('aiAgentsHub') ? [{ route: 'ai-agents' as AppRoute, label: 'AI Agents Hub', icon: Bot }] : []),
      ...(hasFeatureAccess('aiFeaturesHub') ? [{ route: 'ai-features' as AppRoute, label: 'AI Features Hub', icon: Sparkles }] : []),
      { route: 'stock-receiving' as AppRoute, label: 'Stock Receiving (AI)', icon: Truck },
      { route: 'interaction-checker' as AppRoute, label: 'Interaction Checker', icon: Brain },
      { route: 'returns' as AppRoute, label: 'Returns & Refunds History', icon: RotateCcw },
      { route: 'prescriptions' as AppRoute, label: 'Operations Panel', icon: Shield },
      { route: 'expiry-alerts' as AppRoute, label: 'Expiry Alerts', icon: Calendar }, // All tiers
      { route: 'seller-management' as AppRoute, label: 'Sellers & Stats', icon: User },
      { route: 'customers' as AppRoute, label: 'Customers (Udhaar)', icon: Users }, // All tiers
      { route: 'customer-ledger' as AppRoute, label: 'Customer Ledger', icon: CreditCard }, // All tiers
      { route: 'supplier-payments' as AppRoute, label: 'Supplier Payments', icon: CreditCard },
      { route: 'purchase-orders' as AppRoute, label: 'Purchase Orders', icon: Package },
      { route: 'branches' as AppRoute, label: 'Branches', icon: Building2 },
      { route: 'license' as AppRoute, label: 'Security & Audit', icon: Key },
      // Pro+ only
      ...(hasFeatureAccess('fbrIntegration') ? [{ route: 'fbr-settings' as AppRoute, label: 'FBR Settings', icon: FileText }] : []),
      ...(hasFeatureAccess('inventoryFinancing') ? [{ route: 'inventory-financing' as AppRoute, label: 'Inventory Financing', icon: TrendingUp }] : []),
      { route: 'pricing' as AppRoute, label: 'Pricing & Plans', icon: CreditCardIcon },
      // PLATFORM ADMIN ONLY: Payment Requests panel
      ...(isPlatformAdmin(storeAccount?.id || getCurrentAccountId())
        ? [{ route: 'payment-requests' as AppRoute, label: 'Payment Requests', icon: CreditCard }]
        : []),
      // STORE OWNER ONLY: Renew Plan
      ...(!isPlatformAdmin(storeAccount?.id || getCurrentAccountId())
        ? [{ route: 'renew-plan' as AppRoute, label: 'Renew Plan', icon: CreditCard }]
        : []),
      // AI Store Manager — Pro+ only
      ...(hasFeatureAccess('aiStoreManager') ? [{ route: 'store-manager' as AppRoute, label: 'AI Store Manager', icon: Brain }] : []),
      // MODULE 3: Substitute Admin — Owner/Manager only
      { route: 'substitute-admin' as AppRoute, label: 'Substitute Admin', icon: Repeat },
      // Migration Wizard — Owner only
      { route: 'migration-wizard' as AppRoute, label: 'Migration Wizard', icon: Wand2 },
      // Grant Lifetime Access — PLATFORM ADMIN ONLY (Owner of the software)
      // This is hidden from regular store owners, managers, and sellers.
      // Only Dev John / Platform Admin can grant lifetime access to client stores.
      ...(isPlatformAdmin(storeAccount?.id || getCurrentAccountId())
        ? [{ route: 'grant-lifetime' as AppRoute, label: 'Grant Lifetime', icon: Crown }]
        : []),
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
    <div className="h-screen flex flex-col overflow-hidden bg-[#050a15] text-slate-100 font-sans selection:bg-brand/30 selection:text-white">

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

          {/* MULTI-BRANCH SELECTOR — permanent dropdown in header.
              Shows when account has >1 active branch (Enterprise tier).
              Owners/managers can switch between branches or view "All Branches".
              Sellers are locked to their assigned branch (handled in Phase 4). */}
          {branchList.length > 1 && (currentRole === 'owner' || currentRole === 'manager') && (
            <div className="relative">
              <button
                onClick={() => setShowBranchDropdown(!showBranchDropdown)}
                className="flex items-center gap-1.5 bg-slate-950/80 border border-slate-800 hover:border-brand/50 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-slate-200 cursor-pointer transition-colors"
                title="Switch branch"
              >
                <Building2 className="h-3.5 w-3.5 text-brand" />
                <span className="hidden sm:inline max-w-[120px] truncate">{getActiveBranchLabel()}</span>
                <span className="sm:hidden">Branch</span>
              </button>
              {showBranchDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowBranchDropdown(false)} />
                  <div className="absolute top-full left-0 mt-1 w-52 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl z-50 overflow-hidden">
                    <button
                      onClick={() => {
                        setActiveBranchId('all');
                        setActiveBranchIdState('all');
                        setShowBranchDropdown(false);
                        setBranchTick(t => t + 1);
                      }}
                      className={`w-full text-left px-3 py-2 text-[11px] font-semibold hover:bg-slate-800 cursor-pointer flex items-center gap-2 ${activeBranchId === 'all' || !activeBranchId ? 'text-brand bg-brand/5' : 'text-slate-300'}`}
                    >
                      <Building2 className="h-3.5 w-3.5" />
                      All Branches
                      {(activeBranchId === 'all' || !activeBranchId) && <span className="ml-auto text-brand">✓</span>}
                    </button>
                    <div className="border-t border-slate-800" />
                    {branchList.map(br => (
                      <button
                        key={br.id}
                        onClick={() => {
                          setActiveBranchId(br.id);
                          setActiveBranchIdState(br.id);
                          setShowBranchDropdown(false);
                          setBranchTick(t => t + 1);
                        }}
                        className={`w-full text-left px-3 py-2 text-[11px] font-semibold hover:bg-slate-800 cursor-pointer flex items-center gap-2 ${activeBranchId === br.id ? 'text-brand bg-brand/5' : 'text-slate-300'}`}
                      >
                        <Building2 className="h-3.5 w-3.5" />
                        <span className="truncate">{br.name}</span>
                        {br.is_main && <span className="text-[7px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1 rounded">MAIN</span>}
                        {activeBranchId === br.id && <span className="ml-auto text-brand">✓</span>}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Center Clock */}
        <div className="hidden md:flex items-center gap-2 text-xs font-mono bg-slate-950/80 border border-slate-800/80 px-4 py-1.5 rounded-lg text-slate-300 shadow-inner">
          <Clock className={`h-3.5 w-3.5 animate-pulse ${accentColor}`} />
          <span>{currentTime}</span>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* ============================================================ */}
          {/* UNIFIED LICENSE BADGE                                        */}
          {/* ============================================================ */}
          {/* Shows ONE badge based on account plan status:                */}
          {/*   - Trial  → amber "Free Trial: Xd left" (clickable → pricing)*/}
          {/*   - Active → green "Plan Active: Xd left"                    */}
          {/*   - Expired→ red "License Expired" (clickable → renew)       */}
          {/* Dev account → green "Dev Access" (no expiry)                */}
          {/* ============================================================ */}
          {(() => {
            const currentAcctId = getCurrentAccountId();
            if (isDevAccount(currentAcctId)) {
              return (
                <span className="hidden sm:inline-flex items-center gap-1 bg-brand/10 text-brand border border-brand/20 px-2.5 py-1 rounded-lg text-[10px] font-bold">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse" />
                  Dev Access
                </span>
              );
            }
            // Trial — amber, clickable
            if (trialDaysLeft !== null && trialDaysLeft > 0 && currentRole === 'owner') {
              return (
                <button
                  onClick={() => setCurrentRoute('pricing')}
                  className="inline-flex items-center gap-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer hover:bg-amber-500/20 transition-colors"
                  title="Free trial chal raha hai — plan purchase karein"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Free Trial: {trialDaysLeft}d left
                </button>
              );
            }
            // Active plan — green (uses AMC days which is synced with plan)
            if (amcActive && trialDaysLeft === null) {
              return (
                <button
                  onClick={() => setCurrentRoute('pricing')}
                  className="hidden sm:inline-flex items-center gap-1 bg-brand/10 text-brand border border-brand/20 px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer hover:bg-brand/20 transition-colors"
                  title="Plan active hai — renewal ke liye click karein"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse" />
                  Plan Active &bull; {amcDays}d left
                </button>
              );
            }
            // Expired — red, clickable
            if (!amcActive && trialDaysLeft === null) {
              return (
                <button
                  onClick={() => setCurrentRoute('pricing')}
                  className="inline-flex items-center gap-1 bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer hover:bg-red-500/20 transition-colors"
                  title="License expire ho gaya — renew karein"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
                  License Expired
                </button>
              );
            }
            return null;
          })()}

          {/* Offline indicator — clickable to see which features are affected */}
          {!isOnline && (
            <button
              onClick={() => setShowOfflineHelp(true)}
              className="inline-flex items-center gap-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer hover:bg-amber-500/20 transition-colors"
              title="Click to see which features need internet"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              Offline
            </button>
          )}
          {isOnline && pendingSyncCount > 0 && (
            <span className="inline-flex items-center gap-1 bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2.5 py-1 rounded-lg text-[10px] font-bold">
              Syncing {pendingSyncCount}...
            </span>
          )}

          {/* INFO BUTTON — opens Screenshots/Help/About modal (top-right ?) */}
          <button
            onClick={() => setShowInfoModal(true)}
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-800/60 text-slate-400 border border-slate-700/50 hover:text-brand hover:border-brand/30 cursor-pointer transition-colors"
            title="Screenshots, Help Guide, About Us"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          {/* DB Sync Issue indicator — shows when Supabase sync failed */}
          {dbSyncPending > 0 && (
            <button
              onClick={() => { retryPendingSyncs().then(() => setDbSyncPending(getDbPendingSyncCount())); }}
              className="inline-flex items-center gap-1 bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer hover:bg-red-500/20 transition-colors"
              title={`${dbSyncPending} data type(s) failed to sync to Supabase. Click to retry.`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
              Sync Issue ({dbSyncPending})
            </button>
          )}

          {(currentRole === 'owner' || currentRole === 'manager') && !activeSeller && (
            <div className="flex gap-2">
              <button
                onClick={() => { setLoginMode('seller'); setShowSellerLogin(true); setLoginError(''); }}
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all duration-200 hover:border-brand/50 hover:text-brand flex items-center gap-1.5"
              >
                <User className="h-3 w-3" />
                Seller Login
              </button>
              <button
                onClick={() => { setLoginMode('manager'); setShowSellerLogin(true); setLoginError(''); }}
                className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all duration-200 hover:border-sky-500/50 hover:text-sky-400 flex items-center gap-1.5"
              >
                <Users className="h-3 w-3" />
                Manager Login
              </button>
            </div>
          )}

          {activeSeller && (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <span className="text-[10px] uppercase font-mono block font-bold flex items-center justify-end gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full ${activeSeller.role === 'manager' || activeSeller.role === 'admin' ? 'bg-sky-400' : 'bg-brand'} animate-pulse`} />
                  <span className={activeSeller.role === 'manager' || activeSeller.role === 'admin' ? 'text-sky-400' : 'text-brand'}>
                    {activeSeller.role === 'manager' || activeSeller.role === 'admin' ? 'MANAGER' : 'SELLER'} SHIFT
                  </span>
                </span>
                <span className="text-xs font-semibold text-slate-200">{activeSeller.full_name}</span>
                <span className="text-[9px] text-slate-500 font-mono block">{activeSeller.seller_code}</span>
              </div>
              <div className="flex items-center gap-1.5 sm:hidden">
                <div className={`p-1.5 rounded-lg ${activeSeller.role === 'manager' || activeSeller.role === 'admin' ? 'bg-sky-500/10 text-sky-400' : 'bg-brand/10 text-brand'}`}>
                  {activeSeller.role === 'manager' || activeSeller.role === 'admin' ? <Users className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>
              </div>
              <button
                onClick={() => { if (confirm('Shift end karke logout karein?')) handleSellerLogout(); }}
                className="p-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded border border-red-500/15 cursor-pointer transition-colors"
                title="End shift & log out"
                aria-label="End shift and log out"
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
        <aside className={`fixed inset-y-0 left-0 top-16 z-40 w-64 bg-[#070b19]/95 backdrop-blur-xl border-r border-[#1e293b]/40 flex flex-col transform transition-transform duration-300 lg:translate-x-0 lg:static lg:top-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          {/* Sidebar nav — independently scrollable */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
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
                // OFFLINE MODE: Disable online-only routes (AI, Payment Requests, FBR)
                const onlineOnly = isRouteOnlineOnly(item.route);
                const disabledOffline = !isOnline && onlineOnly;
                return (
                  <button
                    key={item.route}
                    onClick={() => !disabledOffline && handleNavigate(item.route)}
                    disabled={disabledOffline}
                    title={disabledOffline ? 'Internet required — yeh feature offline available nahi hai' : undefined}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                      disabledOffline
                        ? 'text-slate-600 cursor-not-allowed opacity-50'
                        : isActive
                          ? isOwner
                            ? 'bg-amber-500 text-slate-950 font-bold shadow-[0_0_15px_rgba(245,158,11,0.25)] cursor-pointer'
                            : 'bg-brand text-[#050a15] font-bold shadow-[0_0_15px_rgba(2,195,154,0.25)] cursor-pointer'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white cursor-pointer'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${item.route === 'ai-agents' && !disabledOffline ? 'animate-pulse' : ''}`} />
                    {item.label}
                    {disabledOffline && (
                      <span className="ml-auto text-[8px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20 px-1 py-0.5 rounded">
                        Online
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status Block — fixed at bottom of sidebar (outside scroll area) */}
          <div className="flex-shrink-0 p-4 border-t border-[#1e293b]/40">
            <div className="bg-slate-950/60 p-3.5 rounded-xl border border-brand/10 space-y-2 neon-border">
              <div className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${isOwner ? 'bg-amber-400' : 'bg-brand'} animate-pulse shadow-[0_0_8px_currentColor]`} />
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${accentColor}`}>SYS_LIVE</span>
              </div>
              <p className="text-[9px] text-slate-400 font-mono leading-relaxed">
                PharmaOS • {currentRole.toUpperCase()} Mode
              </p>
            </div>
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
              key={`${currentRoute}-${branchTick}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="min-h-full"
            >
              {currentRoute === 'dashboard' && (
                <DashboardView onNavigate={handleNavigate} />
              )}

              {currentRoute === 'billing' && (
                <POSBilling
                  currentSellerName={activeSeller ? activeSeller.full_name : 'System Administrator'}
                  currentSellerId={activeSeller ? activeSeller.id : undefined}
                  currentSellerDiscountLimit={activeSeller ? activeSeller.discount_limit : 100}
                  currentSellerRole={activeSeller ? activeSeller.role : 'admin'}
                />
              )}

              {currentRoute === 'medicines' && (
                <MedicinesView />
              )}

              {currentRoute === 'ai-agents' && (
                <Suspense fallback={<LazyFallback />}>
                  <AIAgentsView />
                </Suspense>
              )}

              {currentRoute === 'ai-features' && currentRole !== 'seller' && (
                <Suspense fallback={<LazyFallback />}>
                  <AIFeaturesView onNavigate={(r) => setCurrentRoute(r as AppRoute)} currentRole={currentRole} />
                </Suspense>
              )}

              {currentRoute === 'audit-log' && currentRole !== 'seller' && (
                <Suspense fallback={<LazyFallback />}>
                  <SecurityView onNavigate={(r) => setCurrentRoute(r as AppRoute)} />
                </Suspense>
              )}

              {(currentRoute === 'license' || currentRoute === 'audit-log') && currentRole !== 'seller' && (
                <Suspense fallback={<LazyFallback />}>
                  <SecurityView onNavigate={(r) => setCurrentRoute(r as AppRoute)} />
                </Suspense>
              )}

              {currentRoute === 'store-manager' && currentRole === 'owner' && (
                <Suspense fallback={<LazyFallback />}>
                  <StoreManagerView userRole={currentRole} />
                </Suspense>
              )}

              {currentRoute === 'stock-receiving' && currentRole !== 'seller' && (
                <Suspense fallback={<LazyFallback />}>
                  <StockReceivingView />
                </Suspense>
              )}

              {currentRoute === 'returns' && (
                <Suspense fallback={<LazyFallback />}>
                  <ReturnsView />
                </Suspense>
              )}

              {currentRoute === 'supplier-payments' && currentRole !== 'seller' && (
                <Suspense fallback={<LazyFallback />}>
                  <SupplierPaymentsView />
                </Suspense>
              )}

              {currentRoute === 'customers' && (
                <Suspense fallback={<LazyFallback />}>
                  <CustomersView currentRole={currentRole} />
                </Suspense>
              )}

              {currentRoute === 'customer-ledger' && (
                <Suspense fallback={<LazyFallback />}>
                  <CustomerLedgerView currentRole={currentRole} />
                </Suspense>
              )}

              {currentRoute === 'fbr-settings' && currentRole === 'owner' && (
                <Suspense fallback={<LazyFallback />}>
                  <FBRSettingsView />
                </Suspense>
              )}

              {currentRoute === 'inventory-financing' && currentRole === 'owner' && (
                <Suspense fallback={<LazyFallback />}>
                  <InventoryFinancingView />
                </Suspense>
              )}

              {currentRoute === 'reorder-drafts' && currentRole === 'owner' && (
                <Suspense fallback={<LazyFallback />}>
                  <ReorderDraftsView />
                </Suspense>
              )}

              {currentRoute === 'substitute-admin' && (currentRole === 'owner' || currentRole === 'manager') && (
                <Suspense fallback={<LazyFallback />}>
                  <SubstituteAdminView />
                </Suspense>
              )}

              {currentRoute === 'purchase-orders' && (currentRole === 'owner' || currentRole === 'manager') && (
                <Suspense fallback={<LazyFallback />}>
                  <PurchaseOrdersView />
                </Suspense>
              )}

              {currentRoute === 'migration-wizard' && currentRole === 'owner' && (
                <Suspense fallback={<LazyFallback />}>
                  <MigrationWizard />
                </Suspense>
              )}

              {currentRoute === 'grant-lifetime' && currentRole === 'owner' && storeAccount?.id && isPlatformAdmin(storeAccount.id) && (
                <Suspense fallback={<LazyFallback />}>
                  <GrantLifetimeView />
                </Suspense>
              )}

              {currentRoute === 'expiry-alerts' && (
                <Suspense fallback={<LazyFallback />}>
                  <ExpiryAlertsView />
                </Suspense>
              )}

              {currentRoute === 'branches' && currentRole !== 'seller' && (
                <Suspense fallback={<LazyFallback />}>
                  <BranchesView />
                </Suspense>
              )}

              {currentRoute === 'online-orders' && currentRole !== 'seller' && (
                <Suspense fallback={<LazyFallback />}>
                  <OnlineOrdersView />
                </Suspense>
              )}

              {currentRoute === 'interaction-checker' && (
                <Suspense fallback={<LazyFallback />}>
                  <InteractionCheckerView />
                </Suspense>
              )}

              {currentRoute === 'seller-management' && currentRole !== 'seller' && (
                <Suspense fallback={<LazyFallback />}>
                  <SellerManagementView />
                </Suspense>
              )}

              {['prescriptions', 'patients', 'suppliers', 'expenses', 'reports', 'settings'].includes(currentRoute) && (
                <Suspense fallback={<LazyFallback />}>
                  <OperationsView
                    initialTab={currentRoute as any}
                    onDispensePrescription={handleDispenseRxToPOS}
                    onNavigate={handleNavigate}
                    currentRole={currentRole}
                  />
                </Suspense>
              )}

              {currentRoute === 'pricing' && currentRole === 'owner' && (
                <Suspense fallback={<LazyFallback />}>
                <PricingView
                  showCurrentPlan
                  onSelectPlan={(tier, cycle) => {
                    // CRITICAL FIX: Do NOT activate plan directly — redirect to
                    // Renew Plan (Easypaisa payment) page with plan pre-filled.
                    // Plan only activates when admin approves the payment request.
                    setPendingPlanSelection({ tier, billingCycle: cycle });
                    setCurrentRoute('renew-plan');
                  }}
                  onContactSales={() => {
                    alert('📞 Contact Sales:\n\nEmail: jouna863@gmail.com\nPhone: +923494117212\n\nHamari team aapko custom Enterprise quote provide karegi.');
                  }}
                />
                </Suspense>
              )}

              {currentRoute === 'renew-plan' && currentRole === 'owner' && storeAccount?.id && !isPlatformAdmin(storeAccount.id) && (
                <Suspense fallback={<LazyFallback />}>
                <PaymentRequestView
                  accountId={storeAccount.id}
                  initialTier={pendingPlanSelection?.tier}
                  initialBillingCycle={pendingPlanSelection?.billingCycle}
                  hidePlanSelector={!!pendingPlanSelection}
                  onPaymentSubmitted={() => {
                    setPendingPlanSelection(null);
                  }}
                />
                </Suspense>
              )}

              {currentRoute === 'payment-requests' && currentRole === 'owner' && storeAccount?.id && isPlatformAdmin(storeAccount.id) && (
                <Suspense fallback={<LazyFallback />}>
                  <PaymentRequestsPanel accountId={storeAccount.id} isPlatformAdmin />
                </Suspense>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* ============================================================ */}
      {/* TRIAL EXPIRY OVERLAY — blocks access when trial/plan expires */}
      {/* ============================================================ */}
      {showTrialExpiry && currentRole === 'owner' && (
        <Suspense fallback={null}>
        <TrialExpiryOverlay
          accountId={storeAccount?.id || getCurrentAccountId() || undefined}
          onPlanPurchased={() => {
            setShowTrialExpiry(false);
            setTrialDaysLeft(null);
            if (typeof window !== 'undefined') window.location.reload();
          }}
          onContactSales={() => {
            alert('📞 Contact Sales:\n\nEmail: jouna863@gmail.com\nPhone: +923494117212');
          }}
        />
        </Suspense>
      )}

      {/* ============================================================ */}
      {/* DEVICE LIMIT BLOCK — blocks access when device limit reached  */}
      {/* ============================================================ */}
      {deviceBlocked && currentRole === 'owner' && (
        <div className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-red-500/40 rounded-xl p-6 max-w-md w-full text-center space-y-4">
            <div className="inline-flex bg-red-500/10 p-4 rounded-full text-red-400 border border-red-500/20">
              <Lock className="h-8 w-8" />
            </div>
            <h2 className="text-lg font-bold text-slate-100">Device Limit Poori Ho Chuki Hai</h2>
            <p className="text-sm text-slate-400">
              Aapki plan ki device limit poori ho chuki hai. Koi purani device remove karein ya plan upgrade karein.
            </p>
            <button
              onClick={() => {
                setDeviceBlocked(false);
                setCurrentRoute('pricing');
              }}
              className="bg-brand text-[#050a15] font-bold text-sm px-4 py-2 rounded-lg cursor-pointer"
            >
              View Plans / Manage Devices
            </button>
          </div>
        </div>
      )}

      {/* Seller PIN Login Modal */}
      {showSellerLogin && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-sm w-full space-y-4 animate-fade-in text-center flex flex-col">
            <div className="space-y-1">
              <div className={`inline-flex p-2.5 rounded-full border mb-1 ${loginMode === 'manager' ? 'bg-sky-500/10 text-sky-400 border-sky-500/20' : 'bg-teal-500/10 text-teal-400 border-teal-500/20'}`}>
                {loginMode === 'manager' ? <Users className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
              </div>
              <h3 className="text-base font-semibold text-white">{loginMode === 'manager' ? 'Manager Shift Login' : 'Seller Shift Login'}</h3>
              <p className="text-xs text-slate-400">Enter your {loginMode === 'manager' ? 'Manager' : 'Seller'} Code and 4-digit PIN</p>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                placeholder={`${loginMode === 'manager' ? 'Manager' : 'Seller'} Code (e.g. ${loginMode === 'manager' ? 'M001' : 'S001'})`}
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
              {loginMode === 'manager'
                ? 'Demo Manager: M001 / 4567'
                : 'Demo Seller: S001 / 1234  |  S002 / 2345'}
            </div>

            {/* Quick switch between login modes */}
            <div className="flex gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => { setLoginMode('seller'); setLoginError(''); setSellerPin(''); }}
                className={`flex-1 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${loginMode === 'seller' ? 'bg-brand text-[#050a15]' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Seller Login
              </button>
              <button
                type="button"
                onClick={() => { setLoginMode('manager'); setLoginError(''); setSellerPin(''); }}
                className={`flex-1 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${loginMode === 'manager' ? 'bg-sky-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Manager Login
              </button>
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

      {/* ============================================================ */}
      {/* INFO MODAL — Screenshots/Help/About (top-right ? icon)        */}
      {/* ============================================================ */}
      {/* InfoModal is lazy-loaded — wrap in Suspense */}
      <Suspense fallback={null}>
        {showInfoModal && <InfoModal open={showInfoModal} onClose={() => setShowInfoModal(false)} />}
      </Suspense>

      {/* GRACEFUL FALLBACK TOAST — database overloaded (friendly, non-alarming) */}
      {dbOverloadToast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[95] bg-amber-500/90 text-slate-950 px-5 py-3 rounded-xl shadow-xl flex items-center gap-2 text-sm font-bold">
          <RefreshCw className="h-4 w-4 animate-spin" />
          System thoda busy hai — aapka data safely save ho gaya hai, jald hi sync ho jayega.
        </div>
      )}

      {/* ============================================================ */}
      {/* OFFLINE HELP MODAL — shows which features need internet       */}
      {/* ============================================================ */}
      {showOfflineHelp && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowOfflineHelp(false)}
        >
          <div
            className="bg-slate-900 border border-amber-500/40 rounded-xl p-6 max-w-md w-full space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="bg-amber-500/10 p-2.5 rounded-lg border border-amber-500/30">
                <span className="h-3 w-3 rounded-full bg-amber-400 animate-pulse block" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Offline Mode Active</h3>
                <p className="text-[10px] text-slate-400">Internet connection nahi mil raha</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <p className="text-green-400 font-bold mb-1.5 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                  Offline Available (kaam karte hain)
                </p>
                <p className="text-slate-400 leading-relaxed pl-3">
                  POS Billing, Medicine Formulary, Dashboard, Customers (Udhaar),
                  Returns & Refunds, Expiry Alerts, Branches, Sellers, Reports,
                  Stock Receiving (manual), Bulk Processor (CSV parsing)
                </p>
              </div>

              <div>
                <p className="text-amber-400 font-bold mb-1.5 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  Internet Required (disabled hain)
                </p>
                <p className="text-slate-400 leading-relaxed pl-3">
                  AI Agents Hub, AI Features Hub, AI Store Manager,
                  Interaction Checker, Migration Wizard, Payment Requests,
                  FBR Settings, Inventory Financing
                </p>
              </div>

              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  <span className="font-bold text-slate-200">Note:</span> Aapki
                  sales aur data localStorage mein save hote rahenge. Jab
                  internet wapas aayega, sab kuch automatically Supabase cloud
                  mein sync ho jayega — koi manual step nahi.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowOfflineHelp(false)}
              className="w-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors"
            >
              Samajh gaya
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
