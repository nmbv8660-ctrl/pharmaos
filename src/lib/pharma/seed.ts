import type { Medicine, Supplier, Seller, Patient, Prescription, Inventory, Expense } from './types';
import medicinesData from './medicines.json';

export const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36).substr(-4);

// PRE-LOADED CATALOG — medicines (A-Z) + Personal Care products
// Only Name, Category, Manufacturer filled. Price/Stock/Expiry blank.
export const INITIAL_MEDICINES: Medicine[] = medicinesData as Medicine[];

export const INITIAL_SUPPLIERS: Supplier[] = [];
export const INITIAL_SELLERS: Seller[] = [];
export const INITIAL_PATIENTS: Patient[] = [];
export const INITIAL_PRESCRIPTIONS: Prescription[] = [];
export const INITIAL_EXPENSES: Expense[] = [];
export function generateInitialInventory(_medicines: Medicine[]): Inventory[] { return []; }
export function generateInitialSales(): any[] { return []; }
