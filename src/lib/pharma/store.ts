'use client';

import type {
  Medicine, Sale, Supplier, Inventory, Seller, SellerSession,
  PharmacyProfile, Patient, Prescription, Expense, Return,
  SupplierPayment, SupplierPurchase, Branch, OnlineOrder, ExpiryAlert
} from './types';
import {
  INITIAL_MEDICINES, INITIAL_SUPPLIERS, INITIAL_SELLERS,
  INITIAL_PATIENTS, INITIAL_PRESCRIPTIONS, INITIAL_EXPENSES,
  generateInitialInventory, generateInitialSales, generateId
} from './seed';

const KEYS = {
  MEDICINES: 'po_medicines',
  SALES: 'po_sales',
  SUPPLIERS: 'po_suppliers',
  INVENTORY: 'po_inventory',
  SELLERS: 'po_sellers',
  SESSIONS: 'po_sessions',
  PROFILE: 'po_profile',
  PATIENTS: 'po_patients',
  PRESCRIPTIONS: 'po_prescriptions',
  EXPENSES: 'po_expenses',
  RETURNS: 'po_returns',
  SUPPLIER_PAYMENTS: 'po_supplier_payments',
  SUPPLIER_PURCHASES: 'po_supplier_purchases',
  BRANCHES: 'po_branches',
  ONLINE_ORDERS: 'po_online_orders',
  EXPIRY_ALERTS: 'po_expiry_alerts',
  ACTIVE_BRANCH: 'po_active_branch',
  INIT: 'po_initialized',
  SELLER_ID: 'po_current_seller_id',
  SESSION_ID: 'po_active_session_id',
};

const DEFAULT_PROFILE: PharmacyProfile = {
  pharmacy_name: 'MediCare Pharmacy',
  owner_name: 'Haris Khan',
  owner_phone: '0300-1234567',
  owner_email: 'owner@medicare.pk',
  address: 'Main Boulevard, Gulberg III',
  city: 'Lahore',
  phone: '042-111-633-422',
  license_number: 'PHM-LHR-2024-0156',
  invoice_prefix: 'INV-',
  tax_rate: 0,
  currency: 'PKR',
  is_setup_complete: true,
};

