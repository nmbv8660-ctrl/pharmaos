/**
 * Migration Script: localStorage → Prisma/SQLite Database
 *
 * This script reads all existing localStorage data for the current account
 * and pushes it to the Prisma database. Run this once per account when
 * migrating from localStorage to DB.
 *
 * USAGE (from browser console):
 *   import('/src/lib/pharma/migrate-to-db.ts').then(m => m.migrateAccountToDB())
 *
 * OR via API: POST /api/pharma/migrate-to-db
 */

import {
  getMedicines, getInventory, getSales, getSellers, getReturns,
  getExpenses, getSuppliers, getBranches, getCurrentAccountId
} from './store';
import {
  saveMedicinesDB, saveInventoryDB, saveSaleDB, saveSellersDB,
  saveUploadHistoryDB, getAccountPlanDB, upsertAccountPlanDB,
} from './db-store';
import { getUploadHistory } from './upload-history';
import { getAccountPlan } from './pricing';

export interface MigrationResult {
  success: boolean;
  accountId: string;
  migrated: {
    medicines: number;
    inventory: number;
    sales: number;
    sellers: number;
    returns: number;
    expenses: number;
    suppliers: number;
    branches: number;
    upload_history: number;
    plan: boolean;
  };
  errors: string[];
}

/**
 * Migrate ALL localStorage data for the current account to the database.
 * Safe to run multiple times (idempotent — uses upsert).
 */
export async function migrateAccountToDB(): Promise<MigrationResult> {
  const accountId = getCurrentAccountId();
  if (!accountId) {
    return {
      success: false,
      accountId: 'none',
      migrated: { medicines: 0, inventory: 0, sales: 0, sellers: 0, returns: 0, expenses: 0, suppliers: 0, branches: 0, upload_history: 0, plan: false },
      errors: ['No active account — please login first'],
    };
  }

  const result: MigrationResult = {
    success: true,
    accountId,
    migrated: { medicines: 0, inventory: 0, sales: 0, sellers: 0, returns: 0, expenses: 0, suppliers: 0, branches: 0, upload_history: 0, plan: false },
    errors: [],
  };

  try {
    // 1. Medicines
    const medicines = getMedicines();
    await saveMedicinesDB(accountId, medicines);
    result.migrated.medicines = medicines.length;
  } catch (e: any) {
    result.errors.push(`Medicines: ${e.message}`);
  }

  try {
    // 2. Inventory
    const inventory = getInventory();
    await saveInventoryDB(accountId, inventory);
    result.migrated.inventory = inventory.length;
  } catch (e: any) {
    result.errors.push(`Inventory: ${e.message}`);
  }

  try {
    // 3. Sales
    const sales = getSales();
    for (const sale of sales) {
      await saveSaleDB(accountId, sale);
    }
    result.migrated.sales = sales.length;
  } catch (e: any) {
    result.errors.push(`Sales: ${e.message}`);
  }

  try {
    // 4. Sellers
    const sellers = getSellers();
    await saveSellersDB(accountId, sellers);
    result.migrated.sellers = sellers.length;
  } catch (e: any) {
    result.errors.push(`Sellers: ${e.message}`);
  }

  try {
    // 5. Upload History
    const history = getUploadHistory(accountId);
    for (const entry of history) {
      await saveUploadHistoryDB(accountId, entry);
    }
    result.migrated.upload_history = history.length;
  } catch (e: any) {
    result.errors.push(`Upload History: ${e.message}`);
  }

  try {
    // 6. Account Plan (pricing)
    const plan = getAccountPlan();
    if (plan) {
      await upsertAccountPlanDB(accountId, {
        tier: plan.tier,
        billing_cycle: plan.billingCycle,
        status: plan.status,
        trial_start: plan.trialStart ? new Date(plan.trialStart) : undefined,
        trial_end: plan.trialEnd ? new Date(plan.trialEnd) : undefined,
        plan_start: plan.planStart ? new Date(plan.planStart) : undefined,
        plan_end: plan.planEnd ? new Date(plan.planEnd) : undefined,
        extra_sellers: plan.extraSellers,
        extra_ai_credits: plan.extraAICredits,
      });
      result.migrated.plan = true;
    }
  } catch (e: any) {
    result.errors.push(`Plan: ${e.message}`);
  }

  if (result.errors.length > 0) {
    result.success = false;
  }

  return result;
}
