import type { Medicine, Supplier, Seller, Patient, Prescription, Inventory, Expense } from './types';

export const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36).substr(-4);

// PERF: medicines.json is NO LONGER statically imported here. It was causing
// the entire 10MB catalog to be bundled into the client JS. Instead, the
// catalog is now loaded on-demand via /api/medicines + IndexedDB cache.
// See store.ts → ensureCatalogLoaded() / getMedicines() for the new flow.
//
// The INITIAL_MEDICINES export is removed. Code that needs the base catalog
// should call ensureCatalogLoaded() first, then getMedicines().

export const INITIAL_SUPPLIERS: Supplier[] = [];
export const INITIAL_SELLERS: Seller[] = [];
export const INITIAL_PATIENTS: Patient[] = [];
export const INITIAL_PRESCRIPTIONS: Prescription[] = [];
export const INITIAL_EXPENSES: Expense[] = [];
export function generateInitialInventory(_medicines: Medicine[]): Inventory[] { return []; }
export function generateInitialSales(): any[] { return []; }