// Safe localStorage access (SSR-safe)
function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function read<T>(key: string, fallback: T): T {
  const ls = getStorage();
  if (!ls) return fallback;
  try {
    const raw = ls.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, data: T): void {
  const ls = getStorage();
  if (!ls) return;
  try {
    ls.setItem(key, JSON.stringify(data));
  } catch {
    // storage full or unavailable
  }
}

// Initialize the database with seed data
export function initDB(): void {
  const ls = getStorage();
  if (!ls) return;
  if (ls.getItem(KEYS.INIT)) return;

  write(KEYS.MEDICINES, INITIAL_MEDICINES);
  write(KEYS.SUPPLIERS, INITIAL_SUPPLIERS);
  write(KEYS.SELLERS, INITIAL_SELLERS);
  write(KEYS.PATIENTS, INITIAL_PATIENTS);
  write(KEYS.PRESCRIPTIONS, INITIAL_PRESCRIPTIONS);
  write(KEYS.EXPENSES, INITIAL_EXPENSES);
  write(KEYS.INVENTORY, generateInitialInventory(INITIAL_MEDICINES));
  write(KEYS.SALES, generateInitialSales());
  write(KEYS.SESSIONS, []);
  write(KEYS.RETURNS, []);
  write(KEYS.PROFILE, DEFAULT_PROFILE);
  write(KEYS.SUPPLIER_PAYMENTS, []);
  write(KEYS.SUPPLIER_PURCHASES, []);
  write(KEYS.BRANCHES, [
    { id: 'br-main', name: 'Main Branch', address: 'Main Boulevard, Gulberg III', city: 'Lahore', phone: '042-111-633-422', manager_name: 'Haris Khan', is_active: true, is_main: true },
    { id: 'br-2', name: 'Branch 2 - DHA', address: 'DHA Phase 5', city: 'Lahore', phone: '042-111-633-423', manager_name: 'Imran Qureshi', is_active: true, is_main: false },
  ]);
  write(KEYS.ONLINE_ORDERS, []);
  write(KEYS.EXPIRY_ALERTS, []);
  ls.setItem(KEYS.INIT, '1');
}

// Reset DB (dev utility)
export function resetDB(): void {
  const ls = getStorage();
  if (!ls) return;
  Object.values(KEYS).forEach(k => ls.removeItem(k));
  initDB();
}

// === Generic getters/setters ===
export function getMedicines(): Medicine[] { return read<Medicine[]>(KEYS.MEDICINES, []); }
export function saveMedicines(data: Medicine[]): void { write(KEYS.MEDICINES, data); }

export function getSales(): Sale[] { return read<Sale[]>(KEYS.SALES, []); }
export function saveSales(data: Sale[]): void { write(KEYS.SALES, data); }

export function getSuppliers(): Supplier[] { return read<Supplier[]>(KEYS.SUPPLIERS, []); }
export function saveSuppliers(data: Supplier[]): void { write(KEYS.SUPPLIERS, data); }

export function getInventory(): Inventory[] { return read<Inventory[]>(KEYS.INVENTORY, []); }
export function saveInventory(data: Inventory[]): void { write(KEYS.INVENTORY, data); }

export function getSellers(): Seller[] { return read<Seller[]>(KEYS.SELLERS, []); }
export function saveSellers(data: Seller[]): void { write(KEYS.SELLERS, data); }

export function getSessions(): SellerSession[] { return read<SellerSession[]>(KEYS.SESSIONS, []); }
export function saveSessions(data: SellerSession[]): void { write(KEYS.SESSIONS, data); }

export function getPatients(): Patient[] { return read<Patient[]>(KEYS.PATIENTS, []); }
export function savePatients(data: Patient[]): void { write(KEYS.PATIENTS, data); }

export function getPrescriptions(): Prescription[] { return read<Prescription[]>(KEYS.PRESCRIPTIONS, []); }
export function savePrescriptions(data: Prescription[]): void { write(KEYS.PRESCRIPTIONS, data); }

export function getExpenses(): Expense[] { return read<Expense[]>(KEYS.EXPENSES, []); }
export function saveExpenses(data: Expense[]): void { write(KEYS.EXPENSES, data); }

export function getReturns(): Return[] { return read<Return[]>(KEYS.RETURNS, []); }
export function saveReturns(data: Return[]): void { write(KEYS.RETURNS, data); }

export function getProfile(): PharmacyProfile { return read<PharmacyProfile>(KEYS.PROFILE, DEFAULT_PROFILE); }
export function saveProfile(profile: PharmacyProfile): void { write(KEYS.PROFILE, profile); }

// === Sale processing ===
export function processSale(saleData: Omit<Sale, 'id' | 'invoice_number' | 'sale_date'>): Sale {
  const profile = getProfile();
  const sales = getSales();
  const medicines = getMedicines();
  const inventory = getInventory();

  const timestamp = Date.now().toString().slice(-6);
  const invoice_number = `${profile.invoice_prefix || 'INV-'}${timestamp}`;
  const sale_date = new Date().toISOString();

  const newSale: Sale = {
    ...saleData,
    id: generateId(),
    invoice_number,
    sale_date,
  };

  // Decrement stock
  saleData.items.forEach(item => {
    const medIdx = medicines.findIndex(m => m.id === item.medicine_id);
    if (medIdx !== -1) {
      medicines[medIdx].total_stock = Math.max(0, medicines[medIdx].total_stock - item.quantity);
    }

    // Decrement inventory batches (nearest expiry first)
    const batches = inventory
      .filter(inv => inv.medicine_id === item.medicine_id)
      .sort((a, b) => new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime());
    let qtyToDeduct = item.quantity;

    for (const batch of batches) {
      if (qtyToDeduct <= 0) break;
      const batchRef = inventory.find(inv => inv.id === batch.id);
      if (batchRef) {
        if (batchRef.quantity >= qtyToDeduct) {
          batchRef.quantity -= qtyToDeduct;
          qtyToDeduct = 0;
        } else {
          qtyToDeduct -= batchRef.quantity;
          batchRef.quantity = 0;
        }
      }
    }

    if (medIdx !== -1) {
      const remainingBatches = inventory.filter(inv => inv.medicine_id === item.medicine_id && inv.quantity > 0);
      if (remainingBatches.length > 0) {
        const sorted = remainingBatches.sort((a, b) => new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime());
        medicines[medIdx].nearest_expiry = sorted[0].expiry_date;
      }
    }
  });

  saveMedicines(medicines);
  saveInventory(inventory);

  sales.unshift(newSale);
  saveSales(sales);

  // Update session aggregates
  const ls = getStorage();
  if (ls) {
    const activeSessionId = ls.getItem(KEYS.SESSION_ID);
    if (activeSessionId) {
      const sessions = getSessions();
      const sessionIdx = sessions.findIndex(s => s.id === activeSessionId && s.status === 'active');
      if (sessionIdx !== -1) {
        sessions[sessionIdx].total_sales_amount += newSale.total_amount;
        sessions[sessionIdx].total_invoices += 1;
        saveSessions(sessions);
      }
    }
  }

  // Update patient totals
  if (saleData.patient_phone) {
    const patients = getPatients();
    const patientIdx = patients.findIndex(p => p.phone === saleData.patient_phone);
    if (patientIdx !== -1) {
      patients[patientIdx].total_purchases += newSale.total_amount;
      patients[patientIdx].visit_count += 1;
      patients[patientIdx].last_visit = sale_date;
      savePatients(patients);
    }
  }

  return newSale;
}

// === Seller auth ===
export function loginSeller(code: string, pin: string): { success: boolean; error?: string; seller?: Seller; session?: SellerSession } {
  const sellers = getSellers();
  const seller = sellers.find(s => s.seller_code.toLowerCase() === code.toLowerCase().trim());

  if (!seller) {
    return { success: false, error: 'Seller code not found' };
  }

  if (!seller.is_active) {
    return { success: false, error: 'Account is disabled. Contact manager.' };
  }

  if (seller.is_locked) {
    return { success: false, error: 'Account is locked due to multiple failed attempts.' };
  }

  if (seller.pin_hash !== pin) {
    seller.failed_attempts += 1;
    if (seller.failed_attempts >= 3) {
      seller.is_locked = true;
      seller.locked_until = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    }
    saveSellers(sellers);
    return { success: false, error: `Incorrect PIN. ${3 - seller.failed_attempts} attempts remaining.` };
  }

  // Success
  seller.failed_attempts = 0;
  seller.last_login = new Date().toISOString();
  saveSellers(sellers);

  const session: SellerSession = {
    id: generateId(),
    seller_id: seller.id,
    seller_code: seller.seller_code,
    seller_name: seller.full_name,
    login_time: new Date().toISOString(),
    status: 'active',
    shift: seller.shift,
    total_sales_amount: 0,
    total_invoices: 0,
    total_returns: 0,
  };

  const sessions = getSessions();
  sessions.unshift(session);
  saveSessions(sessions);

  const ls = getStorage();
  if (ls) {
    ls.setItem(KEYS.SESSION_ID, session.id);
    ls.setItem(KEYS.SELLER_ID, seller.id);
  }

  return { success: true, seller, session };
}

export function logoutSeller(): boolean {
  const ls = getStorage();
  if (!ls) return false;
  const activeSessionId = ls.getItem(KEYS.SESSION_ID);
  if (!activeSessionId) return false;

  const sessions = getSessions();
  const idx = sessions.findIndex(s => s.id === activeSessionId);
  if (idx !== -1) {
    sessions[idx].logout_time = new Date().toISOString();
    sessions[idx].status = 'closed';
    saveSessions(sessions);
  }

  ls.removeItem(KEYS.SESSION_ID);
  ls.removeItem(KEYS.SELLER_ID);
  return true;
}

export function getActiveSeller(): Seller | null {
  const ls = getStorage();
  if (!ls) return null;
  const sellerId = ls.getItem(KEYS.SELLER_ID);
  if (!sellerId) return null;
  const sellers = getSellers();
  return sellers.find(s => s.id === sellerId) || null;
}

// === Bulk import ===
export function bulkImportMedicines(records: Array<Omit<Medicine, 'id' | 'status' | 'total_stock'>>): { success: boolean; count: number } {
  const medicines = getMedicines();
  const inventory = getInventory();

  const imported: Medicine[] = records.map(rec => {
    const medId = `med-import-${generateId()}`;
    const med: Medicine = {
      ...rec,
      id: medId,
      status: 'active',
      total_stock: 0,
    };
    medicines.push(med);

    if (med.nearest_expiry) {
      inventory.push({
        id: `inv-${generateId()}`,
        medicine_id: medId,
        medicine_name: med.name,
        batch_number: `BN-${Date.now().toString(36)}`,
        expiry_date: med.nearest_expiry,
        quantity: 0,
        initial_quantity: 0,
        purchase_price: med.purchase_price,
      });
    }
    return med;
  });

  saveMedicines(medicines);
  saveInventory(inventory);
  return { success: true, count: imported.length };
}

// === Receive Stock (delivery) ===
// Adds stock + creates inventory batch when actual goods arrive from supplier
export interface ReceivedItem {
  medicine_id: string;
  medicine_name: string;
  batch_number: string;
  expiry_date: string;
  quantity: number;
  purchase_price: number;
  supplier_name?: string;
}

export function receiveStock(items: ReceivedItem[]): { success: boolean; received: number } {
  const medicines = getMedicines();
  const inventory = getInventory();
  let received = 0;

  items.forEach(item => {
    if (!item.medicine_id || item.quantity <= 0) return;

    // Update medicine total stock
    const medIdx = medicines.findIndex(m => m.id === item.medicine_id);
    if (medIdx !== -1) {
      medicines[medIdx].total_stock += item.quantity;
      // Update purchase price if provided
      if (item.purchase_price > 0) {
        medicines[medIdx].purchase_price = item.purchase_price;
      }
      // Update nearest expiry
      if (item.expiry_date) {
        const current = medicines[medIdx].nearest_expiry;
        if (!current || new Date(item.expiry_date) < new Date(current)) {
          medicines[medIdx].nearest_expiry = item.expiry_date;
        }
      }
    }

    // Create inventory batch
    inventory.push({
      id: `inv-${generateId()}`,
      medicine_id: item.medicine_id,
      medicine_name: item.medicine_name,
      batch_number: item.batch_number || `BN-${Date.now().toString(36)}`,
      expiry_date: item.expiry_date || '',
      quantity: item.quantity,
      initial_quantity: item.quantity,
      purchase_price: item.purchase_price || 0,
      supplier_name: item.supplier_name,
      purchase_date: new Date().toISOString().split('T')[0],
    });

    received++;
  });

  saveMedicines(medicines);
  saveInventory(inventory);
  return { success: true, received };
}

// === Update Medicine Prices (batch) ===
export function updateMedicinePrices(updates: Array<{ id: string; purchase_price?: number; sale_price?: number; mrp?: number }>): void {
  const medicines = getMedicines();
  updates.forEach(update => {
    const idx = medicines.findIndex(m => m.id === update.id);
    if (idx !== -1) {
      if (update.purchase_price !== undefined) medicines[idx].purchase_price = update.purchase_price;
      if (update.sale_price !== undefined) medicines[idx].sale_price = update.sale_price;
      if (update.mrp !== undefined) medicines[idx].mrp = update.mrp;
    }
  });
  saveMedicines(medicines);
}

// ============================================================
// BACKUP / RESTORE — Full data export & import
// ============================================================
export function exportAllData(): string {
  const ls = getStorage();
  if (!ls) return '{}';
  const data: Record<string, any> = {};
  Object.entries(KEYS).forEach(([name, key]) => {
    if (key === KEYS.INIT || key === KEYS.SELLER_ID || key === KEYS.SESSION_ID || key === KEYS.ACTIVE_BRANCH) return;
    try {
      const raw = ls.getItem(key);
      data[name] = raw ? JSON.parse(raw) : null;
    } catch {
      data[name] = null;
    }
  });
  return JSON.stringify({ version: '1.0', exportDate: new Date().toISOString(), data }, null, 2);
}

export function importAllData(jsonStr: string): { success: boolean; error?: string; count?: number } {
  try {
    const parsed = JSON.parse(jsonStr);
    const data = parsed.data || parsed;
    const ls = getStorage();
    if (!ls) return { success: false, error: 'Storage not available' };

    let count = 0;
    Object.entries(data).forEach(([name, value]) => {
      const key = (KEYS as any)[name];
      if (key && value !== null) {
        ls.setItem(key, JSON.stringify(value));
        count++;
      }
    });
    return { success: true, count };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// ============================================================
// RETURNS / REFUNDS
// ============================================================
// Note: getReturns and saveReturns are already defined above

export function processReturn(ret: Omit<Return, 'id' | 'return_date'>): Return {
  const returns = getReturns();
  const newReturn: Return = {
    ...ret,
    id: `ret-${generateId()}`,
    return_date: new Date().toISOString(),
  };
  returns.unshift(newReturn);
  saveReturns(returns);

  // Restock the medicine if approved
  if (newReturn.status === 'approved' && newReturn.restocked !== false) {
    const medicines = getMedicines();
    const medIdx = medicines.findIndex(m => m.id === newReturn.medicine_id);
    if (medIdx !== -1) {
      medicines[medIdx].total_stock += newReturn.quantity;
      saveMedicines(medicines);
    }
  }
  return newReturn;
}

// ============================================================
// SUPPLIER PAYMENTS & PURCHASES (Credit Management)
// ============================================================
export function getSupplierPayments(): SupplierPayment[] { return read<SupplierPayment[]>(KEYS.SUPPLIER_PAYMENTS, []); }
export function saveSupplierPayments(data: SupplierPayment[]): void { write(KEYS.SUPPLIER_PAYMENTS, data); }

export function getSupplierPurchases(): SupplierPurchase[] { return read<SupplierPurchase[]>(KEYS.SUPPLIER_PURCHASES, []); }
export function saveSupplierPurchases(data: SupplierPurchase[]): void { write(KEYS.SUPPLIER_PURCHASES, data); }

export function addSupplierPurchase(purchase: Omit<SupplierPurchase, 'id'>): SupplierPurchase {
  const purchases = getSupplierPurchases();
  const newPurchase: SupplierPurchase = { ...purchase, id: `pur-${generateId()}` };
  purchases.unshift(newPurchase);
  saveSupplierPurchases(purchases);
  return newPurchase;
}

export function addSupplierPayment(payment: Omit<SupplierPayment, 'id'>): SupplierPayment {
  const payments = getSupplierPayments();
  const newPayment: SupplierPayment = { ...payment, id: `pay-${generateId()}` };
  payments.unshift(newPayment);
  saveSupplierPayments(payments);

  // Update purchase paid amount if linked
  const purchases = getSupplierPurchases();
  const linkedPurchase = purchases.find(p =>
    p.supplier_id === payment.supplier_id && p.status !== 'paid'
  );
  if (linkedPurchase) {
    linkedPurchase.paid_amount += payment.amount;
    if (linkedPurchase.paid_amount >= linkedPurchase.total_amount) {
      linkedPurchase.status = 'paid';
    } else {
      linkedPurchase.status = 'partial';
    }
    saveSupplierPurchases(purchases);
  }
  return newPayment;
}

export function getSupplierOutstanding(supplierId: string): number {
  const purchases = getSupplierPurchases().filter(p => p.supplier_id === supplierId);
  const totalPurchases = purchases.reduce((a, p) => a + p.total_amount, 0);
  const totalPaid = purchases.reduce((a, p) => a + p.paid_amount, 0);
  return totalPurchases - totalPaid;
}

// ============================================================
// BRANCHES
// ============================================================
export function getBranches(): Branch[] { return read<Branch[]>(KEYS.BRANCHES, []); }
export function saveBranches(data: Branch[]): void { write(KEYS.BRANCHES, data); }

export function getActiveBranchId(): string | null {
  const ls = getStorage();
  if (!ls) return null;
  return ls.getItem(KEYS.ACTIVE_BRANCH);
}

export function setActiveBranchId(id: string): void {
  const ls = getStorage();
  if (!ls) return;
  ls.setItem(KEYS.ACTIVE_BRANCH, id);
}

export function getActiveBranch(): Branch | null {
  const id = getActiveBranchId();
  if (!id) return null;
  const branches = getBranches();
  return branches.find(b => b.id === id) || branches.find(b => b.is_main) || null;
}

// ============================================================
// ONLINE ORDERS
// ============================================================
export function getOnlineOrders(): OnlineOrder[] { return read<OnlineOrder[]>(KEYS.ONLINE_ORDERS, []); }
export function saveOnlineOrders(data: OnlineOrder[]): void { write(KEYS.ONLINE_ORDERS, data); }

export function createOnlineOrder(order: Omit<OnlineOrder, 'id' | 'order_number' | 'order_date'>): OnlineOrder {
  const orders = getOnlineOrders();
  const orderNum = `ORD-${Date.now().toString().slice(-6)}`;
  const newOrder: OnlineOrder = {
    ...order,
    id: `ord-${generateId()}`,
    order_number: orderNum,
    order_date: new Date().toISOString(),
  };
  orders.unshift(newOrder);
  saveOnlineOrders(orders);
  return newOrder;
}

export function updateOnlineOrderStatus(id: string, status: OnlineOrder['status']): void {
  const orders = getOnlineOrders();
  const idx = orders.findIndex(o => o.id === id);
  if (idx !== -1) {
    orders[idx].status = status;
    saveOnlineOrders(orders);
  }
}

// ============================================================
// EXPIRY ALERTS AUTOMATION
// ============================================================
export function getExpiryAlerts(): ExpiryAlert[] { return read<ExpiryAlert[]>(KEYS.EXPIRY_ALERTS, []); }
export function saveExpiryAlerts(data: ExpiryAlert[]): void { write(KEYS.EXPIRY_ALERTS, data); }

// Auto-generate expiry alerts from current inventory
export function generateExpiryAlerts(): ExpiryAlert[] {
  const inventory = getInventory();
  const alerts: ExpiryAlert[] = [];
  const now = Date.now();

  inventory.forEach(inv => {
    if (inv.quantity <= 0) return;
    const expiryTime = new Date(inv.expiry_date).getTime();
    const diff = expiryTime - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days <= 90) {
      let severity: ExpiryAlert['severity'] = 'notice';
      if (days <= 30) severity = 'critical';
      else if (days <= 60) severity = 'warning';

      alerts.push({
        id: `alert-${inv.id}`,
        medicine_id: inv.medicine_id,
        medicine_name: inv.medicine_name,
        batch_number: inv.batch_number,
        expiry_date: inv.expiry_date,
        quantity: inv.quantity,
        days_until_expiry: days,
        severity,
        value_at_risk: inv.quantity * inv.purchase_price,
        acknowledged: false,
      });
    }
  });

  // Sort by days until expiry (most urgent first)
  alerts.sort((a, b) => a.days_until_expiry - b.days_until_expiry);
  saveExpiryAlerts(alerts);
  return alerts;
}

export function acknowledgeAlert(id: string): void {
  const alerts = getExpiryAlerts();
  const idx = alerts.findIndex(a => a.id === id);
  if (idx !== -1) {
    alerts[idx].acknowledged = true;
    saveExpiryAlerts(alerts);
  }
}
