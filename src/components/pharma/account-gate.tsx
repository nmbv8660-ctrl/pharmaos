'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, Lock, Key, Mail, User, Building2, Phone, MapPin,
  LogIn, UserPlus, LogOut, ChevronRight, Shield, CheckCircle,
  Sparkles, Store, Users
} from 'lucide-react';
import {
  initDB, isLoggedIn, getCurrentAccount, loginStoreAccount,
  registerStoreAccount, registerStoreAccountAsync, logoutStoreAccount
} from '@/lib/pharma/store';
import type { StoreAccount } from '@/lib/pharma/types';
import { PharmaAppShell } from './pharma-app-shell';

export function AccountGate() {
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [view, setView] = useState<'login' | 'register'>('login');

  useEffect(() => {
    initDB();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoggedIn(isLoggedIn());
     
    setReady(true);
  }, []);

  const handleLogout = () => {
    logoutStoreAccount();
    setLoggedIn(false);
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

  if (loggedIn) {
    return <PharmaAppShell onLogout={handleLogout} />;
  }

  return (
    <AccountAuthScreen
      view={view}
      onViewChange={setView}
      onLoginSuccess={() => setLoggedIn(true)}
    />
  );
}

function AccountAuthScreen({
  view, onViewChange, onLoginSuccess
}: {
  view: 'login' | 'register';
  onViewChange: (v: 'login' | 'register') => void;
  onLoginSuccess: () => void;
}) {
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    store_name: '', owner_name: '', owner_phone: '', owner_email: '',
    password: '', address: '', city: '', license_number: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await loginStoreAccount(loginForm.email, loginForm.password);
      setLoading(false);
      if (res.success) {
        onLoginSuccess();
      } else {
        setError(res.error || 'Login failed');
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
    setLoading(true);
    try {
      const res = await registerStoreAccountAsync(regForm);
      setLoading(false);
      if (res.success) {
        const loginRes = await loginStoreAccount(regForm.owner_email, regForm.password);
        if (loginRes.success) {
          onLoginSuccess();
        } else {
          onViewChange('login');
          setLoginForm({ email: regForm.owner_email, password: '' });
        }
      } else {
        setError(res.error || 'Registration failed');
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#050a15] flex items-center justify-center p-4">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-72 h-72 bg-brand/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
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
            onClick={() => { onViewChange('login'); setError(null); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold cursor-pointer transition-all ${
              view === 'login' ? 'bg-brand text-[#050a15] shadow-[0_0_10px_rgba(2,195,154,0.2)]' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LogIn className="h-4 w-4" /> Login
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

        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {view === 'login' ? (
              <form onSubmit={handleLogin} className="immersive-card rounded-xl p-6 space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-lg font-bold text-slate-100">Store Login</h2>
                  <p className="text-xs text-slate-400">Apne medical store account mein login karein</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="email"
                        required
                        placeholder="store@example.com"
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
                        value={loginForm.email}
                        onChange={e => setLoginForm({...loginForm, email: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand font-mono"
                        value={loginForm.password}
                        onChange={e => setLoginForm({...loginForm, password: e.target.value})}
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
                  {loading ? 'Logging in...' : <><LogIn className="h-4 w-4" /> Login to Store</>}
                </button>

                <div className="text-center text-[10px] text-slate-500">
                  Account nahi hai? <button type="button" onClick={() => onViewChange('register')} className="text-brand hover:underline cursor-pointer">Register karein</button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="immersive-card rounded-xl p-6 space-y-4">
                <div className="text-center mb-2">
                  <h2 className="text-lg font-bold text-slate-100">Register Your Store</h2>
                  <p className="text-xs text-slate-400">Naya medical store account banayein — data isolated rahega</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Store Name *</label>
                    <div className="relative">
                      <Store className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. MediCare Pharmacy"
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
                        value={regForm.store_name}
                        onChange={e => setRegForm({...regForm, store_name: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Owner Name *</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input
                          type="text"
                          required
                          placeholder="Full name"
                          className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                          value={regForm.owner_name}
                          onChange={e => setRegForm({...regForm, owner_name: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Phone *</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input
                          type="tel"
                          required
                          placeholder="0300-1234567"
                          className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                          value={regForm.owner_phone}
                          onChange={e => setRegForm({...regForm, owner_phone: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Email *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="email"
                        required
                        placeholder="store@example.com"
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand"
                        value={regForm.owner_email}
                        onChange={e => setRegForm({...regForm, owner_email: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Password *</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="password"
                        required
                        placeholder="Min 4 characters"
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand font-mono"
                        value={regForm.password}
                        onChange={e => setRegForm({...regForm, password: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">City</label>
                      <input
                        type="text"
                        placeholder="Lahore"
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                        value={regForm.city}
                        onChange={e => setRegForm({...regForm, city: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">License #</label>
                      <input
                        type="text"
                        placeholder="PHM-..."
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                        value={regForm.license_number}
                        onChange={e => setRegForm({...regForm, license_number: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Shop address"
                        className="w-full bg-slate-950 border border-slate-700 text-slate-100 pl-10 pr-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                        value={regForm.address}
                        onChange={e => setRegForm({...regForm, address: e.target.value})}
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
                  <p className="text-[10px] text-slate-400">• 30+ pre-loaded medicines milenge (Name, Category, Manufacturer)</p>
                  <p className="text-[10px] text-slate-400">• Price, Stock, Expiry aap AI se add karenge (delivery scanner)</p>
                  <p className="text-[10px] text-slate-400">• Aapke sellers khud banayenge (1-4 sellers, individual codes)</p>
                  <p className="text-[10px] text-slate-400">• Data isolated — kisi aur store ko nahi dikhega</p>
                </div>
              </form>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="text-center mt-6">
          <p className="text-[10px] text-slate-600 font-mono">PharmaOS v2.0 • Multi-Store AI System</p>
        </div>
      </div>
    </div>
  );
}
