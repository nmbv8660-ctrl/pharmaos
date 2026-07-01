import type { Medicine, Supplier, Seller, Patient, Prescription, Inventory, Expense } from './types';

export const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36).substr(-4);

// ============================================================
// EMPTY CATALOG — Store will add their own medicines via:
// 1. AI Smart Import (paste names → AI enriches)
// 2. CSV File Upload
// 3. Manual Add in Medicine Formulary
// ============================================================
export const INITIAL_MEDICINES: Medicine[] = [];

// Empty — store adds their own suppliers
export const INITIAL_SUPPLIERS: Supplier[] = [];

// Empty — store adds their own sellers
export const INITIAL_SELLERS: Seller[] = [];

// Empty
export const INITIAL_PATIENTS: Patient[] = [];
export const INITIAL_PRESCRIPTIONS: Prescription[] = [];
export const INITIAL_EXPENSES: Expense[] = [];

// Empty inventory — filled via AI Delivery Scanner
export function generateInitialInventory(_medicines: Medicine[]): Inventory[] {
  return [];
}

// No sample sales — store starts fresh
export function generateInitialSales(): any[] {
  return [];
}
