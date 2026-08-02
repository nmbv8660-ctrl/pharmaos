'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, Lock, Key, Mail, User, Building2, Phone, MapPin,
  LogIn, UserPlus, LogOut, ChevronRight, Shield, CheckCircle,
  Sparkles, Store, Users, ArrowRight, ArrowLeft, KeyRound,
  CreditCard, X
} from 'lucide-react';
import {
  initDB, getCurrentAccount, loginStoreAccount,
  registerStoreAccount, registerStoreAccountAsync, logoutStoreAccount,
  findStoresByPin, loginWithStorePin, loginSeller, migrateAccountData,
  ensureCatalogLoaded, syncAllFromDb, checkAndAutoGenerateReorderDraft,
  shouldGenerateDailyReport, generateDailyReport, checkAndGenerateExpiryDiscounts
} from '@/lib/pharma/store';
import { createSessionToken, setSessionToken, logAuditEvent } from '@/lib/pharma/security';
import type { StoreAccount } from '@/lib/pharma/types';
import { PharmaAppShell } from './pharma-app-shell';
import { PricingView } from './views/pricing-view';
import { registerDeviceDB } from '@/lib/pharma/pricing';
import { isDevAccount } from '@/lib/pharma/dev-account';
import { PreSignupLanding } from './pre-signup-landing';

