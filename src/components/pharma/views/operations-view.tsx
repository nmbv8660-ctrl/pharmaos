'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  FileText, Users, Truck, DollarSign, BarChart3, Settings,
  Plus, Edit, Trash2, Search, X, Printer, Download,
  Calendar, Phone, MapPin, User, Pill, Activity, TrendingUp,
  ShoppingBag, Package, AlertTriangle, CheckCircle, Upload
} from 'lucide-react';
import {
  getMedicinesForActiveBranch as getMedicines, getSalesForActiveBranch as getSales, getSuppliers, saveSuppliers,
  getPatients, savePatients, getPrescriptions, savePrescriptions,
  getExpensesForActiveBranch as getExpenses, saveExpenses, getInventoryForActiveBranch as getInventory, getProfile, saveProfile,
  exportAllData, importAllData
} from '@/lib/pharma/store';
import type { AppRoute, UserRole, Supplier, Patient, Prescription, Expense } from '@/lib/pharma/types';

interface OperationsViewProps {
  initialTab: string;
  onDispensePrescription?: (rx: Prescription) => void;
  onNavigate?: (route: AppRoute) => void;
  currentRole: UserRole;
}

type Tab = 'prescriptions' | 'patients' | 'suppliers' | 'expenses' | 'reports' | 'settings';

export function OperationsView({ initialTab, onDispensePrescription, onNavigate, currentRole }: OperationsViewProps) {
  const [activeTab, setActiveTab] = useState<Tab>(initialTab as Tab);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveTab(initialTab as Tab);
  }, [initialTab]);

  const tabs = [
    { id: 'prescriptions' as Tab, label: 'Prescriptions', icon: FileText },
    { id: 'patients' as Tab, label: 'Patients', icon: Users },
    { id: 'suppliers' as Tab, label: 'Suppliers', icon: Truck },
    { id: 'expenses' as Tab, label: 'Expenses', icon: DollarSign },
    { id: 'reports' as Tab, label: 'Reports', icon: BarChart3 },
    { id: 'settings' as Tab, label: 'Settings', icon: Settings },
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Tab Bar */}
      <div className="immersive-card rounded-xl p-2 flex gap-1 overflow-x-auto">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                isActive
                  ? 'bg-brand text-[#050a15] font-bold shadow-[0_0_10px_rgba(2,195,154,0.2)]'
                  : 'text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'prescriptions' && <PrescriptionsTab onDispense={onDispensePrescription} />}
      {activeTab === 'patients' && <PatientsTab />}
      {activeTab === 'suppliers' && <SuppliersTab />}
      {activeTab === 'expenses' && <ExpensesTab />}
      {activeTab === 'reports' && <ReportsTab />}
      {activeTab === 'settings' && <SettingsTab />}
    </div>
  );
}

