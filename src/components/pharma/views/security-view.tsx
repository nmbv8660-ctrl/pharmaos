'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, ShieldCheck, FileText, KeyRound, Fingerprint,
  Lock, Unlock, Activity, User, Clock, AlertTriangle,
  CheckCircle, Calendar, RefreshCw, Search, Filter,
  ScrollText, Hash, BadgeCheck, Building2, Cpu, History,
  CreditCard, Copy, Smartphone, Trash2, Monitor
} from 'lucide-react';
import {
  readAuditLog, getAuditSummary, getLicense, isAMCActive,
  getAMCDaysRemaining, getDeviceFingerprint, type AuditEntry
} from '@/lib/pharma/security';
import {
  getAccountPlan, getRegisteredDevicesDB, removeDeviceDB, checkDeviceLimit,
  getPlan, getLicenseDaysRemaining, type DeviceInfo
} from '@/lib/pharma/pricing';
import { getBranches } from '@/lib/pharma/store';

type SecurityTab = 'audit-log' | 'license-security';

// Critical actions get warm colors, normal actions get cool colors
const CRITICAL_ACTIONS = [
  'PRICE_EDIT', 'STOCK_ADJUST', 'RETURN_APPROVE', 'SELLER_ADD',
  'SELLER_REMOVE', 'DISCOUNT_OVERRIDE', 'PIN_RESET', 'LOGIN_FAILED',
  'BULK_IMPORT', 'DELETE',
];

function getActionColor(action: string): string {
  const a = action.toUpperCase();
  if (CRITICAL_ACTIONS.some(c => a.includes(c))) {
    return 'bg-red-500/15 text-red-300 border-red-500/30';
  }
  if (a.includes('LOGIN') || a.includes('LOGOUT') || a.includes('SESSION')) {
    return 'bg-blue-500/15 text-blue-300 border-blue-500/30';
  }
  if (a.includes('CREATE') || a.includes('ADD') || a.includes('SALE')) {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  }
  if (a.includes('AI_') || a.includes('IMPORT')) {
    return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
  }
  return 'bg-slate-700/30 text-slate-300 border-slate-600/40';
}

function formatTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: true,
    });
  } catch {
    return iso;
  }
}

function safeStringify(v: any): string {
  if (v == null) return '—';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}