export function AccountGate() {
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginRole, setLoginRole] = useState<'owner' | 'manager' | 'seller'>('owner');
  const [loginSellerName, setLoginSellerName] = useState<string | undefined>(undefined);
  const [view, setView] = useState<'login' | 'register'>('login');
  // PRE-SIGNUP LANDING: New visitors see marketing content FIRST.
  // When they click "Get Started", showLanding=false → login/register form appears.
  const [showLanding, setShowLanding] = useState(true);
  // BUG 1 FIX: authSessionKey is incremented on every logout. It is passed as
  // the `key` prop to AccountAuthScreen, forcing React to FULLY unmount and
  // remount the entire login/register UI. This is the most reliable way to:
  //   (1) Clear ALL React state (login fields AND registration form).
  //   (2) Discard the underlying DOM <input> elements — which defeats browser
  //       autofill / password-manager pre-fill (Chrome ignores autoComplete="off").
  // Every time the user logs out, they get a brand-new, completely empty form.
  const [authSessionKey, setAuthSessionKey] = useState(0);

  useEffect(() => {
    initDB();
    // PERF: Load medicine catalog from API/IndexedDB (replaces 10MB static import)
    // Non-blocking — the login screen shows immediately while catalog loads in background
    ensureCatalogLoaded().catch(err => console.warn('[Catalog] Load failed:', err));

    // OFFLINE FIX: DON'T clear session on every page mount!
    // OLD CODE (lines 50-54) cleared po_active_account + po_session_token on
    // EVERY mount. This meant: if network drops → browser reloads → user is
    // LOGGED OUT and has to re-login. This is extremely disruptive.
    //
    // NEW: Check if a VALID session token exists. If yes, restore the session
    // (auto-login). If no (first visit or explicit logout), show login screen.
    if (!ready && typeof window !== 'undefined') {
      const token = window.sessionStorage.getItem('po_session_token');
      const activeAcct = window.localStorage.getItem('po_active_account');

      if (token && activeAcct) {
        // Valid session exists — restore it (auto-login, NO re-login needed)
        try {
          const session = JSON.parse(atob(token));
          if (session.expires_at && Date.now() < session.expires_at) {
            // Session still valid — auto-login
            const restoredRole: UserRole = session.role === 'manager' ? 'manager' : session.role === 'seller' ? 'seller' : 'owner';
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLoginRole(restoredRole);
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLoginSellerName(session.seller_name);
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLoggedIn(true);
          } else {
            // Session expired — clear and show login
            window.localStorage.removeItem('po_active_account');
            window.localStorage.removeItem('po_current_seller_id');
            window.localStorage.removeItem('po_active_session_id');
            window.sessionStorage.removeItem('po_session_token');
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLoggedIn(false);
          }
        } catch {
          // Invalid token — clear and show login
          window.sessionStorage.removeItem('po_session_token');
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setLoggedIn(false);
        }
      } else {
        // No session — show login screen
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoggedIn(false);
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReady(true);
    }

    // BUG 2 FIX: Listen for browser back/forward button.
    // If session is invalid (token cleared), force back to login screen.
    const handlePopState = () => {
      const token = window.sessionStorage.getItem('po_session_token');
      if (!token) {
        setLoggedIn(false);
        setView('login');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleLogout = () => {
    logoutStoreAccount();
    setLoggedIn(false);
    setView('login');
    setShowLanding(true); // Show landing page again on logout
    // BUG 1 FIX: Bump the authSessionKey so AccountAuthScreen is fully
    // remounted with empty fields (defeats browser autofill + clears state).
    setAuthSessionKey(k => k + 1);
    // BUG 2 FIX: Prevent back-button from showing cached authenticated page.
    // Replace current history entry so back button can't return to dashboard.
    if (typeof window !== 'undefined') {
      // Clear ALL session-related state from localStorage (belt + suspenders)
      window.localStorage.removeItem('po_active_account');
      window.localStorage.removeItem('po_current_seller_id');
      window.localStorage.removeItem('po_active_session_id');
      window.sessionStorage.removeItem('po_session_token');
      // Replace history state to prevent back navigation to authenticated views
      window.history.replaceState(null, '', window.location.href);
      // Push a new state so back button goes to the same login page
      window.history.pushState({ page: 'login' }, '', window.location.href);
    }
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050a15]">
        <div className="text-center space-y-4">
          <div className="inline-flex bg-brand/10 p-4 rounded-full text-brand border border-brand/20 animate-pulse">
            <Bot className="h-8 w-8" />
          </div>
          <p className="text-slate-400 font-mono text-sm">Initializing PharmaOS...</p>
        </div>
      </div>
    );
  }

  // BUG 2 FIX: Re-validate session on every render (not just navigation).
  // If loggedIn=true but session token is missing (e.g., after back-button),
  // force logout and show login screen.
  if (loggedIn && typeof window !== 'undefined') {
    const token = window.sessionStorage.getItem('po_session_token');
    const activeAcct = window.localStorage.getItem('po_active_account');
    if (!token || !activeAcct) {
      // Session was cleared (by logout or page reload) — force back to login
      setLoggedIn(false);
      setView('login');
    }
  }

  if (loggedIn) {
    return <PharmaAppShell onLogout={handleLogout} initialRole={loginRole} initialSellerName={loginSellerName} />;
  }

  // PRE-SIGNUP LANDING: New visitors see marketing content FIRST.
  // When they click "Get Started" / "Login", showLanding=false → auth form appears.
  if (showLanding) {
    return (
      <PreSignupLanding
        onGetStarted={(action) => {
          setView(action);
          setShowLanding(false);
        }}
      />
    );
  }

  return (
    <AccountAuthScreen
      key={authSessionKey}
      view={view}
      onViewChange={setView}
      onLoginSuccess={(role, sellerName) => {
        setLoginRole(role);
        setLoginSellerName(sellerName);
        setLoggedIn(true);
        // DB SYNC: Only sync if online — if offline, localStorage data is used as-is
        if (typeof navigator !== 'undefined' && navigator.onLine) {
          syncAllFromDb().catch(() => {});
        }
        // FEATURE 1: Auto-check for reorder drafts on login
        if (role === 'owner' || role === 'manager') {
          checkAndAutoGenerateReorderDraft();
          // FEATURE 3: Auto-generate daily report if 24h since last
          if (shouldGenerateDailyReport()) {
            generateDailyReport();
          }
          // FEATURE 4: Auto-generate expiry discounts
          checkAndGenerateExpiryDiscounts();
        }
      }}
    />
  );
}

function AccountAuthScreen({
  view, onViewChange, onLoginSuccess
}: {
  view: 'login' | 'register';
  onViewChange: (v: 'login' | 'register') => void;
  onLoginSuccess: (role: 'owner' | 'manager' | 'seller', sellerName?: string) => void;
}) {
  // Three-step login: 1=Store PIN, 2=Role Selection, 3=Credentials
  const [loginStep, setLoginStep] = useState<1 | 2 | 3>(1);
  const [storePin, setStorePin] = useState('');
  const [matchedStores, setMatchedStores] = useState<StoreAccount[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [selectedRole, setSelectedRole] = useState<'owner' | 'manager' | 'seller'>('owner');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [sellerCode, setSellerCode] = useState('');
  const [sellerPin, setSellerPin] = useState('');
  const [pinLoading, setPinLoading] = useState(false);
  const [storeName, setStoreName] = useState('');

  // Registration state — declared BEFORE the reset effect so the effect can
  // call setRegForm (BUG 1 FIX: regForm was previously NOT reset, causing
  // stale/pre-filled text on the Registration screen).
  const [regForm, setRegForm] = useState({
    store_name: '', owner_name: '', owner_phone: '', owner_email: '',
    password: '', store_pin: '', address: '', city: '', license_number: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPricingModal, setShowPricingModal] = useState(false);

  // BUG 1 FIX (comprehensive): Reset ALL form fields — login AND registration —
  // on mount AND whenever the user switches between login/register views.
  // Combined with the `key={authSessionKey}` prop on AccountAuthScreen (which
  // forces a full remount on logout), this guarantees every field loads
  // completely empty every time, with no stale or browser-autofilled values.
  useEffect(() => {
    setLoginStep(1);
    setStorePin('');
    setStoreName('');
    setMatchedStores([]);
    setSelectedStoreId('');
    setSelectedRole('owner');
    setUserEmail('');
    setUserPassword('');
    setSellerCode('');
    setSellerPin('');
    setRegForm({
      store_name: '', owner_name: '', owner_phone: '', owner_email: '',
      password: '', store_pin: '', address: '', city: '', license_number: '',
    });
    setError(null);
    setLoading(false);
    setPinLoading(false);
  }, [view]); // Reset when switching between login/register views (and on mount)

  // Step 1: Verify Store Name + PIN (both must match)
  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!storeName.trim()) {
      setError('Store name enter karein');
      return;
    }
    if (storePin.length < 4) {
      setError('Store PIN 4 digits ka hona chahiye');
      return;
    }
    setPinLoading(true);
    try {
      // Find stores that match BOTH name AND PIN
      const stores = await findStoresByPin(storePin);
      const matched = stores.filter(s =>
        s.store_name.toLowerCase().trim() === storeName.toLowerCase().trim()
      );
      setPinLoading(false);
      if (matched.length === 0) {
        setError('Store name ya PIN ghalat hai. Dobara check karein.');
        return;
      }
      // Only one store should match — set it directly
      setMatchedStores(matched);
      setSelectedStoreId(matched[0].id);
      setUserEmail(matched[0].owner_email);
      setLoginStep(2);
    } catch (err: any) {
      setPinLoading(false);
      setError(err.message || 'Store verification failed');
    }
  };

  // Step 3: Login based on role
  const handleUserLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (selectedRole === 'owner') {
        // Owner login: email + password
        const account = matchedStores[0];
        if (!account) {
          setLoading(false);
          setError('Email ya password ghalat hai');
          return;
        }
        // Verify email matches
        if (account.owner_email.toLowerCase() !== userEmail.toLowerCase().trim()) {
          setLoading(false);
          setError('Email ya password ghalat hai');
          return;
        }
        // SECURITY FIX: Verify password — no more plaintext downgrade.
        // Hashed passwords (sha256:salt:hash) are verified via verifySecret.
        // Legacy plaintext passwords are verified then auto-upgraded to hash.
        // If verification fails, LOGIN FAILS.
        let passwordOk = false;
        if (account.is_dev_account && account.password === userPassword) {
          // Dev account only — hardcoded plaintext in localStorage (not in DB)
          passwordOk = true;
        } else if (account.password.includes(':')) {
          // Hashed password
          try {
            const { verifySecret } = await import('@/lib/pharma/security');
            passwordOk = await verifySecret(userPassword, account.password);
          } catch {
            passwordOk = false;
          }
          // SECURITY: If hash fails, login fails. No downgrade.
        } else {
          // Legacy plaintext — verify, then auto-upgrade to hash
          if (account.password === userPassword) {
            passwordOk = true;
            try {
              const { hashSecret } = await import('@/lib/pharma/security');
              const hashed = await hashSecret(userPassword);
              account.password = hashed;
              const allAccts = JSON.parse(localStorage.getItem('po_store_accounts') || '[]');
              const idx = allAccts.findIndex((a: any) => a.id === account.id);
              if (idx !== -1) {
                allAccts[idx] = account;
                localStorage.setItem('po_store_accounts', JSON.stringify(allAccts));
              }
            } catch {
              // Hash upgrade failed — non-fatal
            }
          }
        }
        if (!passwordOk) {
          setLoading(false);
          setError('Email ya password ghalat hai');
          return;
        }
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('po_active_account', account.id);
          // Migrate old account data to new schema (non-destructive)
          try { migrateAccountData(account.id); } catch (e) { console.warn('[migration] failed:', e); }
          const token = createSessionToken({ account_id: account.id, role: 'owner' });
          setSessionToken(token);
          // Log audit event for owner login
          logAuditEvent({
            actor_id: account.id,
            actor_name: account.owner_email,
            actor_role: 'owner',
            action: 'LOGIN_SUCCESS',
            entity_type: 'account',
            entity_id: account.id,
          });
        }
        setLoading(false);

        // ============================================================
        // DEVICE LIMIT CHECK — before allowing login to dashboard
        // ============================================================
        // Check if this device can be registered for this account.
        // If limit reached → show error on login screen, DON'T proceed.
        // Dev account bypasses this check (unlimited devices).
        if (!isDevAccount(account.id)) {
          const deviceResult = await registerDeviceDB();
          if (deviceResult.blocked) {
            setError(deviceResult.message || 'Device limit reached. Kisi purani device ko remove karein.');
            // Clear the active account since login is blocked
            if (typeof window !== 'undefined') {
              window.localStorage.removeItem('po_active_account');
            }
            return;
          }
        }

        onLoginSuccess('owner');
      } else {
        // Seller AND Manager login: code + PIN (same pattern)
        // Set active account first so getSellers() reads from the right store
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('po_active_account', selectedStoreId);
          // Migrate old account data to new schema (non-destructive)
          try { migrateAccountData(selectedStoreId); } catch (e) { console.warn('[migration] failed:', e); }
        }
        const res = await loginSeller(sellerCode, sellerPin);
        setLoading(false);
        if (res.success && res.seller) {
          // Determine role from seller's role field
          const sellerRole = res.seller.role === 'manager' || res.seller.role === 'admin' ? 'manager' : 'seller';
          onLoginSuccess(sellerRole as 'owner' | 'manager' | 'seller', res.seller.full_name);
        } else {
          setError(res.error || 'Code ya PIN ghalat hai');
        }
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Login failed');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (regForm.password.length < 4) {
      setError('Password kam se kam 4 characters ka ho');
      return;
    }
    if (regForm.store_pin.length < 4) {
      setError('Store PIN exactly 4 digits ka hona chahiye');
      return;
    }
    setLoading(true);
    try {
      // SECURITY FIX: Use async registration (hashes password + store_pin via SHA-256+salt)
      // Previously used sync registerStoreAccount which stored plaintext.
      const res = await registerStoreAccountAsync(regForm);
      setLoading(false);
      if (res.success && res.account) {
        // Auto-login: directly set active account (password was just set, no need to re-verify)
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('po_active_account', res.account.id);
          const token = createSessionToken({ account_id: res.account.id, role: 'owner' });
          setSessionToken(token);
        }
        // Device check for new registration (first device — should always pass)
        if (!isDevAccount(res.account.id)) {
          const deviceResult = await registerDeviceDB();
          if (deviceResult.blocked) {
            setError(deviceResult.message || 'Device limit reached.');
            if (typeof window !== 'undefined') {
              window.localStorage.removeItem('po_active_account');
            }
            return;
          }
        }
        onLoginSuccess('owner');
      } else {
        setError(res.error || 'Registration failed');
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Registration failed');
    }
  };

  const resetLogin = () => {
    setLoginStep(1);
    setStorePin('');
    setStoreName('');
    setMatchedStores([]);
    setSelectedStoreId('');
    setSelectedRole('owner');
    setUserEmail('');
    setUserPassword('');
    setSellerCode('');
    setSellerPin('');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#050a15] flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-72 h-72 bg-brand/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex bg-brand/10 p-4 rounded-2xl text-brand border border-brand/20 mb-3 animate-pulse-glow">
            <Bot className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-wide">
            Pharma<span className="text-brand">OS</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">AI-Powered Medical Store Management</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-1 p-1 bg-slate-950/60 rounded-xl border border-slate-800 mb-6">
          <button
            onClick={() => { onViewChange('login'); resetLogin(); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold cursor-pointer transition-all ${
              view === 'login' ? 'bg-brand text-[#050a15] shadow-[0_0_10px_rgba(2,195,154,0.2)]' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LogIn className="h-4 w-4" /> Store Login
          </button>
          <button
            onClick={() => { onViewChange('register'); setError(null); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold cursor-pointer transition-all ${
              view === 'register' ? 'bg-brand text-[#050a15] shadow-[0_0_10px_rgba(2,195,154,0.2)]' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserPlus className="h-4 w-4" /> Register
          </button>
        </div>

        {/* Pricing Link — Touchpoint #1: pre-signup visitor can view plans */}
        <div className="text-center mb-4">
          <button
            onClick={() => setShowPricingModal(true)}
            className="text-xs text-slate-400 hover:text-brand cursor-pointer inline-flex items-center gap-1 transition-colors"
          >
            <CreditCard className="h-3 w-3" />
            Pricing Plans Dekhein
          </button>
        </div>

        {/* Pricing Modal */}
        {showPricingModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md overflow-y-auto" onClick={() => setShowPricingModal(false)}>
            <div className="min-h-screen flex items-start justify-center p-4" >
              <div className="w-full max-w-5xl bg-slate-900 rounded-xl p-6 relative" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setShowPricingModal(false)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 cursor-pointer z-10"
                >
                  <X className="h-5 w-5" />
                </button>
                <PricingView
                  onContactSales={() => {
                    alert('📞 Contact Sales:\n\nEmail: jouna863@gmail.com\nPhone: +923494117212\n\nHamari team aapko custom Enterprise quote provide karegi.');
                  }}
                />
              </div>
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={view + loginStep}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {/* STEP 1: Store PIN */}
            {view === 'login' && loginStep === 1 && (
              <form onSubmit={handlePinSubmit} className="immersive-card rounded-xl p-6 space-y-4">
                <div className="text-center mb-2">
                  <div className="inline-flex bg-brand/10 p-3 rounded-full text-brand border border-brand/20 mb-2">
                    <Store className="h-6 w-6" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-100">Store Login</h2>
                  <p className="text-xs text-slate-400">Apne store ka naam aur PIN enter karein</p>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Store Name</label>
                  <div className="relative">
                    <Store className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input name="store-name" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                      type="text"
                      required
                      placeholder="e.g. MediCare Pharmacy"
                      className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
                      value={storeName || ''}
                      onChange={e => setStoreName(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Store PIN (4 digits)</label>
                  <input name="store-pin" autoComplete="new-password"
                    type="password"
                    required
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="••••"
                    className="w-full bg-slate-950 border border-slate-700 text-slate-100 text-center text-2xl tracking-[1em] px-3 py-3 rounded-lg focus:outline-none focus:border-brand font-mono"
                    value={storePin || ''}
                    onChange={e => setStorePin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  />
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 text-[11px] text-red-400">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={pinLoading || storePin.length < 4 || !storeName.trim()}
                  className="w-full glow-btn py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {pinLoading ? 'Checking...' : <><ArrowRight className="h-4 w-4" /> Continue</>}
                </button>

                <div className="text-center text-[10px] text-slate-500">
                  Store nahi hai? <button type="button" onClick={() => onViewChange('register')} className="text-brand hover:underline cursor-pointer">Register karein</button>
                </div>
              </form>
            )}

            {/* STEP 2: Role Selection */}
            {view === 'login' && loginStep === 2 && (
              <div className="immersive-card rounded-xl p-6 space-y-4">
                <div className="text-center mb-2">
                  <div className="inline-flex bg-brand/10 p-3 rounded-full text-brand border border-brand/20 mb-2">
                    <Store className="h-6 w-6" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-100">Store Login — Step 2</h2>
                  <p className="text-xs text-slate-400">Select your role to continue</p>
                </div>

                {matchedStores.length === 1 && (
                  <div className="bg-brand/5 border border-brand/15 rounded-lg p-2.5 text-center">
                    <p className="text-xs text-brand font-bold flex items-center justify-center gap-1.5">
                      <Store className="h-3 w-3" /> {matchedStores[0].store_name}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => { setSelectedRole('owner'); setLoginStep(3); }}
                    className="bg-slate-950 border border-slate-700 hover:border-amber-500/40 hover:bg-slate-900/50 rounded-lg p-3 text-center cursor-pointer transition-all"
                  >
                    <div className="inline-flex bg-amber-500/10 p-2 rounded-full text-amber-400 border border-amber-500/20 mb-1.5">
                      <Shield className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-bold text-slate-100">Owner</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">Full access</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelectedRole('manager'); setLoginStep(3); }}
                    className="bg-slate-950 border border-slate-700 hover:border-sky-500/40 hover:bg-slate-900/50 rounded-lg p-3 text-center cursor-pointer transition-all"
                  >
                    <div className="inline-flex bg-sky-500/10 p-2 rounded-full text-sky-400 border border-sky-500/20 mb-1.5">
                      <Users className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-bold text-slate-100">Manager</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">Store mgmt</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelectedRole('seller'); setLoginStep(3); }}
                    className="bg-slate-950 border border-slate-700 hover:border-brand/40 hover:bg-slate-900/50 rounded-lg p-3 text-center cursor-pointer transition-all"
                  >
                    <div className="inline-flex bg-brand/10 p-2 rounded-full text-brand border border-brand/20 mb-1.5">
                      <User className="h-4 w-4" />
                    </div>
                    <p className="text-xs font-bold text-slate-100">Seller</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">Billing only</p>
                  </button>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 text-[11px] text-red-400">
                    {error}
                  </div>
                )}

                <button
                  type="button"
                  onClick={resetLogin}
                  className="w-full text-[11px] text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="h-3 w-3" /> Back to Store PIN
                </button>
              </div>
            )}

            {/* STEP 3: Credentials */}
            {view === 'login' && loginStep === 3 && (
              <form onSubmit={handleUserLogin} className="immersive-card rounded-xl p-6 space-y-4">
                <div className="text-center mb-2">
                  <div className="inline-flex bg-brand/10 p-3 rounded-full text-brand border border-brand/20 mb-2">
                    {selectedRole === 'owner' ? <Shield className="h-6 w-6" /> : <User className="h-6 w-6" />}
                  </div>
                  <h2 className="text-lg font-bold text-slate-100">Store Login — Step 3</h2>
                  <p className="text-xs text-slate-400">
                    {selectedRole === 'owner' ? 'Owner login — email & password' : selectedRole === 'manager' ? 'Manager login — code & PIN' : 'Seller login — code & PIN'}
                  </p>
                </div>

                {matchedStores.length === 1 && (
                  <div className="bg-brand/5 border border-brand/15 rounded-lg p-2.5 text-center">
                    <p className="text-xs text-brand font-bold flex items-center justify-center gap-1.5">
                      <Store className="h-3 w-3" /> {matchedStores[0].store_name}
                    </p>
                  </div>
                )}

                {/* Owner: email + password (ONLY owner) */}
                {selectedRole === 'owner' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">{selectedRole === 'owner' ? 'Owner' : 'Manager'} Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input name="owner-email" autoComplete="email" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                          type="email"
                          required
                          placeholder="owner@store.com"
                          className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
                          value={userEmail || ''}
                          onChange={e => setUserEmail(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">{selectedRole === 'owner' ? 'Owner' : 'Manager'} Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input name="owner-password" autoComplete="new-password" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                          type="password"
                          required
                          placeholder="••••••••"
                          className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand font-mono"
                          value={userPassword || ''}
                          onChange={e => setUserPassword(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Seller AND Manager: code + PIN (same pattern) */}
                {(selectedRole === 'seller' || selectedRole === 'manager') && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">{selectedRole === 'manager' ? 'Manager' : 'Seller'} Code</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input name="staff-code" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                          type="text"
                          required
                          placeholder={selectedRole === 'manager' ? 'e.g. MGR-101' : 'e.g. SEL-201'}
                          className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
                          value={sellerCode || ''}
                          onChange={e => setSellerCode(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">{selectedRole === 'manager' ? 'Manager' : 'Seller'} PIN (4 digits)</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input name="staff-pin" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                          type="password"
                          required
                          inputMode="numeric"
                          maxLength={4}
                          placeholder="••••"
                          className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand font-mono tracking-[0.5em]"
                          value={sellerPin || ''}
                          onChange={e => setSellerPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        />
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500 text-center">
                      Sellers and Managers are added by the owner from the dashboard
                    </p>
                  </div>
                )}

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 text-[11px] text-red-400">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full glow-btn py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Logging in...' : <><LogIn className="h-4 w-4" /> Login as {selectedRole === 'owner' ? 'Owner' : selectedRole === 'manager' ? 'Manager' : 'Seller'}</>}
                </button>

                <button
                  type="button"
                  onClick={() => setLoginStep(2)}
                  className="w-full text-[11px] text-slate-400 hover:text-slate-200 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="h-3 w-3" /> Back to Role Selection
                </button>
              </form>
            )}

            {/* REGISTRATION */}
            {view === 'register' && (
              <form onSubmit={handleRegister} className="immersive-card rounded-xl p-6 space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-lg font-bold text-slate-100">Register Your Store</h2>
                  <p className="text-xs text-slate-400">Naya medical store account banayein</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Pharmacy Name *</label>
                    <div className="relative">
                      <Store className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input name="reg-store-name" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                        type="text"
                        required
                        placeholder="e.g. MediCare Pharmacy"
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
                        value={regForm.store_name || ''}
                        onChange={e => setRegForm({...regForm, store_name: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Store PIN (4 digits) *</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input name="reg-store-pin" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                        type="password"
                        required
                        inputMode="numeric"
                        maxLength={4}
                        placeholder="••••"
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-lg tracking-[0.5em] focus:outline-none focus:border-brand font-mono"
                        value={regForm.store_pin || ''}
                        onChange={e => setRegForm({...regForm, store_pin: e.target.value.replace(/\D/g, '').slice(0, 4)})}
                      />
                    </div>
                    <p className="text-[9px] text-slate-500 mt-1">Yeh PIN har login par store identify karega</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Contact Number *</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input name="reg-phone" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                          type="tel"
                          required
                          placeholder="0300-1234567"
                          className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                          value={regForm.owner_phone || ''}
                          onChange={e => setRegForm({...regForm, owner_phone: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">City</label>
                      <input name="reg-city" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                        type="text"
                        placeholder="Lahore"
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                        value={regForm.city || ''}
                        onChange={e => setRegForm({...regForm, city: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Shop Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                      <input name="reg-address" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                        type="text"
                        placeholder="Shop address"
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                        value={regForm.address || ''}
                        onChange={e => setRegForm({...regForm, address: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-3">
                    <p className="text-[10px] text-brand font-bold mb-2 font-mono uppercase">Owner Account</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Owner Name *</label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                          <input name="reg-owner-name" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                            type="text"
                            required
                            placeholder="Full name"
                            className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                            value={regForm.owner_name || ''}
                            onChange={e => setRegForm({...regForm, owner_name: e.target.value})}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Email *</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                          <input autoComplete="email" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                            type="email"
                            required
                            placeholder="owner@store.com"
                            className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                            value={regForm.owner_email || ''}
                            onChange={e => setRegForm({...regForm, owner_email: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Owner Password *</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input autoComplete="new-password" autoCorrect="off" autoCapitalize="off" spellCheck={false}
                        type="password"
                        required
                        placeholder="Min 4 characters"
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand font-mono"
                        value={regForm.password || ''}
                        onChange={e => setRegForm({...regForm, password: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 text-[11px] text-red-400">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full glow-btn py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Creating account...' : <><UserPlus className="h-4 w-4" /> Create Store Account</>}
                </button>

                <div className="bg-brand/5 border border-brand/15 rounded-lg p-3 space-y-1.5">
                  <p className="text-[10px] text-brand font-bold flex items-center gap-1.5"><CheckCircle className="h-3 w-3" /> Account banane ke baad:</p>
                  <p className="text-[10px] text-slate-400">• 23,500+ pre-loaded medicines milenge</p>
                  <p className="text-[10px] text-slate-400">• Sellers khud banayenge (individual PINs)</p>
                  <p className="text-[10px] text-slate-400">• Data isolated — kisi aur store ko nahi dikhega</p>
                </div>
              </form>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="text-center mt-6">
          <p className="text-[10px] text-slate-600 font-mono">PharmaOS v3.0 • Multi-Store AI System</p>
        </div>
      </div>
    </div>
  );
}