// ============ PRESCRIPTIONS TAB ============
function PrescriptionsTab({ onDispense }: { onDispense?: (rx: Prescription) => void }) {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<Prescription>>({
    patient_name: '', patient_phone: '', doctor_name: '',
    prescription_date: new Date().toISOString().split('T')[0],
    diagnosis: '', notes: '', medicines: [], status: 'active',
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrescriptions(getPrescriptions());
  }, []);

  const handleSave = () => {
    if (!formData.patient_name || !formData.doctor_name) {
      alert('Patient name and doctor name are required');
      return;
    }
    const rx: Prescription = {
      id: `rx-${Date.now().toString(36)}`,
      patient_name: formData.patient_name || '',
      patient_phone: formData.patient_phone,
      doctor_name: formData.doctor_name || '',
      prescription_date: formData.prescription_date || new Date().toISOString().split('T')[0],
      diagnosis: formData.diagnosis,
      notes: formData.notes,
      medicines: formData.medicines || [],
      status: 'active',
    };
    const list = getPrescriptions();
    list.unshift(rx);
    savePrescriptions(list);
    setPrescriptions([...list]);
    setShowForm(false);
    setFormData({ patient_name: '', patient_phone: '', doctor_name: '', prescription_date: new Date().toISOString().split('T')[0], diagnosis: '', notes: '', medicines: [], status: 'active' });
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this prescription?')) return;
    const list = getPrescriptions().filter(p => p.id !== id);
    savePrescriptions(list);
    setPrescriptions([...list]);
  };

  const statusColors: Record<string, string> = {
    active: 'text-brand bg-brand/10 border-brand/20',
    dispensed: 'text-slate-400 bg-slate-700/20 border-slate-700',
    partial: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    expired: 'text-red-400 bg-red-500/10 border-red-500/20',
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold text-slate-200">Prescriptions Registry ({prescriptions.length})</h3>
        <button onClick={() => setShowForm(true)} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <Plus className="h-4 w-4" /> New Prescription
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {prescriptions.length === 0 ? (
          <div className="col-span-2 text-center py-12 text-slate-500 text-xs">
            <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" /> No prescriptions yet
          </div>
        ) : (
          prescriptions.map(rx => (
            <div key={rx.id} className="immersive-card rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-semibold text-slate-200">{rx.patient_name}</p>
                  <p className="text-[10px] text-slate-500">Dr. {rx.doctor_name} • {rx.prescription_date}</p>
                </div>
                <span className={`text-[9px] px-2 py-0.5 rounded border font-bold uppercase ${statusColors[rx.status]}`}>{rx.status}</span>
              </div>
              {rx.diagnosis && <p className="text-[10px] text-slate-400">Diagnosis: {rx.diagnosis}</p>}
              <div className="space-y-1 pt-1 border-t border-slate-800/50">
                {rx.medicines.map((med, i) => (
                  <div key={i} className="flex justify-between text-[10px] text-slate-300">
                    <span>{med.medicine_name} {med.strength}</span>
                    <span className="font-mono text-slate-400">{med.quantity_prescribed} × {med.frequency}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                {onDispense && rx.status === 'active' && (
                  <button onClick={() => onDispense(rx)} className="flex-1 glow-btn py-1.5 rounded text-[10px] font-bold cursor-pointer">
                    Dispense to POS
                  </button>
                )}
                <button onClick={() => handleDelete(rx.id)} className="px-2 py-1.5 bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 rounded cursor-pointer">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showForm && (
        <Modal title="New Prescription" onClose={() => setShowForm(false)} onSave={handleSave}>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Patient Name *" value={formData.patient_name || ''} onChange={v => setFormData({...formData, patient_name: v})} />
            <Input label="Patient Phone" value={formData.patient_phone || ''} onChange={v => setFormData({...formData, patient_phone: v})} />
            <Input label="Doctor Name *" value={formData.doctor_name || ''} onChange={v => setFormData({...formData, doctor_name: v})} />
            <Input label="Date" type="date" value={formData.prescription_date || ''} onChange={v => setFormData({...formData, prescription_date: v})} />
            <Input label="Diagnosis" value={formData.diagnosis || ''} onChange={v => setFormData({...formData, diagnosis: v})} full />
            <div className="col-span-2">
              <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Notes</label>
              <textarea className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" rows={2} value={formData.notes || ''} onChange={e => setFormData({...formData, notes: e.target.value})} />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ============ PATIENTS TAB ============
function PatientsTab() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [formData, setFormData] = useState<Partial<Patient>>({ full_name: '', phone: '', age: undefined, gender: 'Male', address: '', city: '', allergies: '', chronic_conditions: '' });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPatients(getPatients());
  }, []);

  const filtered = patients.filter(p =>
    p.full_name.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search) ||
    (p.patient_code || '').toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = () => {
    if (!formData.full_name || !formData.phone) { alert('Name and phone required'); return; }
    const list = getPatients();
    if (editing) {
      const idx = list.findIndex(p => p.id === editing.id);
      if (idx !== -1) list[idx] = { ...editing, ...formData } as Patient;
    } else {
      list.push({
        id: `pat-${Date.now().toString(36)}`,
        patient_code: `P-${String(list.length + 1).padStart(3, '0')}`,
        visit_count: 0,
        total_purchases: 0,
        ...formData,
      } as Patient);
    }
    savePatients(list);
    setPatients([...list]);
    setShowForm(false);
    setEditing(null);
    setFormData({ full_name: '', phone: '', age: undefined, gender: 'Male', address: '', city: '', allergies: '', chronic_conditions: '' });
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this patient?')) return;
    const list = getPatients().filter(p => p.id !== id);
    savePatients(list);
    setPatients([...list]);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input type="text" placeholder="Search patients..." className="w-full bg-slate-950 border border-slate-800 text-slate-100 pl-10 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:border-brand" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button onClick={() => { setEditing(null); setFormData({ full_name: '', phone: '', age: undefined, gender: 'Male', address: '', city: '', allergies: '', chronic_conditions: '' }); setShowForm(true); }} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <Plus className="h-4 w-4" /> Add Patient
        </button>
      </div>

      <div className="immersive-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead><tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
              <th className="text-left p-3">Code</th><th className="text-left p-3">Name</th><th className="text-left p-3">Phone</th>
              <th className="text-center p-3 hidden md:table-cell">Age</th><th className="text-center p-3 hidden lg:table-cell">Visits</th>
              <th className="text-right p-3 hidden lg:table-cell">Total Purchases</th><th className="text-center p-3">Actions</th>
            </tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-slate-500"><Users className="h-8 w-8 mx-auto mb-2 opacity-50" />No patients found</td></tr>
              ) : filtered.map(p => (
                <tr key={p.id} className="border-b border-slate-800/30 hover:bg-slate-900/30">
                  <td className="p-3 font-mono text-slate-400">{p.patient_code}</td>
                  <td className="p-3">
                    <p className="font-semibold text-slate-200">{p.full_name}</p>
                    {p.allergies && <p className="text-[9px] text-red-400">Allergy: {p.allergies}</p>}
                  </td>
                  <td className="p-3 text-slate-300">{p.phone}</td>
                  <td className="p-3 text-center hidden md:table-cell text-slate-400">{p.age || '-'}</td>
                  <td className="p-3 text-center hidden lg:table-cell text-slate-400">{p.visit_count}</td>
                  <td className="p-3 text-right hidden lg:table-cell font-mono text-brand">{getProfile().currency} {(p.total_purchases || 0).toLocaleString()}</td>
                  <td className="p-3">
                    <div className="flex justify-center gap-1">
                      <button onClick={() => { setEditing(p); setFormData(p); setShowForm(true); }} className="p-1.5 bg-slate-800 hover:bg-brand/20 text-slate-300 hover:text-brand rounded cursor-pointer"><Edit className="h-3.5 w-3.5" /></button>
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 rounded cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <Modal title={editing ? 'Edit Patient' : 'Add Patient'} onClose={() => setShowForm(false)} onSave={handleSave}>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Full Name *" value={formData.full_name || ''} onChange={v => setFormData({...formData, full_name: v})} />
            <Input label="Phone *" value={formData.phone || ''} onChange={v => setFormData({...formData, phone: v})} />
            <Input label="Age" type="number" value={formData.age?.toString() || ''} onChange={v => setFormData({...formData, age: Number(v) || undefined})} />
            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Gender</label>
              <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.gender || 'Male'} onChange={e => setFormData({...formData, gender: e.target.value as any})}>
                <option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
              </select>
            </div>
            <Input label="City" value={formData.city || ''} onChange={v => setFormData({...formData, city: v})} />
            <Input label="Address" value={formData.address || ''} onChange={v => setFormData({...formData, address: v})} />
            <Input label="Allergies" value={formData.allergies || ''} onChange={v => setFormData({...formData, allergies: v})} full />
            <Input label="Chronic Conditions" value={formData.chronic_conditions || ''} onChange={v => setFormData({...formData, chronic_conditions: v})} full />
          </div>
        </Modal>
      )}
    </div>
  );
}

// ============ SUPPLIERS TAB ============
function SuppliersTab() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState<Partial<Supplier>>({ name: '', contact_person: '', phone: '', email: '', address: '', city: '', credit_days: 30, payment_terms: 'Net 30', is_active: true });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSuppliers(getSuppliers());
  }, []);

  const handleSave = () => {
    if (!formData.name || !formData.phone) { alert('Name and phone required'); return; }
    const list = getSuppliers();
    if (editing) {
      const idx = list.findIndex(s => s.id === editing.id);
      if (idx !== -1) list[idx] = { ...editing, ...formData } as Supplier;
    } else {
      list.push({ id: `sup-${Date.now().toString(36)}`, ...formData } as Supplier);
    }
    saveSuppliers(list);
    setSuppliers([...list]);
    setShowForm(false);
    setEditing(null);
    setFormData({ name: '', contact_person: '', phone: '', email: '', address: '', city: '', credit_days: 30, payment_terms: 'Net 30', is_active: true });
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this supplier?')) return;
    const list = getSuppliers().filter(s => s.id !== id);
    saveSuppliers(list);
    setSuppliers([...list]);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold text-slate-200">Suppliers Directory ({suppliers.length})</h3>
        <button onClick={() => { setEditing(null); setFormData({ name: '', contact_person: '', phone: '', email: '', address: '', city: '', credit_days: 30, payment_terms: 'Net 30', is_active: true }); setShowForm(true); }} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <Plus className="h-4 w-4" /> Add Supplier
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {suppliers.map(s => (
          <div key={s.id} className="immersive-card rounded-xl p-4 space-y-2">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-2">
                <div className="bg-brand/10 p-2 rounded-lg text-brand border border-brand/15"><Truck className="h-4 w-4" /></div>
                <div>
                  <p className="text-sm font-semibold text-slate-200">{s.name}</p>
                  <p className="text-[10px] text-slate-500">{s.city || 'No city'}</p>
                </div>
              </div>
              <span className={`text-[9px] px-1.5 py-0.5 rounded ${s.is_active ? 'bg-brand/10 text-brand' : 'bg-slate-700/20 text-slate-500'}`}>{s.is_active ? 'Active' : 'Inactive'}</span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-400 pt-2 border-t border-slate-800/50">
              {s.contact_person && <p className="flex items-center gap-1.5"><User className="h-3 w-3" /> {s.contact_person}</p>}
              <p className="flex items-center gap-1.5"><Phone className="h-3 w-3" /> {s.phone}</p>
              {s.email && <p className="flex items-center gap-1.5"><MapPin className="h-3 w-3" /> {s.email}</p>}
              <p className="flex items-center gap-1.5"><Calendar className="h-3 w-3" /> {s.payment_terms} ({s.credit_days} days)</p>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => { setEditing(s); setFormData(s); setShowForm(true); }} className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-1.5 rounded text-[10px] font-semibold cursor-pointer">Edit</button>
              <button onClick={() => handleDelete(s.id)} className="px-2 py-1.5 bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 rounded cursor-pointer"><Trash2 className="h-3 w-3" /></button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <Modal title={editing ? 'Edit Supplier' : 'Add Supplier'} onClose={() => setShowForm(false)} onSave={handleSave}>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Company Name *" value={formData.name || ''} onChange={v => setFormData({...formData, name: v})} />
            <Input label="Contact Person" value={formData.contact_person || ''} onChange={v => setFormData({...formData, contact_person: v})} />
            <Input label="Phone *" value={formData.phone || ''} onChange={v => setFormData({...formData, phone: v})} />
            <Input label="Email" value={formData.email || ''} onChange={v => setFormData({...formData, email: v})} />
            <Input label="City" value={formData.city || ''} onChange={v => setFormData({...formData, city: v})} />
            <Input label="Credit Days" type="number" value={formData.credit_days?.toString() || '30'} onChange={v => setFormData({...formData, credit_days: Number(v)})} />
            <Input label="Payment Terms" value={formData.payment_terms || ''} onChange={v => setFormData({...formData, payment_terms: v})} />
            <Input label="Address" value={formData.address || ''} onChange={v => setFormData({...formData, address: v})} full />
          </div>
        </Modal>
      )}
    </div>
  );
}

// ============ EXPENSES TAB ============
function ExpensesTab() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<Expense>>({
    expense_date: new Date().toISOString().split('T')[0],
    category: 'Rent', title: '', amount: 0, payment_method: 'cash', vendor_name: '', notes: '', is_recurring: false,
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setExpenses(getExpenses());
  }, []);

  const total = expenses.reduce((a, e) => a + e.amount, 0);
  const profile = getProfile();

  const categories = ['Rent', 'Electricity', 'Gas', 'Internet', 'Staff Salary', 'Medicine Purchase', 'Equipment', 'Maintenance', 'Marketing', 'Packaging', 'Cleaning', 'Tax', 'Insurance', 'Other'];

  const handleSave = () => {
    if (!formData.title || !formData.amount) { alert('Title and amount required'); return; }
    const list = getExpenses();
    list.unshift({ id: `exp-${Date.now().toString(36)}`, ...formData } as Expense);
    saveExpenses(list);
    setExpenses([...list]);
    setShowForm(false);
    setFormData({ expense_date: new Date().toISOString().split('T')[0], category: 'Rent', title: '', amount: 0, payment_method: 'cash', vendor_name: '', notes: '', is_recurring: false });
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this expense?')) return;
    const list = getExpenses().filter(e => e.id !== id);
    saveExpenses(list);
    setExpenses([...list]);
  };

  const categoryTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    expenses.forEach(e => { totals[e.category] = (totals[e.category] || 0) + e.amount; });
    return Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [expenses]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="immersive-card p-4 rounded-xl"><span className="text-[10px] text-slate-400 uppercase font-mono block">Total Expenses</span><span className="text-lg font-bold text-red-400 font-mono">{profile.currency} {total.toLocaleString()}</span></div>
        <div className="immersive-card p-4 rounded-xl"><span className="text-[10px] text-slate-400 uppercase font-mono block">Count</span><span className="text-lg font-bold text-slate-100 font-mono">{expenses.length}</span></div>
        <div className="immersive-card p-4 rounded-xl col-span-2"><span className="text-[10px] text-slate-400 uppercase font-mono block">Top Category</span><span className="text-sm font-bold text-amber-400">{categoryTotals[0]?.[0] || '-'} ({profile.currency} {(categoryTotals[0]?.[1] || 0).toLocaleString()})</span></div>
      </div>

      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold text-slate-200">Expense Records</h3>
        <button onClick={() => setShowForm(true)} className="glow-btn px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <Plus className="h-4 w-4" /> Add Expense
        </button>
      </div>

      <div className="immersive-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead><tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
              <th className="text-left p-3">Date</th><th className="text-left p-3">Title</th><th className="text-left p-3 hidden md:table-cell">Category</th>
              <th className="text-left p-3 hidden lg:table-cell">Vendor</th><th className="text-right p-3">Amount</th><th className="text-center p-3">Actions</th>
            </tr></thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-500"><DollarSign className="h-8 w-8 mx-auto mb-2 opacity-50" />No expenses recorded</td></tr>
              ) : expenses.map(e => (
                <tr key={e.id} className="border-b border-slate-800/30 hover:bg-slate-900/30">
                  <td className="p-3 text-slate-400">{e.expense_date}</td>
                  <td className="p-3"><p className="font-semibold text-slate-200">{e.title}</p>{e.is_recurring && <span className="text-[8px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1 py-0.5 rounded">Recurring</span>}</td>
                  <td className="p-3 hidden md:table-cell"><span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">{e.category}</span></td>
                  <td className="p-3 hidden lg:table-cell text-slate-400">{e.vendor_name || '-'}</td>
                  <td className="p-3 text-right font-mono font-bold text-red-400">{profile.currency} {e.amount.toLocaleString()}</td>
                  <td className="p-3"><div className="flex justify-center"><button onClick={() => handleDelete(e.id)} className="p-1.5 bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 rounded cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <Modal title="Add Expense" onClose={() => setShowForm(false)} onSave={handleSave}>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Title *" value={formData.title || ''} onChange={v => setFormData({...formData, title: v})} />
            <Input label="Date" type="date" value={formData.expense_date || ''} onChange={v => setFormData({...formData, expense_date: v})} />
            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Category</label>
              <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <Input label={`Amount (${profile.currency})`} type="number" value={formData.amount?.toString() || ''} onChange={v => setFormData({...formData, amount: Number(v)})} />
            <Input label="Vendor" value={formData.vendor_name || ''} onChange={v => setFormData({...formData, vendor_name: v})} />
            <div>
              <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">Payment Method</label>
              <select className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={formData.payment_method} onChange={e => setFormData({...formData, payment_method: e.target.value})}>
                <option value="cash">Cash</option><option value="bank_transfer">Bank Transfer</option><option value="cheque">Cheque</option>
              </select>
            </div>
            <div className="col-span-2 flex items-center gap-2 pt-1">
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input type="checkbox" checked={formData.is_recurring} onChange={e => setFormData({...formData, is_recurring: e.target.checked})} className="accent-brand" /> Recurring expense
              </label>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ============ REPORTS TAB ============
function ReportsTab() {
  const sales = getSales();
  const meds = getMedicines();
  const inventory = getInventory();
  const expenses = getExpenses();
  const profile = getProfile();

  const totalRevenue = sales.reduce((a, s) => a + s.total_amount, 0);
  const totalExpenses = expenses.reduce((a, e) => a + e.amount, 0);
  const totalInventoryValue = inventory.reduce((a, i) => a + i.quantity * i.purchase_price, 0);
  const profit = totalRevenue - totalExpenses;

  // Top selling medicines
  const medSales: Record<string, { name: string; qty: number; revenue: number }> = {};
  sales.forEach(s => s.items.forEach(item => {
    if (!medSales[item.medicine_id]) medSales[item.medicine_id] = { name: item.medicine_name, qty: 0, revenue: 0 };
    medSales[item.medicine_id].qty += item.quantity;
    medSales[item.medicine_id].revenue += item.total;
  }));
  const topMeds = Object.values(medSales).sort((a, b) => b.revenue - a.revenue).slice(0, 10);

  // Payment method breakdown
  const paymentBreakdown: Record<string, { count: number; total: number }> = {};
  sales.forEach(s => {
    if (!paymentBreakdown[s.payment_method]) paymentBreakdown[s.payment_method] = { count: 0, total: 0 };
    paymentBreakdown[s.payment_method].count++;
    paymentBreakdown[s.payment_method].total += s.total_amount;
  });

  // Monthly revenue
  const monthlyRevenue: Record<string, number> = {};
  sales.forEach(s => {
    const month = new Date(s.sale_date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    monthlyRevenue[month] = (monthlyRevenue[month] || 0) + s.total_amount;
  });

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="immersive-card p-4 rounded-xl">
          <div className="flex items-center justify-between mb-1"><span className="text-[10px] text-slate-400 uppercase font-mono">Total Revenue</span><TrendingUp className="h-4 w-4 text-brand" /></div>
          <span className="text-lg font-bold text-brand font-mono">{profile.currency} {totalRevenue.toLocaleString()}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <div className="flex items-center justify-between mb-1"><span className="text-[10px] text-slate-400 uppercase font-mono">Total Expenses</span><DollarSign className="h-4 w-4 text-red-400" /></div>
          <span className="text-lg font-bold text-red-400 font-mono">{profile.currency} {totalExpenses.toLocaleString()}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <div className="flex items-center justify-between mb-1"><span className="text-[10px] text-slate-400 uppercase font-mono">Net Profit</span><Activity className="h-4 w-4 text-amber-400" /></div>
          <span className={`text-lg font-bold font-mono ${profit >= 0 ? 'text-amber-400' : 'text-red-400'}`}>{profile.currency} {profit.toLocaleString()}</span>
        </div>
        <div className="immersive-card p-4 rounded-xl">
          <div className="flex items-center justify-between mb-1"><span className="text-[10px] text-slate-400 uppercase font-mono">Inventory Value</span><Package className="h-4 w-4 text-slate-300" /></div>
          <span className="text-lg font-bold text-slate-200 font-mono">{profile.currency} {totalInventoryValue.toLocaleString()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Selling Medicines */}
        <div className="immersive-card rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-3">Top Selling Medicines</h3>
          {topMeds.length === 0 ? <p className="text-xs text-slate-500 text-center py-8">No sales data</p> : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {topMeds.map((m, i) => (
                <div key={i} className="flex justify-between items-center bg-slate-950/40 border border-slate-800/50 rounded p-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-mono font-bold w-5 ${i < 3 ? 'text-brand' : 'text-slate-500'}`}>#{i + 1}</span>
                    <div><p className="text-xs text-slate-200">{m.name}</p><p className="text-[9px] text-slate-500">{m.qty} units sold</p></div>
                  </div>
                  <span className="text-xs font-mono font-bold text-brand">{profile.currency} {m.revenue.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Payment Breakdown */}
        <div className="immersive-card rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-200 mb-3">Payment Methods</h3>
          {Object.keys(paymentBreakdown).length === 0 ? <p className="text-xs text-slate-500 text-center py-8">No sales data</p> : (
            <div className="space-y-3">
              {Object.entries(paymentBreakdown).map(([method, data]) => {
                const pct = (data.total / totalRevenue) * 100;
                return (
                  <div key={method} className="space-y-1">
                    <div className="flex justify-between text-xs"><span className="text-slate-300 capitalize">{method}</span><span className="font-mono text-slate-400">{data.count} sales • {profile.currency} {data.total.toLocaleString()}</span></div>
                    <div className="h-2 bg-slate-950/60 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-brand to-emerald-400 rounded-full" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* All Sales Records */}
      <div className="immersive-card rounded-xl p-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold text-slate-200">All Sales Records ({sales.length})</h3>
          <button onClick={() => window.print()} className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1 rounded font-semibold flex items-center gap-1 cursor-pointer"><Printer className="h-3 w-3" /> Print</button>
        </div>
        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-xs">
            <thead><tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px] sticky top-0">
              <th className="text-left p-2">Invoice</th><th className="text-left p-2">Date</th><th className="text-left p-2 hidden md:table-cell">Patient</th>
              <th className="text-center p-2 hidden sm:table-cell">Items</th><th className="text-right p-2">Total</th><th className="text-center p-2">Payment</th>
            </tr></thead>
            <tbody>
              {sales.slice(0, 50).map(s => (
                <tr key={s.id} className="border-b border-slate-800/30 hover:bg-slate-900/30">
                  <td className="p-2 font-mono text-slate-300">{s.invoice_number}</td>
                  <td className="p-2 text-slate-400">{new Date(s.sale_date).toLocaleDateString()}</td>
                  <td className="p-2 hidden md:table-cell text-slate-300">{s.patient_name || 'Walk-in'}</td>
                  <td className="p-2 text-center text-slate-400">{s.items.length}</td>
                  <td className="p-2 text-right font-mono font-bold text-brand">{profile.currency} {s.total_amount.toLocaleString()}</td>
                  <td className="p-2 text-center"><span className="text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded capitalize">{s.payment_method}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============ SETTINGS TAB ============
function SettingsTab() {
  const [profile, setProfile] = useState(getProfile());
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    saveProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="immersive-card rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2"><Settings className="h-4 w-4 text-brand" /> Pharmacy Profile</h3>

        <div className="grid grid-cols-2 gap-3">
          <Input label="Pharmacy Name" value={profile.pharmacy_name} onChange={v => setProfile({...profile, pharmacy_name: v})} />
          <Input label="Owner Name" value={profile.owner_name} onChange={v => setProfile({...profile, owner_name: v})} />
          <Input label="Phone" value={profile.owner_phone} onChange={v => setProfile({...profile, owner_phone: v})} />
          <Input label="Email" value={profile.owner_email || ''} onChange={v => setProfile({...profile, owner_email: v})} />
          <Input label="Address" value={profile.address || ''} onChange={v => setProfile({...profile, address: v})} />
          <Input label="City" value={profile.city || ''} onChange={v => setProfile({...profile, city: v})} />
          <Input label="Shop Phone" value={profile.phone || ''} onChange={v => setProfile({...profile, phone: v})} />
          <Input label="License Number" value={profile.license_number || ''} onChange={v => setProfile({...profile, license_number: v})} />
        </div>
      </div>

      <div className="immersive-card rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-200">Billing Settings</h3>
        <div className="grid grid-cols-3 gap-3">
          <Input label="Invoice Prefix" value={profile.invoice_prefix} onChange={v => setProfile({...profile, invoice_prefix: v})} />
          <Input label="Currency" value={profile.currency} onChange={v => setProfile({...profile, currency: v})} />
          <Input label="Tax Rate (%)" type="number" value={profile.tax_rate.toString()} onChange={v => setProfile({...profile, tax_rate: Number(v)})} />
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={handleSave} className="glow-btn px-6 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 cursor-pointer">
          {saved ? <><CheckCircle className="h-4 w-4" /> Saved!</> : 'Save Settings'}
        </button>
      </div>

      <div className="immersive-card rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-2">System Information</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex justify-between bg-slate-950/40 p-2 rounded"><span className="text-slate-400">Version</span><span className="font-mono text-slate-200">PharmaOS v1.0</span></div>
          <div className="flex justify-between bg-slate-950/40 p-2 rounded"><span className="text-slate-400">Storage</span><span className="font-mono text-brand">Local (Browser)</span></div>
          <div className="flex justify-between bg-slate-950/40 p-2 rounded"><span className="text-slate-400">AI Engine</span><span className="font-mono text-slate-200">z-ai-web-dev-sdk</span></div>
          <div className="flex justify-between bg-slate-950/40 p-2 rounded"><span className="text-slate-400">Mode</span><span className="font-mono text-slate-200">Desktop App</span></div>
        </div>
      </div>

      <BackupRestoreSection />
    </div>
  );
}

// ============ BACKUP / RESTORE SECTION ============
function BackupRestoreSection() {
  const [importText, setImportText] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleExport = () => {
    const data = exportAllData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pharmaos-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage('✓ Backup downloaded successfully!');
    setTimeout(() => setMessage(null), 3000);
  };

  const handleImport = () => {
    if (!importText.trim()) { setMessage('Pehle backup JSON paste karein'); return; }
    const result = importAllData(importText);
    if (result.success) {
      setMessage(`✓ ${result.count} collections restored! Page reload karein.`);
      setTimeout(() => window.location.reload(), 2000);
    } else {
      setMessage(`✗ Error: ${result.error}`);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImportText(ev.target?.result as string);
      setShowImport(true);
    };
    reader.readAsText(file);
  };

  return (
    <div className="immersive-card rounded-xl p-5 space-y-4">
      <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
        <Download className="h-4 w-4 text-brand" /> Data Backup & Restore
      </h3>
      <p className="text-xs text-slate-400">
        Apne poore data ka backup file download karein. localStorage clear hone pe ya naye computer pe restore karein.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <button onClick={handleExport} className="glow-btn py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer">
          <Download className="h-4 w-4" /> Download Backup
        </button>
        <label className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer">
          <Upload className="h-4 w-4" /> Restore from File
          <input type="file" accept=".json" className="hidden" onChange={handleFileUpload} />
        </label>
      </div>

      {message && (
        <div className={`rounded-lg p-3 text-xs ${message.startsWith('✓') ? 'bg-brand/10 text-brand border border-brand/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
          {message}
        </div>
      )}

      {showImport && (
        <div className="space-y-2">
          <p className="text-[10px] text-slate-400 font-mono uppercase">Backup File Content Preview:</p>
          <textarea className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-[10px] font-mono h-24 resize-none" value={importText.substring(0, 500) + '...'} readOnly />
          <button onClick={handleImport} className="w-full bg-red-500/10 border border-red-500/20 text-red-400 py-2 rounded text-xs font-bold cursor-pointer">
            ⚠ Confirm Restore (existing data overwrite ho jayega)
          </button>
        </div>
      )}
    </div>
  );
}

// ============ SHARED COMPONENTS ============
function Modal({ title, children, onClose, onSave }: { title: string; children: React.ReactNode; onClose: () => void; onSave: () => void }) {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-lg w-full my-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 cursor-pointer"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-3">{children}</div>
        <div className="flex gap-2 mt-5">
          <button onClick={onSave} className="flex-1 glow-btn py-2.5 rounded-lg text-sm font-bold cursor-pointer">Save</button>
          <button onClick={onClose} className="px-6 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 rounded-lg text-sm font-semibold cursor-pointer">Cancel</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

function Input({ label, value, onChange, type = 'text', full }: { label: string; value: string; onChange: (v: string) => void; type?: string; full?: boolean }) {
  return (
    <div className={full ? 'col-span-2' : ''}>
      <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">{label}</label>
      <input type={type} className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-2 rounded text-xs focus:outline-none focus:border-brand" value={value} onChange={e => onChange(e.target.value)} />
    </div>
  );
}