export function SecurityView({ onNavigate }: { onNavigate?: (route: 'pricing') => void }) {
  const [activeTab, setActiveTab] = useState<SecurityTab>('audit-log');
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [license, setLicense] = useState<any>(null);
  const [amcActive, setAmcActive] = useState(false);
  const [amcDays, setAmcDays] = useState(0);
  const [fingerprint, setFingerprint] = useState('');
  const [dbDevices, setDbDevices] = useState<DeviceInfo[]>([]);
  const [devicesLoading, setDevicesLoading] = useState(false);

  // Fetch devices from DB
  const fetchDevices = async () => {
    setDevicesLoading(true);
    try {
      const devices = await getRegisteredDevicesDB();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDbDevices(devices);
    } finally {
      setDevicesLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  // Filters
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [branchFilter, setBranchFilter] = useState<string>('all');
  const branchList = typeof window !== 'undefined' ? getBranches() : [];

  const refresh = () => {
    setAuditLog(readAuditLog());
    setSummary(getAuditSummary(30));
    const lic = getLicense();
    setLicense(lic);
    setAmcActive(isAMCActive());
    setAmcDays(getAMCDaysRemaining());
    setFingerprint(getDeviceFingerprint());
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, []);

  // Unique action types for filter dropdown
  const actionTypes = useMemo(() => {
    const set = new Set<string>();
    auditLog.forEach(e => set.add(e.action));
    return Array.from(set).sort();
  }, [auditLog]);

  // Apply filters
  const filteredLog = useMemo(() => {
    return auditLog.filter(e => {
      // Action filter
      if (actionFilter !== 'all' && e.action !== actionFilter) return false;
      // Branch filter (MULTI-BRANCH)
      if (branchFilter !== 'all') {
        if (branchFilter === 'none' && e.branch_id) return false;
        if (branchFilter !== 'none' && e.branch_id !== branchFilter) return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${e.actor_name} ${e.actor_id} ${e.action} ${e.entity_type} ${e.entity_id} ${e.entity_name || ''} ${e.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      // Date range
      const ts = new Date(e.timestamp).getTime();
      if (fromDate) {
        const from = new Date(fromDate).getTime();
        if (ts < from) return false;
      }
      if (toDate) {
        const to = new Date(toDate).getTime() + 24 * 60 * 60 * 1000; // include end day
        if (ts > to) return false;
      }
      return true;
    });
  }, [auditLog, actionFilter, searchQuery, fromDate, toDate, branchFilter]);

  const securityPosture = [
    { label: 'PIN Hashing', icon: Hash, desc: 'SHA-256 + salt (Web Crypto)', active: true },
    { label: 'Session Tokens', icon: KeyRound, desc: '8h expiry, base64 signed', active: true },
    { label: 'RBAC', icon: User, desc: 'Role-based route + permission gating', active: true },
    { label: 'Hardware Fingerprint', icon: Fingerprint, desc: 'Device-bound license', active: true },
    { label: 'Audit Trail', icon: ScrollText, desc: 'Immutable, per-account log', active: true },
    { label: 'Granular Permissions', icon: BadgeCheck, desc: 'Per-role max discount, view cost, etc.', active: true },
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-brand/10 via-slate-950/70 to-slate-950/40 border border-brand/25 rounded-xl p-5 flex items-center gap-4">
        <div className="bg-brand/10 p-3 rounded-xl text-brand border border-brand/20 animate-pulse-glow">
          <Shield className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            Security & Compliance Center
          </h2>
          <p className="text-xs text-slate-400">Audit trail, license status & security posture</p>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('audit-log')}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'audit-log'
              ? 'glow-btn'
              : 'bg-slate-950/40 border border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <ScrollText className="h-4 w-4" /> Audit Log
        </button>
        <button
          onClick={() => setActiveTab('license-security')}
          className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
            activeTab === 'license-security'
              ? 'glow-btn'
              : 'bg-slate-950/40 border border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <ShieldCheck className="h-4 w-4" /> License & Security
        </button>
        <button
          onClick={refresh}
          className="ml-auto p-2 bg-slate-950/40 border border-slate-800 hover:border-brand/30 rounded-lg text-slate-400 hover:text-brand cursor-pointer transition-colors"
          title="Refresh"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'audit-log' ? (
          <motion.div
            key="audit-log"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {/* Summary stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="immersive-card p-4 rounded-xl">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-slate-400 uppercase font-mono">Total Events (30d)</span>
                  <Activity className="h-3.5 w-3.5 text-brand" />
                </div>
                <span className="text-lg font-bold text-slate-100 font-mono">{summary?.total_events ?? 0}</span>
              </div>
              <div className="immersive-card p-4 rounded-xl">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-slate-400 uppercase font-mono">Action Types</span>
                  <Filter className="h-3.5 w-3.5 text-brand" />
                </div>
                <span className="text-lg font-bold text-slate-100 font-mono">
                  {summary?.by_action ? Object.keys(summary.by_action).length : 0}
                </span>
              </div>
              <div className="immersive-card p-4 rounded-xl">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-slate-400 uppercase font-mono">Active Actors</span>
                  <User className="h-3.5 w-3.5 text-brand" />
                </div>
                <span className="text-lg font-bold text-slate-100 font-mono">
                  {summary?.by_actor ? Object.keys(summary.by_actor).length : 0}
                </span>
              </div>
              <div className="immersive-card p-4 rounded-xl">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] text-slate-400 uppercase font-mono">Critical Events</span>
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                </div>
                <span className="text-lg font-bold text-amber-400 font-mono">
                  {summary?.recent_critical?.length ?? 0}
                </span>
              </div>
            </div>

            {/* Top actions breakdown */}
            {summary?.by_action && Object.keys(summary.by_action).length > 0 && (
              <div className="immersive-card rounded-xl p-4">
                <p className="text-xs text-slate-400 uppercase font-mono mb-3 flex items-center gap-2">
                  <History className="h-3.5 w-3.5 text-brand" /> Top Actions (30d)
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(summary.by_action)
                    .sort((a: any, b: any) => b[1] - a[1])
                    .slice(0, 10)
                    .map(([action, count]: any) => (
                      <span
                        key={action}
                        className={`text-[10px] px-2 py-1 rounded border font-mono ${getActionColor(action)}`}
                      >
                        {action}: {count}
                      </span>
                    ))}
                </div>
              </div>
            )}

            {/* Filters */}
            <div className="immersive-card rounded-xl p-4 space-y-3">
              <p className="text-xs text-slate-400 uppercase font-mono flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-brand" /> Filter Audit Log
              </p>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-mono block mb-1">Search</label>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="text"
                      value={searchQuery || ''}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Actor, entity, notes..."
                      className="w-full bg-slate-950 border border-slate-800 text-slate-100 pl-8 pr-2 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-mono block mb-1">Action Type</label>
                  <select
                    value={actionFilter || 'all'}
                    onChange={e => setActionFilter(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-100 px-2 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                  >
                    <option value="all">All Actions</option>
                    {actionTypes.map(a => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
                {branchList.length > 1 && (
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-mono block mb-1">Branch</label>
                    <select
                      value={branchFilter}
                      onChange={e => setBranchFilter(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 text-slate-100 px-2 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                    >
                      <option value="all">All Branches</option>
                      <option value="none">No Branch (account-wide)</option>
                      {branchList.map(br => (
                        <option key={br.id} value={br.id}>{br.name}</option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-mono block mb-1">From Date</label>
                  <input
                    type="date"
                    value={fromDate || ''}
                    onChange={e => setFromDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-100 px-2 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-mono block mb-1">To Date</label>
                  <input
                    type="date"
                    value={toDate || ''}
                    onChange={e => setToDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-100 px-2 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[10px] text-slate-500">
                  Showing <span className="text-brand font-bold">{filteredLog.length}</span> of {auditLog.length} entries
                </p>
                {(searchQuery || actionFilter !== 'all' || fromDate || toDate || branchFilter !== 'all') && (
                  <button
                    onClick={() => { setSearchQuery(''); setActionFilter('all'); setFromDate(''); setToDate(''); setBranchFilter('all'); }}
                    className="text-[10px] text-slate-400 hover:text-red-400 cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>

            {/* Audit log table */}
            <div className="immersive-card rounded-xl overflow-hidden">
              <div className="max-h-96 overflow-y-auto">
                {filteredLog.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 text-xs">
                    <ScrollText className="h-10 w-10 mx-auto mb-3 opacity-50" />
                    No audit entries match your filters
                  </div>
                ) : (
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 z-10 bg-slate-950/95 backdrop-blur border-b border-slate-800">
                      <tr className="text-slate-400 font-mono uppercase text-[10px]">
                        <th className="text-left p-3">Timestamp</th>
                        <th className="text-left p-3">Actor</th>
                        <th className="text-left p-3">Action</th>
                        <th className="text-left p-3">Entity</th>
                        <th className="text-left p-3 hidden lg:table-cell">Change</th>
                        <th className="text-left p-3 hidden xl:table-cell">Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLog.map((entry) => (
                        <tr key={entry.id} className="border-b border-slate-900/60 hover:bg-slate-900/30">
                          <td className="p-3 text-slate-400 font-mono whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-3 w-3 text-slate-600" />
                              {formatTimestamp(entry.timestamp)}
                            </div>
                          </td>
                          <td className="p-3 text-slate-200">
                            <div className="font-semibold">{entry.actor_name || '—'}</div>
                            <div className="text-[9px] text-slate-500 font-mono uppercase">{entry.actor_role}</div>
                          </td>
                          <td className="p-3">
                            <span className={`text-[10px] px-2 py-0.5 rounded border font-mono ${getActionColor(entry.action)}`}>
                              {entry.action}
                            </span>
                          </td>
                          <td className="p-3 text-slate-300">
                            <div className="font-semibold">{entry.entity_name || entry.entity_id}</div>
                            <div className="text-[9px] text-slate-500 font-mono uppercase">{entry.entity_type}</div>
                          </td>
                          <td className="p-3 hidden lg:table-cell text-[10px] text-slate-400">
                            {entry.old_value != null || entry.new_value != null ? (
                              <div className="font-mono">
                                <span className="text-red-400/80">{safeStringify(entry.old_value)}</span>
                                <span className="text-slate-500 mx-1">→</span>
                                <span className="text-emerald-400/80">{safeStringify(entry.new_value)}</span>
                              </div>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                          <td className="p-3 hidden xl:table-cell text-[10px] text-slate-400 max-w-xs">
                            {entry.notes ? (
                              <span className="line-clamp-2">{entry.notes}</span>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="license-security"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {/* License Info */}
            <div className="immersive-card rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2">
                  <FileText className="h-4 w-4 text-brand" /> License Information
                </h3>
                <span className={`text-[10px] px-2 py-1 rounded border font-mono flex items-center gap-1.5 ${
                  amcActive
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-red-500/15 text-red-300 border-red-500/30'
                }`}>
                  {amcActive ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                  {amcActive ? 'AMC ACTIVE' : 'AMC EXPIRED'}
                </span>
              </div>

              {!license ? (
                <div className="text-center py-8 text-slate-500 text-xs">
                  <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-amber-400" />
                  No license found. Create a trial license to get started.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">License Key</span>
                      <span className="text-xs text-slate-200 font-mono break-all">{license.license_key}</span>
                    </div>
                    <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">Store Name</span>
                      <span className="text-xs text-slate-200 flex items-center gap-1.5">
                        <Building2 className="h-3 w-3 text-brand" />
                        {license.store_name}
                      </span>
                    </div>
                    <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">Store Phone</span>
                      <span className="text-xs text-slate-200 font-mono">{license.store_phone || '—'}</span>
                    </div>
                    <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">License Type</span>
                      <span className={`text-xs font-bold flex items-center gap-1.5 ${
                        license.is_trial ? 'text-amber-400' : 'text-emerald-400'
                      }`}>
                        {license.is_trial ? <AlertTriangle className="h-3 w-3" /> : <CheckCircle className="h-3 w-3" />}
                        {license.is_trial ? 'Trial License (14 days)' : 'Full License'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">Issued At</span>
                      <span className="text-xs text-slate-200 font-mono">
                        {formatTimestamp(license.issued_at)}
                      </span>
                    </div>
                    <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">AMC Expiry</span>
                      <span className="text-xs text-slate-200 flex items-center gap-1.5">
                        <Calendar className="h-3 w-3 text-brand" />
                        {formatTimestamp(license.amc_expires_at)}
                      </span>
                    </div>
                    <div className={`rounded-lg p-3 border ${
                      amcActive
                        ? 'bg-emerald-500/5 border-emerald-500/20'
                        : 'bg-red-500/5 border-red-500/20'
                    }`}>
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">Days Remaining</span>
                      <span className={`text-xl font-bold font-mono ${
                        amcActive
                          ? amcDays <= 7 ? 'text-amber-400' : 'text-emerald-400'
                          : 'text-red-400'
                      }`}>
                        {amcDays} day{amcDays === 1 ? '' : 's'}
                      </span>
                      {!amcActive && (
                        <p className="text-[10px] text-red-400 mt-1">Your AMC has expired. AI features are locked.</p>
                      )}
                      {amcActive && amcDays <= 7 && (
                        <p className="text-[10px] text-amber-400 mt-1">Renew soon to avoid disruption.</p>
                      )}
                    </div>
                    <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">Hardware Fingerprint</span>
                      <span className="text-xs text-slate-200 font-mono flex items-center gap-1.5">
                        <Fingerprint className="h-3 w-3 text-brand" />
                        {fingerprint || license.hardware_fingerprint}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => alert('Renew AMC: Please contact PharmaOS sales at sales@pharmaos.com or call +92-XXX-XXXXXXX to renew your Annual Maintenance Contract.')}
                  className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Renew AMC
                </button>
                {license?.is_trial && (
                  <button
                    onClick={() => alert('Upgrade to a full license: Contact PharmaOS sales to convert your trial into a permanent license.')}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" /> Upgrade License
                  </button>
                )}
                {/* View Pricing — Touchpoint #3: owner can upgrade/downgrade plan */}
                <button
                  onClick={() => onNavigate?.('pricing')}
                  className="bg-brand/20 hover:bg-brand/30 text-brand border border-brand/40 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <CreditCard className="h-3.5 w-3.5" /> View Pricing / Upgrade Plan
                </button>
              </div>
            </div>

            {/* ============================================================ */}
            {/* LICENSE KEY + DEVICE MANAGEMENT                               */}
            {/* ============================================================ */}
            <div className="immersive-card rounded-xl p-5">
              <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2 mb-4">
                <KeyRound className="h-4 w-4 text-brand" /> License Key & Device Management
              </h3>

              {/* License Key Display */}
              {(() => {
                const plan = getAccountPlan();
                const licenseKey = plan ? (localStorage.getItem(`po_${localStorage.getItem('po_active_account')}_license_key`) || '') : '';
                const daysLeft = getLicenseDaysRemaining();
                const deviceCheck = checkDeviceLimit();
                const planDef = plan ? getPlan(plan.tier) : null;
                const devices = dbDevices;
                const deviceCount = dbDevices.length;

                return (
                  <div className="space-y-4">
                    {/* License Key */}
                    <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] text-slate-400 uppercase font-mono">License Key</span>
                        {plan?.status === 'active' ? (
                          <span className="text-[10px] text-emerald-400 font-bold">● ACTIVE</span>
                        ) : plan?.status === 'trial' ? (
                          <span className="text-[10px] text-amber-400 font-bold">● TRIAL</span>
                        ) : (
                          <span className="text-[10px] text-red-400 font-bold">● EXPIRED</span>
                        )}
                      </div>
                      {licenseKey ? (
                        <div className="flex items-center gap-2">
                          <code className="text-sm text-brand font-mono font-bold flex-1 bg-slate-950/60 px-3 py-2 rounded border border-slate-800">
                            {licenseKey}
                          </code>
                          <button
                            onClick={() => {
                              navigator.clipboard?.writeText(licenseKey);
                              alert('✅ License key copied to clipboard!');
                            }}
                            className="bg-brand/20 hover:bg-brand/30 text-brand border border-brand/40 px-3 py-2 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1"
                          >
                            <Copy className="h-3.5 w-3.5" /> Copy
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 italic">
                          {plan?.status === 'trial' ? 'Trial mode — no license key yet. Purchase a plan to get your key.' : 'No license key found. Complete a payment to activate.'}
                        </p>
                      )}
                      {/* License details */}
                      {plan?.status === 'active' && (
                        <div className="mt-3 grid grid-cols-3 gap-2 text-[10px]">
                          <div>
                            <span className="text-slate-400">Plan:</span>
                            <span className="text-slate-200 font-bold uppercase ml-1">{plan.tier}</span>
                          </div>
                          <div>
                            <span className="text-slate-400">Days Left:</span>
                            <span className={`font-bold ml-1 ${daysLeft <= 2 ? 'text-amber-400' : 'text-emerald-400'}`}>{daysLeft}</span>
                          </div>
                          <div>
                            <span className="text-slate-400">Devices:</span>
                            <span className="text-slate-200 font-bold ml-1">{deviceCount}/{deviceCheck.limit}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Device Management */}
                    <div className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] text-slate-400 uppercase font-mono">Registered Devices ({deviceCount}/{deviceCheck.limit})</span>
                        <Smartphone className="h-4 w-4 text-slate-500" />
                      </div>
                      {devices.length === 0 ? (
                        <p className="text-xs text-slate-500 italic">No devices registered yet.</p>
                      ) : (
                        <div className="space-y-2">
                          {devices.map((dev, i) => (
                            <div key={dev.fingerprint} className="flex items-center justify-between bg-slate-950/60 rounded-lg p-2 border border-slate-800/50">
                              <div className="flex items-center gap-2">
                                <Monitor className="h-3.5 w-3.5 text-slate-400" />
                                <div>
                                  <p className="text-xs text-slate-200 font-medium">{dev.label || `Device ${i + 1}`}</p>
                                  <p className="text-[10px] text-slate-500">Last active: {new Date(dev.lastLogin).toLocaleDateString()}</p>
                                </div>
                              </div>
                              <button
                                onClick={async () => {
                                  if (confirm(`Remove "${dev.label || 'Device ' + (i + 1)}"? This will free up a device slot.`)) {
                                    await removeDeviceDB(dev.fingerprint);
                                    alert('✅ Device removed. Slot is now free for a new device.');
                                    fetchDevices(); // Refresh device list from DB
                                  }
                                }}
                                className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-1.5 rounded cursor-pointer"
                                title="Remove device"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      {/* PWA limitation note */}
                      <div className="mt-3 bg-amber-500/5 border border-amber-500/20 rounded-lg p-2">
                        <p className="text-[10px] text-amber-300/70">
                          ⚠️ Note: PharmaOS is a Progressive Web App (PWA), not a native app. A determined user could clear browser data to bypass device limits. This system prevents casual sharing but is not 100% foolproof.
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Security Posture */}
            <div className="immersive-card rounded-xl p-5">
              <h3 className="font-semibold text-slate-100 text-sm flex items-center gap-2 mb-4">
                <ShieldCheck className="h-4 w-4 text-brand" /> Security Posture
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {securityPosture.map(item => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="bg-slate-950/40 border border-emerald-500/15 rounded-lg p-4 relative overflow-hidden"
                    >
                      <div className="absolute top-2 right-2">
                        <CheckCircle className="h-4 w-4 text-emerald-400" />
                      </div>
                      <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-400 border border-emerald-500/20 w-fit mb-2">
                        <Icon className="h-4 w-4" />
                      </div>
                      <p className="text-xs font-bold text-slate-200">{item.label}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{item.desc}</p>
                      <span className="text-[9px] text-emerald-400 font-mono uppercase mt-2 block">● Active</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 flex items-center gap-3">
                <Cpu className="h-4 w-4 text-brand flex-shrink-0" />
                <div className="text-[10px] text-slate-400">
                  All security layers are enforced client-side using the Web Crypto API. License validation is bound to your device fingerprint.
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
