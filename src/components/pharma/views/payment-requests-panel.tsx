'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CreditCard, Check, X, Clock, Eye, Loader2, AlertTriangle,
  CheckCircle2, XCircle, ImageIcon, ExternalLink, Building2
} from 'lucide-react';

interface PaymentRequest {
  id: string;
  account_id: string;
  store_name?: string; // Only populated for Platform Admin view
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  plan_tier: string;
  billing_cycle: string;
  amount: number;
  easypaisa_account: string;
  transaction_id: string;
  screenshot_data: string | null;
  status: string;
  reject_reason: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  license_extended_days: number | null;
  created_at: string;
}

export function PaymentRequestsPanel({ accountId, isPlatformAdmin }: { accountId: string; isPlatformAdmin?: boolean }) {
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [selectedRequest, setSelectedRequest] = useState<PaymentRequest | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState<PaymentRequest | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const status = filter === 'all' ? '' : `&status=${filter}`;
      const res = await fetch(`/api/payments/requests?account_id=${accountId}${status}`);
      const json = await res.json();
      if (json.success) {
        setRequests(json.requests);
      }
    } catch (err) {
      console.error('Failed to fetch payment requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [accountId, filter]);

  const handleApprove = async (requestId: string) => {
    setActionLoading(requestId);
    try {
      const res = await fetch('/api/payments/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // SECURITY: Pass reviewer_account_id — API verifies this is the Platform Admin
        body: JSON.stringify({ request_id: requestId, reviewer_account_id: accountId }),
      });
      const json = await res.json();
      if (json.success) {
        // Store license key for the approved store (so it syncs to their localStorage)
        const approvedRequest = requests.find(r => r.id === requestId);
        if (approvedRequest && json.license_key) {
          try {
            // Store in a DB-like key that the store owner will pick up on next sync
            await fetch('/api/payments/sync-license-key', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                account_id: approvedRequest.account_id,
                license_key: json.license_key,
                reviewer_account_id: accountId, // Platform Admin ID for security check
              }),
            });
          } catch { /* non-fatal */ }
        }
        alert(`✅ Approved! License extended by ${json.extension_days} days.\nLicense Key: ${json.license_key || 'N/A'}\nAI usage cap reset.`);
        fetchRequests();
      } else {
        alert(`❌ Failed: ${json.error}`);
      }
    } catch (err: any) {
      alert(`❌ Network error: ${err.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    if (!showRejectModal) return;
    if (!rejectReason.trim()) {
      alert('Reject reason is required');
      return;
    }
    setActionLoading(showRejectModal.id);
    try {
      const res = await fetch('/api/payments/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          request_id: showRejectModal.id,
          reject_reason: rejectReason,
          // SECURITY: Pass reviewer_account_id — API verifies this is the Platform Admin
          reviewer_account_id: accountId,
        }),
      });
      const json = await res.json();
      if (json.success) {
        alert('✅ Rejected. Customer will be notified with the reason.');
        setShowRejectModal(null);
        setRejectReason('');
        fetchRequests();
      } else {
        alert(`❌ Failed: ${json.error}`);
      }
    } catch (err: any) {
      alert(`❌ Network error: ${err.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const stats = {
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
    total: requests.length,
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-brand" />
          Payment Requests
        </h2>
        <button
          onClick={fetchRequests}
          className="text-xs text-slate-400 hover:text-brand cursor-pointer"
        >
          ↻ Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        <StatCard label="Pending" value={stats.pending} color="amber" active={filter === 'pending'} onClick={() => setFilter('pending')} />
        <StatCard label="Approved" value={stats.approved} color="green" active={filter === 'approved'} onClick={() => setFilter('approved')} />
        <StatCard label="Rejected" value={stats.rejected} color="red" active={filter === 'rejected'} onClick={() => setFilter('rejected')} />
        <StatCard label="All" value={stats.total} color="slate" active={filter === 'all'} onClick={() => setFilter('all')} />
      </div>

      {/* ============================================================ */}
      {/* STORES STATUS — Platform Admin only                          */}
      {/* Shows all stores with license countdown + lock status         */}
      {/* ============================================================ */}
      {isPlatformAdmin && <StoresStatusSection accountId={accountId} />}

      {/* Table */}
      <div className="immersive-card rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading payment requests...
          </div>
        ) : requests.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            <CreditCard className="h-8 w-8 mx-auto mb-2 opacity-40" />
            No {filter !== 'all' ? filter : ''} payment requests
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-950/60 border-b border-slate-800">
                <tr>
                  {isPlatformAdmin && (
                    <th className="text-left p-3 text-slate-400 font-medium">Store</th>
                  )}
                  <th className="text-left p-3 text-slate-400 font-medium">Customer</th>
                  <th className="text-left p-3 text-slate-400 font-medium">Plan</th>
                  <th className="text-left p-3 text-slate-400 font-medium">Amount</th>
                  <th className="text-left p-3 text-slate-400 font-medium">Transaction ID</th>
                  <th className="text-left p-3 text-slate-400 font-medium">Screenshot</th>
                  <th className="text-left p-3 text-slate-400 font-medium">Date</th>
                  <th className="text-left p-3 text-slate-400 font-medium">Status</th>
                  <th className="text-center p-3 text-slate-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {requests.map(req => (
                  <tr key={req.id} className="hover:bg-slate-900/30">
                    {isPlatformAdmin && (
                      <td className="p-3">
                        <div className="font-medium text-slate-200">{req.store_name || 'Unknown'}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{req.account_id?.slice(0, 12)}</div>
                      </td>
                    )}
                    <td className="p-3">
                      <div className="font-medium text-slate-200">{req.customer_name}</div>
                      {req.customer_email && <div className="text-[10px] text-slate-500">{req.customer_email}</div>}
                      {req.customer_phone && <div className="text-[10px] text-slate-500">{req.customer_phone}</div>}
                    </td>
                    <td className="p-3">
                      <span className="text-brand font-medium uppercase">{req.plan_tier}</span>
                      <div className="text-[10px] text-slate-500">{req.billing_cycle}</div>
                    </td>
                    <td className="p-3 font-mono font-bold text-slate-200">Rs. {req.amount.toLocaleString()}</td>
                    <td className="p-3 font-mono text-slate-300">{req.transaction_id}</td>
                    <td className="p-3">
                      {req.screenshot_data ? (
                        <button
                          onClick={() => setSelectedRequest(req)}
                          className="text-brand hover:underline cursor-pointer flex items-center gap-1"
                        >
                          <ImageIcon className="h-3 w-3" /> View
                        </button>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="p-3 text-slate-400">
                      {new Date(req.created_at).toLocaleDateString()}
                      <div className="text-[10px]">{new Date(req.created_at).toLocaleTimeString()}</div>
                    </td>
                    <td className="p-3">
                      <StatusBadge status={req.status} />
                      {req.license_extended_days && (
                        <div className="text-[10px] text-emerald-400 mt-0.5">+{req.license_extended_days}d</div>
                      )}
                      {req.reject_reason && (
                        <div className="text-[10px] text-red-400 mt-0.5 truncate max-w-[120px]" title={req.reject_reason}>
                          {req.reject_reason}
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      {req.status === 'pending' ? (
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleApprove(req.id)}
                            disabled={actionLoading === req.id}
                            className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 px-2 py-1 rounded text-[10px] font-bold cursor-pointer disabled:opacity-50 flex items-center gap-1"
                          >
                            {actionLoading === req.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                            Approve
                          </button>
                          <button
                            onClick={() => setShowRejectModal(req)}
                            disabled={actionLoading === req.id}
                            className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/40 px-2 py-1 rounded text-[10px] font-bold cursor-pointer disabled:opacity-50 flex items-center gap-1"
                          >
                            <X className="h-3 w-3" />
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-600 text-[10px]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Screenshot Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedRequest(null)}
        >
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 max-w-2xl w-full" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-slate-100">Payment Screenshot</h3>
              <button onClick={() => setSelectedRequest(null)} className="text-slate-400 hover:text-slate-200 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            {selectedRequest.screenshot_data && (
              <img src={selectedRequest.screenshot_data} alt="Payment screenshot" className="w-full rounded-lg" />
            )}
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div><span className="text-slate-400">Customer:</span> <span className="text-slate-200">{selectedRequest.customer_name}</span></div>
              <div><span className="text-slate-400">Transaction ID:</span> <span className="text-slate-200 font-mono">{selectedRequest.transaction_id}</span></div>
              <div><span className="text-slate-400">Amount:</span> <span className="text-slate-200 font-mono">Rs. {selectedRequest.amount.toLocaleString()}</span></div>
              <div><span className="text-slate-400">Plan:</span> <span className="text-slate-200 uppercase">{selectedRequest.plan_tier} ({selectedRequest.billing_cycle})</span></div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {showRejectModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => { setShowRejectModal(null); setRejectReason(''); }}
        >
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-400" />
                Reject Payment Request
              </h3>
              <button onClick={() => { setShowRejectModal(null); setRejectReason(''); }} className="text-slate-400 hover:text-slate-200 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              Customer: <span className="text-slate-200">{showRejectModal.customer_name}</span><br />
              Amount: <span className="text-slate-200">Rs. {showRejectModal.amount.toLocaleString()}</span><br />
              Transaction ID: <span className="text-slate-200 font-mono">{showRejectModal.transaction_id}</span>
            </p>
            <label className="text-[10px] text-slate-400 uppercase font-mono">Reject Reason *</label>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="e.g. Transaction ID not found in Easypaisa records. Please verify and resubmit."
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2.5 rounded-lg text-sm focus:outline-none focus:border-brand mt-1 resize-none"
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => { setShowRejectModal(null); setRejectReason(''); }}
                className="flex-1 py-2 rounded-lg text-sm font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={actionLoading === showRejectModal.id || !rejectReason.trim()}
                className="flex-1 py-2 rounded-lg text-sm font-bold bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/40 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1"
              >
                {actionLoading === showRejectModal.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color, active, onClick }: {
  label: string; value: number; color: string; active: boolean; onClick: () => void;
}) {
  const colors: Record<string, string> = {
    amber: 'border-amber-500/40 text-amber-300 bg-amber-950/20',
    green: 'border-emerald-500/40 text-emerald-300 bg-emerald-950/20',
    red: 'border-red-500/40 text-red-300 bg-red-950/20',
    slate: 'border-slate-700/40 text-slate-300 bg-slate-900/40',
  };
  return (
    <button
      onClick={onClick}
      className={`rounded-lg border p-3 transition-all cursor-pointer ${colors[color]} ${active ? 'ring-2 ring-brand/60 scale-[1.02]' : 'opacity-80 hover:opacity-100'}`}
    >
      <div className="text-lg font-bold">{value}</div>
      <div className="text-[10px] uppercase opacity-70">{label}</div>
    </button>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    approved: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    rejected: 'bg-red-500/20 text-red-300 border-red-500/40',
  };
  const icons: Record<string, React.ReactNode> = {
    pending: <Clock className="h-3 w-3" />,
    approved: <CheckCircle2 className="h-3 w-3" />,
    rejected: <XCircle className="h-3 w-3" />,
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${styles[status] || styles.pending}`}>
      {icons[status]}
      {status}
    </span>
  );
}

// ============================================================
// STORES STATUS SECTION — Platform Admin only
// Shows all stores with their license status + countdown
// ============================================================

function StoresStatusSection({ accountId }: { accountId: string }) {
  const [stores, setStores] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/payments/stores-status?account_id=${accountId}`);
        const json = await res.json();
        if (json.success) {
          setStores(json.stores);
          setSummary(json.summary);
        }
      } catch (err) {
        console.error('Failed to fetch stores status:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [accountId]);

  if (loading) {
    return (
      <div className="immersive-card rounded-xl p-6 text-center text-slate-400 text-sm flex items-center justify-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading stores status...
      </div>
    );
  }

  if (!summary || stores.length === 0) {
    return (
      <div className="immersive-card rounded-xl p-6 text-center text-slate-500 text-sm">
        <Building2 className="h-8 w-8 mx-auto mb-2 opacity-40" />
        No stores registered yet
      </div>
    );
  }

  return (
    <div className="immersive-card rounded-xl overflow-hidden">
      <h3 className="text-sm font-semibold text-slate-200 p-4 border-b border-slate-800 flex items-center gap-2">
        <Building2 className="h-4 w-4 text-brand" />
        Stores Overview — License Status
      </h3>

      {/* Summary stats */}
      <div className="grid grid-cols-5 gap-2 p-4 border-b border-slate-800">
        <div className="text-center">
          <div className="text-lg font-bold text-slate-200">{summary.total_stores}</div>
          <div className="text-[10px] text-slate-400 uppercase">Total</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-emerald-400">{summary.active}</div>
          <div className="text-[10px] text-slate-400 uppercase">Active</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-amber-400">{summary.expiring_soon}</div>
          <div className="text-[10px] text-slate-400 uppercase">Expiring ≤2d</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-red-400">{summary.expired}</div>
          <div className="text-[10px] text-slate-400 uppercase">Locked</div>
        </div>
        <div className="text-center">
          <div className="text-lg font-bold text-sky-400">{summary.trial}</div>
          <div className="text-[10px] text-slate-400 uppercase">Trial</div>
        </div>
      </div>

      {/* Stores table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-950/60 border-b border-slate-800">
            <tr>
              <th className="text-left p-3 text-slate-400 font-medium">Store</th>
              <th className="text-left p-3 text-slate-400 font-medium">Plan</th>
              <th className="text-left p-3 text-slate-400 font-medium">Status</th>
              <th className="text-left p-3 text-slate-400 font-medium">Days Left</th>
              <th className="text-left p-3 text-slate-400 font-medium">Pending Pmts</th>
              <th className="text-left p-3 text-slate-400 font-medium">Expiry Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {stores.map(store => (
              <tr key={store.id} className="hover:bg-slate-900/30">
                <td className="p-3">
                  <div className="font-medium text-slate-200">{store.store_name}</div>
                  <div className="text-[10px] text-slate-500">{store.owner_email}</div>
                </td>
                <td className="p-3">
                  {store.plan_tier ? (
                    <span className="text-brand font-medium uppercase">{store.plan_tier}</span>
                  ) : (
                    <span className="text-slate-600">—</span>
                  )}
                </td>
                <td className="p-3">
                  <StoreStatusBadge status={store.status} />
                </td>
                <td className="p-3">
                  {store.days_remaining > 0 ? (
                    <span className={`font-bold ${
                      store.days_remaining <= 2 ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {store.days_remaining}d
                    </span>
                  ) : store.status === 'expired' || store.status === 'read-only' ? (
                    <span className="text-red-400 font-bold">LOCKED</span>
                  ) : (
                    <span className="text-slate-600">—</span>
                  )}
                </td>
                <td className="p-3">
                  {store.pending_payments > 0 ? (
                    <span className="text-amber-400 font-medium">{store.pending_payments} pending</span>
                  ) : (
                    <span className="text-slate-600">—</span>
                  )}
                </td>
                <td className="p-3 text-slate-400">
                  {store.plan_end ? new Date(store.plan_end).toLocaleDateString() : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StoreStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    expiring_soon: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    expired: 'bg-red-500/20 text-red-300 border-red-500/40',
    'read-only': 'bg-red-500/20 text-red-300 border-red-500/40',
    trial: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    no_plan: 'bg-slate-700/40 text-slate-400 border-slate-700/40',
  };
  const labels: Record<string, string> = {
    active: 'Active',
    expiring_soon: 'Expiring Soon',
    expired: 'LOCKED',
    'read-only': 'LOCKED',
    trial: 'Trial',
    no_plan: 'No Plan',
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${styles[status] || styles.no_plan}`}>
      {labels[status] || status}
    </span>
  );
}
