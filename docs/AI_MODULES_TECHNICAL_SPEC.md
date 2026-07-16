# PharmaOS AI Modules — Comprehensive Technical Specification

**Version:** 1.0
**Date:** 2026-07-15
**Status:** Implementation Blueprint
**Architects:** Lead AI Architect + Principal Engineer + Senior Backend Dev + ML Engineer

---

## Table of Contents

1. [Unified RBAC Matrix](#1-unified-rbac-matrix)
2. [Module 1: AI Supplier Price & Deal Analysis](#2-module-1-ai-supplier-price--deal-analysis)
3. [Module 2: AI-Driven Smart Near-Expiry Liquidator (B2B Market Sync)](#3-module-2-ai-driven-smart-near-expiry-liquidator)
4. [Module 3: AI Smart Substitute Margin Switcher](#4-module-3-ai-smart-substitute-margin-switcher)
5. [Module 4: AI Smart Counter Voice-Audit](#5-module-4-ai-smart-counter-voice-audit)
6. [Unified Database Schema (Prisma)](#6-unified-database-schema-prisma)
7. [Implementation Roadmap](#7-implementation-roadmap)

---

## 1. Unified RBAC Matrix

All 4 modules enforce strict Role-Based Access Control. The existing `x-session-role`
header (injected by `src/middleware.ts`) is the source of truth for role checks.

### Role Definitions

| Role | Description | Access Level |
|------|-------------|--------------|
| `owner` | Pharmacy owner (full financial + operational access) | ALL modules |
| `manager` | Store manager (operational + limited financial) | ALL modules (except B2B encryption key rotation) |
| `seller` | Cashier/Clerk (POS-only, no financial visibility) | Module 3 (substitute view, margin masked) + Module 4 (voice-audit subject only) |
| `admin` | Platform admin (Dev John) | ALL modules (cross-account) |

### Module Access Matrix

| Module | Owner | Manager | Seller | Admin |
|--------|-------|---------|--------|-------|
| **M1: Supplier Price Analysis** | ✅ Full | ✅ Full | ❌ 403 | ✅ Full |
| **M2: Near-Expiry Liquidator** | ✅ Full + B2B keys | ✅ Full (no key rotation) | ❌ 403 | ✅ Full |
| **M3: Substitute Margin Switcher** | ✅ Raw margins + config | ✅ Raw margins + config | ✅ Masked margins (recommendation flag only) | ✅ Full |
| **M4: Voice-Audit** | ✅ Analytics + compliance scores | ✅ Analytics + compliance scores | ❌ Cannot view own audit (anti-gaming) | ✅ Full |

### Middleware Enforcement Pattern

```typescript
// src/lib/pharma/rbac-guard.ts
export function requireRole(
  req: NextRequest,
  allowedRoles: UserRole[]
): { allowed: boolean; role: string; error?: string } {
  const role = req.headers.get('x-session-role') || '';
  if (!allowedRoles.includes(role as UserRole)) {
    return {
      allowed: false,
      role,
      error: `Forbidden — this endpoint requires: ${allowedRoles.join(' or ')}. Your role: ${role || 'none'}`
    };
  }
  return { allowed: true, role };
}

// Usage in API route:
export async function POST(req: NextRequest) {
  const guard = requireRole(req, ['owner', 'manager']);
  if (!guard.allowed) {
    return NextResponse.json({ success: false, error: guard.error }, { status: 403 });
  }
  // ... handler logic
}
```

### Frontend Route Guard Pattern

```typescript
// src/components/pharma/views/ai-supplier-analysis-view.tsx
'use client';
import { useRoleGuard } from '@/lib/pharma/use-role-guard';

export function AISupplierAnalysisView() {
  const { allowed, currentRole } = useRoleGuard(['owner', 'manager']);
  if (!allowed) {
    return <AccessDenied message="Ye module sirf Owner aur Manager ke liye hai." />;
  }
  // ... component logic
}
```

---

## 2. Module 1: AI Supplier Price & Deal Analysis

### 2.1 Overview

This module ingests multi-format digital rate lists from pharma distributors, uses
AI to map inconsistent product names to a unified Master DB, calculates net effective
unit prices accounting for complex discount structures, scores expiry risk, and
auto-splits purchase orders across suppliers for maximum profit margin.

### 2.2 System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        DATA INGESTION LAYER                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐           │
│  │  Excel   │  │   CSV    │  │   PDF    │  │  JSON    │           │
│  │  Parser  │  │  Parser  │  │  Parser  │  │  Fetcher │           │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘           │
│       └──────────────┴──────────────┴──────────────┘                │
│                          ↓ Normalized JSON                          │
├─────────────────────────────────────────────────────────────────────┤
│                    ENTITY RESOLUTION ENGINE                         │
│  ┌─────────────────────────────────────────────────────┐           │
│  │  1. Preprocessing (lowercase, strip units)          │           │
│  │  2. Exact match lookup (cache)                      │           │
│  │  3. Fuzzy match (Levenshtein distance ≤ 2)          │           │
│  │  4. Vector embedding (cosine similarity ≥ 0.92)     │           │
│  │  5. LLM fallback (ZAI glm-4-flash)                  │           │
│  │  6. Unmapped → review queue                         │           │
│  └─────────────────────────────────────────────────────┘           │
│                          ↓ Product IDs                              │
├─────────────────────────────────────────────────────────────────────┤
│              NET EFFECTIVE PRICE CALCULATOR                         │
│  ┌─────────────────────────────────────────────────────┐           │
│  │  Input:  list_price, pack_size, units_per_pack,     │           │
│  │          bulk_tiers[], trade_offers[], cash_discount│           │
│  │  Output: net_effective_unit_price                   │           │
│  └─────────────────────────────────────────────────────┘           │
│                          ↓ Effective Prices                         │
├─────────────────────────────────────────────────────────────────────┤
│                EXPIRY RISK OPTIMIZER                                │
│  ┌─────────────────────────────────────────────────────┐           │
│  │  Input:  discount_pct, days_to_expiry,              │           │
│  │          monthly_sales_velocity, current_stock      │           │
│  │  Output: risk_score (0-100), recommendation         │           │
│  └─────────────────────────────────────────────────────┘           │
│                          ↓ Risk-Scored Suppliers                    │
├─────────────────────────────────────────────────────────────────────┤
│              SPLIT PO GENERATOR                                     │
│  ┌─────────────────────────────────────────────────────┐           │
│  │  1. Group items by best-margin supplier             │           │
│  │  2. Check supplier minimum order quantity           │           │
│  │  3. Generate PO per supplier                        │           │
│  │  4. Push to supplier API (if integrated)            │           │
│  └─────────────────────────────────────────────────────┘           │
│                          ↓ Split POs                                │
├─────────────────────────────────────────────────────────────────────┤
│                        OWNER REVIEW UI                              │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.3 Database Schema (Prisma)

```prisma
// Supplier Rate List ingestion records
model SupplierRateList {
  id              String   @id @default(cuid())
  account_id      String
  account         StoreAccount @relation(fields: [account_id], references: [id], onDelete: Cascade)
  supplier_id     String
  supplier_name   String
  file_name       String   // original filename
  file_format     String   // 'excel' | 'csv' | 'pdf' | 'json_api'
  file_hash       String   // SHA-256 for dedup
  status          String   @default("processing") // processing | parsed | failed
  total_items     Int      @default(0)
  mapped_items    Int      @default(0)
  unmapped_items  Int      @default(0)
  uploaded_by     String   // seller_id or 'owner'
  uploaded_at     DateTime @default(now())
  processed_at    DateTime?
  raw_file_path   String?  // S3/local path to original file
  error_log       String?  // JSON string of errors

  items           SupplierRateListItem[]

  @@index([account_id, supplier_id])
  @@index([account_id, status])
}

// Individual line items from rate list
model SupplierRateListItem {
  id              String   @id @default(cuid())
  rate_list_id    String
  rate_list       SupplierRateList @relation(fields: [rate_list_id], references: [id], onDelete: Cascade)
  account_id      String
  
  // Raw data from supplier (as-is)
  raw_name        String   // e.g., "Tab Panadol 500mg (10s)"
  raw_generic     String?
  raw_strength    String?
  raw_pack_size   String?
  raw_list_price  Float
  raw_currency    String   @default("PKR")
  
  // Discount structure (parsed from rate list)
  bulk_tiers      String?  // JSON: [{"min_qty": 50, "discount_pct": 5}, {"min_qty": 100, "discount_pct": 10}]
  trade_offers    String?  // JSON: [{"type": "buy_x_get_y", "x": 10, "y": 1}, {"type": "cash_discount", "pct": 2}]
  
  // Entity Resolution result
  resolved_product_id  String?  // FK to Medicine.id (null if unmapped)
  resolution_confidence Float?  // 0.0 - 1.0
  resolution_method    String?  // 'exact' | 'fuzzy' | 'vector' | 'llm' | 'manual'
  
  // Calculated net effective price
  net_effective_pack_price Float? // after all discounts
  net_effective_unit_price Float? // per tablet/capsule/ml
  units_per_pack          Int?   // resolved units per pack
  margin_pct              Float? // vs our current sale_price
  
  status          String   @default("pending") // pending | mapped | unmapped | manual_review
  
  @@index([rate_list_id])
  @@index([account_id, resolved_product_id])
  @@index([account_id, status])
}

// Supplier integration config (API credentials)
model SupplierIntegration {
  id              String   @id @default(cuid())
  account_id      String
  account         StoreAccount @relation(fields: [account_id], references: [id], onDelete: Cascade)
  supplier_id     String
  supplier_name   String
  integration_type String  @default("manual") // manual | api | email_parse
  api_endpoint    String?
  api_key_encrypted String? // AES-256 encrypted
  api_auth_type   String?  // bearer | basic | api_key_header
  min_order_value Float?   // minimum order value for this supplier
  min_order_qty   Int?     // minimum order quantity
  auto_po_enabled Boolean  @default(false) // if true, PO auto-submitted
  last_sync_at    DateTime?
  sync_frequency  String?  // 'daily' | 'weekly' | 'manual'
  
  @@index([account_id, supplier_id])
}

// Auto-generated split purchase orders
model SplitPurchaseOrder {
  id              String   @id @default(cuid())
  account_id      String
  account         StoreAccount @relation(fields: [account_id], references: [id], onDelete: Cascade)
  po_number       String   // e.g., SPO-2026-001
  parent_request_id String? // FK to a replenishment request (if triggered by one)
  supplier_id     String
  supplier_name   String
  supplier_integration_id String?
  
  status          String   @default("draft") // draft | pending_approval | approved | submitted | acknowledged | delivered | cancelled
  total_amount    Float
  total_items     Int
  currency        String   @default("PKR")
  
  // Margin analysis
  estimated_total_cost   Float
  estimated_total_retail Float
  estimated_total_margin Float
  margin_pct             Float
  
  po_date         DateTime @default(now())
  expected_delivery DateTime?
  submitted_at    DateTime?
  approved_by     String?  // seller_id or 'owner'
  approved_at     DateTime?
  
  items           SplitPurchaseOrderItem[]
  
  @@index([account_id, supplier_id])
  @@index([account_id, status])
  @@unique([account_id, po_number])
}

model SplitPurchaseOrderItem {
  id              String   @id @default(cuid())
  po_id           String
  po              SplitPurchaseOrder @relation(fields: [po_id], references: [id], onDelete: Cascade)
  account_id      String
  
  medicine_id     String
  medicine_name   String
  resolved_product_id String?
  
  quantity_ordered Int
  unit_price       Float    // net effective unit price
  pack_price       Float    // net effective pack price
  total_cost       Float
  
  // Why this supplier was chosen
  selected_reason  String   // JSON: {"margin_pct": 15.5, "alternatives_beaten": 3, "expiry_risk": "low"}
  
  @@index([po_id])
  @@index([account_id, medicine_id])
}
```

### 2.4 API Endpoints

| Method | Endpoint | Roles | Description |
|--------|----------|-------|-------------|
| POST | `/api/pharma/supplier-analysis/upload` | owner, manager | Upload rate list (multipart/form-data) |
| GET | `/api/pharma/supplier-analysis/rate-lists` | owner, manager | List all ingested rate lists |
| GET | `/api/pharma/supplier-analysis/rate-list/:id` | owner, manager | Get rate list detail + items |
| POST | `/api/pharma/supplier-analysis/resolve/:itemId` | owner, manager | Manually resolve unmapped item |
| POST | `/api/pharma/supplier-analysis/generate-po` | owner, manager | Generate split POs from latest rate lists |
| GET | `/api/pharma/supplier-analysis/split-pos` | owner, manager | List all split POs |
| GET | `/api/pharma/supplier-analysis/split-po/:id` | owner, manager | Get split PO detail |
| POST | `/api/pharma/supplier-analysis/split-po/:id/approve` | owner, manager | Approve split PO |
| POST | `/api/pharma/supplier-analysis/split-po/:id/submit` | owner, manager | Submit PO to supplier API |
| GET | `/api/pharma/supplier-analysis/integrations` | owner, manager | List supplier integrations |
| POST | `/api/pharma/supplier-analysis/integrations` | owner | Add supplier integration (owner-only for API keys) |

### 2.5 Core Algorithms

#### 2.5.1 Entity Resolution Engine (AI Mapping)

```typescript
// src/lib/pharma/entity-resolver.ts

interface ResolutionResult {
  productId: string | null;
  confidence: number;
  method: 'exact' | 'fuzzy' | 'vector' | 'llm' | 'none';
}

/**
 * Multi-stage entity resolution:
 * Stage 1: Exact match (normalized string compare) — O(1) hash lookup
 * Stage 2: Fuzzy match (Levenshtein distance ≤ 2) — O(n) but fast
 * Stage 3: Vector embedding (cosine similarity ≥ 0.92) — O(n) with ANN index
 * Stage 4: LLM fallback (ZAI glm-4-flash) — slow but handles edge cases
 * Stage 5: Unmapped → manual review queue
 */
async function resolveProduct(
  rawName: string,
  rawGeneric?: string,
  rawStrength?: string,
  accountMedicines: Medicine[]
): Promise<ResolutionResult> {
  // STAGE 1: Exact match (normalized)
  const normalized = normalizeName(rawName, rawGeneric, rawStrength);
  // normalizeName: lowercase, remove "tab/tab./tablet/cap/capsule/syr/inj",
  // remove punctuation, collapse spaces, reorder tokens
  const exactMatch = accountMedicines.find(m => 
    normalizeName(m.name, m.generic_name, m.strength) === normalized
  );
  if (exactMatch) {
    return { productId: exactMatch.id, confidence: 1.0, method: 'exact' };
  }

  // STAGE 2: Fuzzy match (Levenshtein distance)
  const fuzzyCandidates = accountMedicines
    .map(m => ({
      med: m,
      distance: levenshtein(normalized, normalizeName(m.name, m.generic_name, m.strength))
    }))
    .filter(c => c.distance <= 2)
    .sort((a, b) => a.distance - b.distance);
  if (fuzzyCandidates.length > 0) {
    const best = fuzzyCandidates[0];
    const confidence = 1 - (best.distance / Math.max(normalized.length, 10));
    return { productId: best.med.id, confidence, method: 'fuzzy' };
  }

  // STAGE 3: Vector embedding (cosine similarity)
  // Pre-compute embeddings for all medicines on first run, cache in DB
  const rawEmbedding = await getEmbedding(normalized); // ZAI embedding API
  const vectorCandidates = accountMedicines
    .map(m => ({
      med: m,
      similarity: cosineSimilarity(rawEmbedding, m.embedding_cache || [])
    }))
    .filter(c => c.similarity >= 0.92)
    .sort((a, b) => b.similarity - a.similarity);
  if (vectorCandidates.length > 0) {
    return { 
      productId: vectorCandidates[0].med.id, 
      confidence: vectorCandidates[0].similarity, 
      method: 'vector' 
    };
  }

  // STAGE 4: LLM fallback (ZAI glm-4-flash, 8s timeout)
  try {
    const llmResult = await callZAIWithTimeout({
      messages: [{
        role: 'user',
        content: `Map this supplier product name to one of our medicines.
                  Supplier name: "${rawName}" (generic: ${rawGeneric}, strength: ${rawStrength})
                  Our medicines: ${accountMedicines.slice(0, 50).map(m => 
                    `${m.id}: ${m.name} (${m.generic_name} ${m.strength})`).join('; ')}
                  Return ONLY the medicine ID, or "UNMAPPED" if no match.`
      }]
    }, 8000);
    if (llmResult && llmResult !== 'UNMAPPED') {
      return { productId: llmResult, confidence: 0.85, method: 'llm' };
    }
  } catch { /* timeout — fall through */ }

  // STAGE 5: Unmapped
  return { productId: null, confidence: 0, method: 'none' };
}

function normalizeName(name: string, generic?: string, strength?: string): string {
  let s = (name || '').toLowerCase();
  // Remove common abbreviations
  s = s.replace(/\b(tab|tablet|tab\.|cap|capsule|syr|syrup|inj|injection|drop|drops|cream|oint|ointment)\b/g, '');
  // Remove punctuation
  s = s.replace(/[^\w\s]/g, ' ');
  // Collapse spaces
  s = s.replace(/\s+/g, ' ').trim();
  // Append generic + strength for better matching
  if (generic) s += ' ' + generic.toLowerCase();
  if (strength) s += ' ' + strength.toLowerCase();
  // Sort tokens to handle word-order differences
  return s.split(' ').sort().join(' ');
}
```

#### 2.5.2 Net Effective Unit Price Calculation

```typescript
// src/lib/pharma/price-calculator.ts

interface DiscountStructure {
  list_price: number;          // catalog price per pack
  pack_size: number;           // units per pack (e.g., 10 tablets)
  bulk_tiers?: Array<{         // volume-based percentage discounts
    min_qty: number;           // minimum packs to qualify
    discount_pct: number;      // e.g., 5 means 5% off
  }>;
  trade_offers?: Array<{       // buy-X-get-Y type offers
    type: 'buy_x_get_y' | 'cash_discount' | 'free_goods';
    x?: number;                // buy X packs
    y?: number;                // get Y packs free
    pct?: number;              // cash discount percentage
  }>;
  order_qty?: number;          // intended order quantity (for bulk tier calc)
}

/**
 * Calculates the net effective price PER UNIT (tablet/capsule/ml)
 * accounting for all discount layers.
 *
 * Algorithm:
 * 1. Start with list price per pack
 * 2. Apply highest applicable bulk tier discount
 * 3. Apply cash discount (if any)
 * 4. Calculate effective packs received (including free goods from trade offers)
 * 5. Net effective pack price = (total cost after discounts) / effective packs
 * 6. Net effective unit price = net effective pack price / pack_size
 *
 * Example:
 *   list_price = 100 PKR/pack, pack_size = 10 tablets
 *   bulk_tiers: [{min_qty: 50, discount_pct: 10}]
 *   trade_offers: [{type: 'buy_x_get_y', x: 10, y: 1}]
 *   order_qty = 55 packs
 *
 * Step 1: list total = 55 × 100 = 5,500 PKR
 * Step 2: 10% bulk discount → 5,500 × 0.90 = 4,950 PKR
 * Step 3: (no cash discount) → 4,950 PKR
 * Step 4: free packs = floor(55 / 10) × 1 = 5 free packs → 60 effective packs
 * Step 5: net effective pack price = 4,950 / 60 = 82.50 PKR/pack
 * Step 6: net effective unit price = 82.50 / 10 = 8.25 PKR/tablet
 */
function calculateNetEffectiveUnitPrice(d: DiscountStructure): {
  net_pack_price: number;
  net_unit_price: number;
  effective_packs: number;
  total_cost: number;
  savings_pct: number;
} {
  const orderQty = d.order_qty || 1;
  
  // Step 1: List total
  const listTotal = d.list_price * orderQty;
  
  // Step 2: Best bulk tier discount
  let bulkDiscountPct = 0;
  if (d.bulk_tiers && d.bulk_tiers.length > 0) {
    const applicableTiers = d.bulk_tiers
      .filter(t => orderQty >= t.min_qty)
      .sort((a, b) => b.discount_pct - a.discount_pct);
    if (applicableTiers.length > 0) {
      bulkDiscountPct = applicableTiers[0].discount_pct;
    }
  }
  const afterBulk = listTotal * (1 - bulkDiscountPct / 100);
  
  // Step 3: Cash discount (stacks with bulk)
  let cashDiscountPct = 0;
  if (d.trade_offers) {
    const cashOffer = d.trade_offers.find(t => t.type === 'cash_discount');
    if (cashOffer && cashOffer.pct) cashDiscountPct = cashOffer.pct;
  }
  const afterCash = afterBulk * (1 - cashDiscountPct / 100);
  const totalCost = afterCash;
  
  // Step 4: Calculate effective packs (including free goods)
  let freePacks = 0;
  if (d.trade_offers) {
    const buyGetOffer = d.trade_offers.find(t => t.type === 'buy_x_get_y');
    if (buyGetOffer && buyGetOffer.x && buyGetOffer.y) {
      freePacks = Math.floor(orderQty / buyGetOffer.x) * buyGetOffer.y;
    }
    const freeGoodsOffer = d.trade_offers.find(t => t.type === 'free_goods');
    if (freeGoodsOffer && freeGoodsOffer.y) {
      freePacks += freeGoodsOffer.y;
    }
  }
  const effectivePacks = orderQty + freePacks;
  
  // Step 5: Net effective pack price
  const netPackPrice = effectivePacks > 0 ? totalCost / effectivePacks : d.list_price;
  
  // Step 6: Net effective unit price
  const packSize = d.pack_size || 1;
  const netUnitPrice = netPackPrice / packSize;
  
  // Savings percentage vs list price
  const listUnitPrice = d.list_price / packSize;
  const savingsPct = listUnitPrice > 0 
    ? ((listUnitPrice - netUnitPrice) / listUnitPrice) * 100 
    : 0;
  
  return {
    net_pack_price: Math.round(netPackPrice * 100) / 100,
    net_unit_price: Math.round(netUnitPrice * 100) / 100,
    effective_packs: effectivePacks,
    total_cost: Math.round(totalCost * 100) / 100,
    savings_pct: Math.round(savingsPct * 100) / 100,
  };
}
```

#### 2.5.3 Expiry Risk Optimization Algorithm

```typescript
// src/lib/pharma/expiry-risk-optimizer.ts

interface ExpiryRiskInput {
  supplier_discount_pct: number;   // e.g., 25 (25% off normal price)
  days_to_expiry: number;          // e.g., 180 (6 months)
  monthly_sales_velocity: number;  // units sold per month (from sales history)
  current_stock: number;           // current stock in units
  order_quantity: number;          // proposed order quantity in units
}

interface ExpiryRiskResult {
  risk_score: number;              // 0-100 (higher = more risky)
  recommendation: 'buy' | 'caution' | 'avoid';
  projected_sell_through_days: number;
  will_expire_before_sellout: boolean;
  reason: string;
}

/**
 * Risk Scoring Algorithm:
 *
 * 1. Calculate projected sell-through time:
 *    projected_days = (current_stock + order_quantity) / (monthly_sales_velocity / 30)
 *
 * 2. If projected_days > days_to_expiry → WILL EXPIRE
 *    risk_score = 100 (max risk)
 *
 * 3. Otherwise, risk_score = weighted combination of:
 *    a. Expiry proximity (40% weight): (180 - days_to_expiry) / 180 * 100
 *       (closer to expiry = higher risk)
 *    b. Stock-to-velocity ratio (40% weight):
 *       stock_months = (current_stock + order_quantity) / monthly_sales_velocity
 *       ratio_score = min(100, stock_months / 6 * 100)
 *       (more than 6 months of stock = full risk)
 *    c. Discount temptation (20% weight):
 *       discount_score = min(100, supplier_discount_pct * 2)
 *       (higher discount = more temptation but also more risk if expiry near)
 *
 * 4. Recommendation thresholds:
 *    risk_score < 30  → 'buy' (good deal, low risk)
 *    risk_score 30-60 → 'caution' (buy reduced quantity)
 *    risk_score > 60  → 'avoid' (will likely expire)
 */
function calculateExpiryRisk(input: ExpiryRiskInput): ExpiryRiskResult {
  const { 
    supplier_discount_pct, 
    days_to_expiry, 
    monthly_sales_velocity, 
    current_stock, 
    order_quantity 
  } = input;
  
  // Step 1: Projected sell-through time
  const totalStock = current_stock + order_quantity;
  const dailyVelocity = monthly_sales_velocity / 30;
  const projectedSellThroughDays = dailyVelocity > 0 
    ? totalStock / dailyVelocity 
    : Infinity;
  
  // Step 2: Will it expire before sellout?
  const willExpire = projectedSellThroughDays > days_to_expiry;
  if (willExpire) {
    const surplusUnits = Math.ceil(
      totalStock - (dailyVelocity * days_to_expiry)
    );
    return {
      risk_score: 100,
      recommendation: 'avoid',
      projected_sell_through_days: Math.round(projectedSellThroughDays),
      will_expire_before_sellout: true,
      reason: `Will expire in ${days_to_expiry}d but stock lasts ${Math.round(projectedSellThroughDays)}d. Surplus: ${surplusUnits} units will expire.`
    };
  }
  
  // Step 3: Weighted risk score
  // 3a: Expiry proximity (40% weight)
  const expiryProximityScore = Math.max(0, (180 - days_to_expiry) / 180 * 100);
  
  // 3b: Stock-to-velocity ratio (40% weight)
  const stockMonths = dailyVelocity > 0 ? totalStock / monthly_sales_velocity : 99;
  const ratioScore = Math.min(100, (stockMonths / 6) * 100);
  
  // 3c: Discount temptation (20% weight) — high discount + near expiry = trap
  const discountScore = Math.min(100, supplier_discount_pct * 2);
  
  const riskScore = Math.round(
    expiryProximityScore * 0.40 + 
    ratioScore * 0.40 + 
    discountScore * 0.20
  );
  
  // Step 4: Recommendation
  let recommendation: 'buy' | 'caution' | 'avoid';
  let reason: string;
  if (riskScore < 30) {
    recommendation = 'buy';
    reason = `Good deal — ${supplier_discount_pct}% discount, ${days_to_expiry}d expiry, sells in ${Math.round(projectedSellThroughDays)}d. Low risk.`;
  } else if (riskScore <= 60) {
    recommendation = 'caution';
    // Suggest reduced quantity (50% of proposed)
    const safeQty = Math.ceil(order_quantity * 0.5);
    reason = `Moderate risk (score ${riskScore}). Suggest reduced quantity: ${safeQty} units instead of ${order_quantity}.`;
  } else {
    recommendation = 'avoid';
    reason = `High risk (score ${riskScore}). Discount tempting but ${days_to_expiry}d expiry with only ${monthly_sales_velocity}/mo velocity. Likely surplus.`;
  }
  
  return {
    risk_score: riskScore,
    recommendation,
    projected_sell_through_days: Math.round(projectedSellThroughDays),
    will_expire_before_sellout: false,
    reason,
  };
}
```

#### 2.5.4 Automated Split Purchase Order Generator

```typescript
// src/lib/pharma/split-po-generator.ts

/**
 * Split PO Algorithm:
 * 
 * Input: replenishment_request = [{ medicine_id, quantity_needed }]
 * 
 * 1. For each medicine, fetch ALL supplier prices (from latest rate lists)
 * 2. For each supplier price, calculate:
 *    a. net_effective_unit_price (using price calculator)
 *    b. expiry_risk_score (using risk optimizer)
 *    c. margin_pct = (our_sale_price - net_effective_unit_price) / our_sale_price * 100
 * 3. Rank suppliers for each medicine by:
 *    score = margin_pct * (1 - risk_score/100) * (1 - resolution_confidence_penalty)
 *    (higher margin = better, lower risk = better, high confidence = better)
 * 4. Filter out suppliers with:
 *    - risk_score === 100 (will expire)
 *    - margin_pct < 0 (selling at loss)
 *    - resolution_confidence < 0.7 (uncertain mapping)
 * 5. Group items by best supplier → create one PO per supplier
 * 6. Check supplier minimum order value/quantity — merge or split
 * 7. Return array of SplitPurchaseOrder drafts for owner review
 */
async function generateSplitPOs(
  accountId: string,
  replenishmentRequest: Array<{ medicine_id: string; quantity_needed: number }>
): Promise<SplitPODraft[]> {
  const poDrafts: Map<string, SplitPODraft> = new Map(); // supplier_id → draft
  
  for (const item of replenishmentRequest) {
    // Fetch all supplier prices for this medicine
    const supplierPrices = await db.supplierRateListItem.findMany({
      where: {
        account_id: accountId,
        resolved_product_id: item.medicine_id,
        status: 'mapped',
      },
      include: { rate_list: true },
    });
    
    // Score each supplier
    const scored = supplierPrices.map(sp => {
      const medicine = getMedicine(item.medicine_id);
      const priceCalc = calculateNetEffectiveUnitPrice({
        list_price: sp.net_effective_pack_price || sp.raw_list_price,
        pack_size: sp.units_per_pack || medicine?.pack_size || 1,
        order_qty: item.quantity_needed,
      });
      
      const riskScore = sp.rate_list.expiry_date 
        ? calculateExpiryRisk({
            supplier_discount_pct: sp.margin_pct || 0,
            days_to_expiry: Math.ceil(
              (new Date(sp.rate_list.expiry_date).getTime() - Date.now()) / 86400000
            ),
            monthly_sales_velocity: getMonthlyVelocity(item.medicine_id),
            current_stock: medicine?.total_stock || 0,
            order_quantity: item.quantity_needed,
          }).risk_score
        : 0;
      
      const marginPct = medicine?.sale_price 
        ? ((medicine.sale_price - priceCalc.net_unit_price) / medicine.sale_price) * 100
        : 0;
      
      const score = marginPct * (1 - riskScore / 100) * (sp.resolution_confidence || 0.5);
      
      return { sp, priceCalc, riskScore, marginPct, score };
    });
    
    // Filter and sort
    const valid = scored
      .filter(s => s.riskScore < 100 && s.marginPct > 0 && (s.sp.resolution_confidence || 0) >= 0.7)
      .sort((a, b) => b.score - a.score);
    
    if (valid.length === 0) continue; // no valid supplier
    
    const best = valid[0];
    const supplierId = best.sp.rate_list.supplier_id;
    
    // Add to supplier's PO draft
    if (!poDrafts.has(supplierId)) {
      poDrafts.set(supplierId, {
        supplier_id: supplierId,
        supplier_name: best.sp.rate_list.supplier_name,
        items: [],
        total_cost: 0,
        total_retail: 0,
      });
    }
    
    const draft = poDrafts.get(supplierId)!;
    const itemCost = best.priceCalc.net_unit_price * item.quantity_needed * (best.sp.units_per_pack || 1);
    const itemRetail = (getMedicine(item.medicine_id)?.sale_price || 0) * item.quantity_needed;
    
    draft.items.push({
      medicine_id: item.medicine_id,
      medicine_name: getMedicine(item.medicine_id)?.name || 'Unknown',
      quantity_ordered: item.quantity_needed,
      unit_price: best.priceCalc.net_unit_price,
      pack_price: best.priceCalc.net_pack_price,
      total_cost: itemCost,
      selected_reason: JSON.stringify({
        margin_pct: best.marginPct,
        risk_score: best.riskScore,
        alternatives_beaten: valid.length - 1,
        confidence: best.sp.resolution_confidence,
      }),
    });
    
    draft.total_cost += itemCost;
    draft.total_retail += itemRetail;
  }
  
  // Convert to array, check minimum order values
  const result: SplitPODraft[] = [];
  for (const draft of poDrafts.values()) {
    const integration = await db.supplierIntegration.findFirst({
      where: { account_id: accountId, supplier_id: draft.supplier_id }
    });
    
    // Check minimum order value
    if (integration?.min_order_value && draft.total_cost < integration.min_order_value) {
      // Merge with another small PO or skip
      // (simplified — real implementation would try merging)
      continue;
    }
    
    draft.margin_pct = draft.total_retail > 0 
      ? ((draft.total_retail - draft.total_cost) / draft.total_retail) * 100 
      : 0;
    
    result.push(draft);
  }
  
  return result.sort((a, b) => b.margin_pct - a.margin_pct);
}
```

### 2.6 Data Ingestion Pipeline (ETL)

```typescript
// src/app/api/pharma/supplier-analysis/upload/route.ts

export async function POST(req: NextRequest) {
  // RBAC
  const guard = requireRole(req, ['owner', 'manager']);
  if (!guard.allowed) return NextResponse.json({ error: guard.error }, { status: 403 });
  
  const formData = await req.formData();
  const file = formData.get('file') as File;
  const supplierId = formData.get('supplier_id') as string;
  const accountId = req.headers.get('x-session-account-id')!;
  
  // Step 1: Save file + create rate list record
  const fileHash = crypto.createHash('sha256').update(await file.text()).digest('hex');
  const rateList = await db.supplierRateList.create({
    data: {
      account_id: accountId,
      supplier_id: supplierId,
      supplier_name: supplierId, // resolve from DB
      file_name: file.name,
      file_format: detectFormat(file.name),
      file_hash: fileHash,
      status: 'processing',
      uploaded_by: guard.role,
    }
  });
  
  // Step 2: Parse file (async — don't block response)
  parseRateListAsync(rateList.id, file, accountId).catch(err => {
    console.error('Rate list parse failed:', err);
  });
  
  return NextResponse.json({ success: true, rate_list_id: rateList.id, status: 'processing' });
}

async function parseRateListAsync(rateListId: string, file: File, accountId: string) {
  try {
    const ext = file.name.split('.').pop()?.toLowerCase();
    let rawItems: any[] = [];
    
    // ETL: Extract
    if (ext === 'xlsx' || ext === 'xls') {
      rawItems = await parseExcel(file);
    } else if (ext === 'csv') {
      rawItems = await parseCSV(file);
    } else if (ext === 'pdf') {
      rawItems = await parsePDF(file); // uses pdf-parse + table extraction
    } else if (ext === 'json') {
      rawItems = JSON.parse(await file.text());
    }
    
    // ETL: Transform (normalize fields)
    const transformed = rawItems.map(item => ({
      raw_name: item.name || item.product_name || item.item,
      raw_generic: item.generic || item.generic_name,
      raw_strength: item.strength || item.mg,
      raw_pack_size: item.pack || item.pack_size,
      raw_list_price: parseFloat(item.price || item.rate || item.mrp),
      bulk_tiers: parseBulkTiers(item.discount || item.scheme),
      trade_offers: parseTradeOffers(item.offer || item.scheme),
    }));
    
    // ETL: Load + Entity Resolution (parallelized)
    const accountMedicines = getMedicines();
    const resolved = await Promise.all(
      transformed.map(async item => {
        const resolution = await resolveProduct(
          item.raw_name, item.raw_generic, item.raw_strength, accountMedicines
        );
        
        // Calculate net effective price
        const priceCalc = resolution.productId 
          ? calculateNetEffectiveUnitPrice({
              list_price: item.raw_list_price,
              pack_size: accountMedicines.find(m => m.id === resolution.productId)?.pack_size || 1,
            })
          : null;
        
        return { ...item, resolution, priceCalc };
      })
    );
    
    // Bulk insert
    await db.supplierRateListItem.createMany({
      data: resolved.map(r => ({
        rate_list_id: rateListId,
        account_id: accountId,
        raw_name: r.raw_name,
        raw_generic: r.raw_generic,
        raw_strength: r.raw_strength,
        raw_pack_size: r.raw_pack_size,
        raw_list_price: r.raw_list_price,
        bulk_tiers: r.bulk_tiers ? JSON.stringify(r.bulk_tiers) : null,
        trade_offers: r.trade_offers ? JSON.stringify(r.trade_offers) : null,
        resolved_product_id: r.resolution.productId,
        resolution_confidence: r.resolution.confidence,
        resolution_method: r.resolution.method,
        net_effective_pack_price: r.priceCalc?.net_pack_price,
        net_effective_unit_price: r.priceCalc?.net_unit_price,
        units_per_pack: accountMedicines.find(m => m.id === r.resolution.productId)?.pack_size,
        status: r.resolution.productId ? 'mapped' : 'unmapped',
      }))
    });
    
    // Update rate list status
    await db.supplierRateList.update({
      where: { id: rateListId },
      data: {
        status: 'parsed',
        total_items: resolved.length,
        mapped_items: resolved.filter(r => r.resolution.productId).length,
        unmapped_items: resolved.filter(r => !r.resolution.productId).length,
        processed_at: new Date(),
      }
    });
  } catch (error: any) {
    await db.supplierRateList.update({
      where: { id: rateListId },
      data: { status: 'failed', error_log: error.message }
    });
  }
}
```

---

## 3. Module 2: AI-Driven Smart Near-Expiry Liquidator (B2B Market Sync)

### 3.1 Overview

This module identifies surplus near-expiry stock (4-6 months remaining), attempts
internal rebalancing across sister branches, and if no internal demand exists,
syncs the surplus to an external B2B pharmacy marketplace with dynamic markdown
pricing. All B2B price negotiation packets are end-to-end encrypted.

### 3.2 System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                   DAILY CRON JOB (Vercel Cron)                      │
│  Runs at 2:00 AM daily → scans inventory for expiry 4-6 months      │
└───────────────────────────┬─────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│              PREDICTIVE INVENTORY SCANNER                           │
│  1. Query batches WHERE expiry BETWEEN 120 AND 180 days             │
│  2. For each batch: calculate surplus = stock - (velocity × months) │
│  3. Flag batches with surplus > 0 as "Surplus At Risk"             │
└───────────────────────────┬─────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│              MULTI-BRANCH REBALANCING ENGINE                        │
│  1. Check sister branches for same product_id                       │
│  2. If sister branch has HIGH velocity + LOW stock → transfer       │
│  3. Generate Internal Stock Transfer Request                        │
│  4. If no sister branch needs it → go to B2B                        │
└───────────────────────────┬─────────────────────────────────────────┘
                            ↓ (no internal demand)
┌─────────────────────────────────────────────────────────────────────┐
│              DYNAMIC MARKDOWN ENGINE                                │
│  1. Calculate asking price = cost × (1 - markdown_pct)              │
│  2. markdown_pct = linear_decay(days_to_expiry)                     │
│     180 days → 10% markdown                                        │
│     120 days → 30% markdown                                        │
│  3. Generate encrypted trade offer payload                          │
└───────────────────────────┬─────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│              B2B API SYNCHRONIZATION LAYER                          │
│  1. Encrypt payload (AES-256-GCM)                                  │
│  2. POST to B2B marketplace API (anonymous listing)                │
│  3. Listen for purchase offers via webhook                         │
│  4. Notify Owner via WhatsApp Business API                         │
└─────────────────────────────────────────────────────────────────────┘
```

### 3.3 Database Schema

```prisma
// Near-expiry surplus flags
model ExpirySurplusFlag {
  id              String   @id @default(cuid())
  account_id      String
  account         StoreAccount @relation(fields: [account_id], references: [id], onDelete: Cascade)
  
  inventory_id    String   // FK to Inventory batch
  medicine_id     String
  medicine_name   String
  batch_number    String
  expiry_date     DateTime
  
  current_stock   Int      // units in stock
  monthly_velocity Float   // units/month (at time of flagging)
  surplus_units   Int      // stock - (velocity × months_to_expiry)
  surplus_value   Float    // surplus_units × cost_price
  
  days_to_expiry  Int      // calculated at flag time
  
  status          String   @default("flagged") 
  // flagged → internal_transfer_initiated → b2b_listed → sold → expired → written_off
  
  // Internal transfer attempt
  internal_transfer_id  String? // FK to InternalStockTransfer
  
  // B2B listing
  b2b_listing_id        String? // FK to B2BListing
  b2b_asking_price      Float?  // calculated asking price
  b2b_markdown_pct      Float?  // applied markdown percentage
  
  flagged_at     DateTime @default(now())
  resolved_at    DateTime?
  resolution     String?  // 'internal_transfer' | 'b2b_sold' | 'expired' | 'written_off'
  
  @@index([account_id, status])
  @@index([account_id, expiry_date])
}

// Internal stock transfer between branches
model InternalStockTransfer {
  id              String   @id @default(cuid())
  account_id      String   // parent account (multi-branch owner)
  
  from_branch_id  String
  to_branch_id    String
  from_branch_name String
  to_branch_name  String
  
  medicine_id     String
  medicine_name   String
  batch_number    String
  expiry_date     DateTime
  
  quantity_transferred Int
  unit_cost       Float
  total_value     Float
  
  status          String   @default("draft") 
  // draft → pending_approval → approved → shipped → received → cancelled
  
  initiated_by    String   // 'system' (auto) or seller_id
  approved_by     String?
  
  transfer_reason String?  // 'expiry_surplus' | 'stockout' | 'manual'
  
  created_at      DateTime @default(now())
  approved_at     DateTime?
  shipped_at      DateTime?
  received_at     DateTime?
  
  @@index([account_id, status])
  @@index([from_branch_id])
  @@index([to_branch_id])
}

// B2B marketplace listing (encrypted)
model B2BListing {
  id              String   @id @default(cuid())
  account_id      String
  account         StoreAccount @relation(fields: [account_id], references: [id], onDelete: Cascade)
  
  listing_id      String   @unique // anonymous ID for B2B marketplace
  
  medicine_name_anonymized String // e.g., "Paracetamol 500mg (10s)" — no brand
  batch_number    String
  expiry_date     DateTime
  days_to_expiry  Int
  
  quantity_available Int
  asking_price    Float    // per pack
  original_cost   Float    // encrypted (owner-only)
  markdown_pct    Float    // 10-30%
  
  // Encryption
  price_packet_encrypted String // AES-256-GCM encrypted JSON with full pricing
  encryption_key_id String // which key version was used
  
  status          String   @default("active") 
  // active → offer_received → accepted → shipped → completed → expired → withdrawn
  
  // WhatsApp notification
  whatsapp_notified Boolean @default(false)
  whatsapp_message_id String?
  
  // Offers from other pharmacies
  offers          B2BOffer[]
  
  listed_at       DateTime @default(now())
  expires_at      DateTime // listing expiry (before product expiry)
  resolved_at     DateTime?
  
  @@index([account_id, status])
  @@index([listing_id])
}

model B2BOffer {
  id              String   @id @default(cuid())
  listing_id      String
  listing         B2BListing @relation(fields: [listing_id], references: [id], onDelete: Cascade)
  
  buyer_anonymous_id String // hashed buyer ID from marketplace
  offer_price     Float
  offer_quantity  Int
  offer_message_encrypted String? // encrypted counter-offer message
  
  status          String   @default('pending') // pending → accepted → rejected → expired
  
  created_at      DateTime @default(now())
  responded_at    DateTime?
  
  @@index([listing_id, status])
}
```

### 3.4 API Endpoints

| Method | Endpoint | Roles | Description |
|--------|----------|-------|-------------|
| POST | `/api/pharma/expiry-liquidator/scan` | owner, manager | Manually trigger scan (cron also calls this) |
| GET | `/api/pharma/expiry-liquidator/flags` | owner, manager | List surplus flags |
| GET | `/api/pharma/expiry-liquidator/flag/:id` | owner, manager | Flag detail |
| POST | `/api/pharma/expiry-liquidator/flag/:id/internal-transfer` | owner, manager | Initiate internal transfer |
| POST | `/api/pharma/expiry-liquidator/flag/:id/list-b2b` | owner, manager | List on B2B marketplace |
| GET | `/api/pharma/expiry-liquidator/b2b-listings` | owner, manager | List B2B listings |
| GET | `/api/pharma/expiry-liquidator/b2b-listing/:id/offers` | owner, manager | Get offers for a listing |
| POST | `/api/pharma/expiry-liquidator/b2b-listing/:id/accept-offer` | owner, manager | Accept an offer |
| POST | `/api/pharma/expiry-liquidator/b2b-webhook` | system | Webhook receiver for B2B marketplace |
| POST | `/api/pharma/expiry-liquidator/whatsapp-notify` | owner, manager | Send WhatsApp notification |
| GET | `/api/pharma/expiry-liquidator/transfers` | owner, manager | List internal transfers |
| POST | `/api/pharma/expiry-liquidator/transfers/:id/approve` | owner, manager | Approve internal transfer |
| POST | `/api/pharma/expiry-liquidator/transfers/:id/receive` | owner, manager | Mark transfer received |

### 3.5 Core Algorithms

#### 3.5.1 Predictive Inventory Scanner (Cron Job)

```typescript
// src/app/api/cron/expiry-scan/route.ts
// Vercel Cron: runs daily at 2:00 AM
// Config: vercel.json → "crons": [{ "path": "/api/cron/expiry-scan", "schedule": "0 2 * * *" }]

export const maxDuration = 60; // 60s for Vercel Pro

export async function GET(req: NextRequest) {
  // Verify cron secret
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Scan ALL accounts (this is a platform-level cron)
  const accounts = await db.storeAccount.findMany({ where: { is_dev_account: { not: true } } });
  
  for (const account of accounts) {
    await scanAccountForExpirySurplus(account.id);
  }
  
  return NextResponse.json({ success: true, accounts_scanned: accounts.length });
}

async function scanAccountForExpirySurplus(accountId: string) {
  // SQL Query: find batches with 4-6 months expiry
  // SELECT * FROM inventory 
  // WHERE account_id = ? 
  //   AND expiry_date BETWEEN NOW() + INTERVAL '120 days' AND NOW() + INTERVAL '180 days'
  //   AND quantity > 0
  
  const fourMonthsFromNow = new Date(Date.now() + 120 * 86400000);
  const sixMonthsFromNow = new Date(Date.now() + 180 * 86400000);
  
  const batches = await db.inventory.findMany({
    where: {
      account_id: accountId,
      expiry_date: { gte: fourMonthsFromNow.toISOString(), lte: sixMonthsFromNow.toISOString() },
      quantity: { gt: 0 },
    }
  });
  
  for (const batch of batches) {
    // Calculate monthly sales velocity for this medicine
    const monthlyVelocity = await calculateMonthlyVelocity(accountId, batch.medicine_id);
    
    // Calculate surplus
    const daysToExpiry = Math.ceil(
      (new Date(batch.expiry_date).getTime() - Date.now()) / 86400000
    );
    const monthsToExpiry = daysToExpiry / 30;
    const projectedSellthrough = monthlyVelocity * monthsToExpiry;
    const surplusUnits = Math.max(0, batch.quantity - projectedSellthrough);
    
    if (surplusUnits > 0) {
      // Check if already flagged (avoid duplicates)
      const existing = await db.expirySurplusFlag.findFirst({
        where: { 
          account_id: accountId, 
          inventory_id: batch.id, 
          status: 'flagged' 
        }
      });
      if (existing) continue;
      
      // Create flag
      await db.expirySurplusFlag.create({
        data: {
          account_id: accountId,
          inventory_id: batch.id,
          medicine_id: batch.medicine_id,
          medicine_name: batch.medicine_name,
          batch_number: batch.batch_number || '',
          expiry_date: new Date(batch.expiry_date),
          current_stock: batch.quantity,
          monthly_velocity: monthlyVelocity,
          surplus_units: surplusUnits,
          surplus_value: surplusUnits * (batch.purchase_price || 0),
          days_to_expiry: daysToExpiry,
        }
      });
      
      // Attempt auto-rebalancing (Step 2)
      await attemptInternalRebalancing(accountId, batch, surplusUnits);
    }
  }
}

async function calculateMonthlyVelocity(accountId: string, medicineId: string): Promise<number> {
  // Moving average of last 90 days sales
  const ninetyDaysAgo = new Date(Date.now() - 90 * 86400000);
  
  const sales = await db.sale.findMany({
    where: {
      account_id: accountId,
      sale_date: { gte: ninetyDaysAgo },
    },
    select: { items: true }
  });
  
  let totalQty = 0;
  for (const sale of sales) {
    const items = typeof sale.items === 'string' ? JSON.parse(sale.items) : sale.items;
    for (const item of items) {
      if (item.medicine_id === medicineId) {
        totalQty += item.quantity;
      }
    }
  }
  
  // Monthly average = (90-day total / 90) × 30
  return (totalQty / 90) * 30;
}
```

#### 3.5.2 Multi-Branch Inter-Intranet Rebalancing

```typescript
// src/lib/pharma/expiry-liquidator/rebalancer.ts

/**
 * For each surplus flag:
 * 1. Find all sister branches (same parent account)
 * 2. For each sister branch, check if they sell this medicine:
 *    a. Query their sales velocity (last 90 days)
 *    b. Query their current stock
 *    c. If velocity > 0 AND stock < 1 month supply → they need it
 * 3. If a sister branch needs it, auto-generate Internal Stock Transfer Request
 * 4. Notify both branches' owners for approval
 */
async function attemptInternalRebalancing(
  accountId: string,
  surplusBatch: Inventory,
  surplusUnits: number
) {
  // Find sister branches
  const branches = await db.branch.findMany({
    where: { account_id: accountId, is_active: true }
  });
  
  if (branches.length <= 1) return; // single branch, no rebalancing possible
  
  const currentBranch = branches.find(b => b.id === surplusBatch.branch_id);
  if (!currentBranch) return;
  
  for (const sisterBranch of branches) {
    if (sisterBranch.id === surplusBatch.branch_id) continue;
    
    // Check sister branch's stock + velocity for this medicine
    const sisterStock = await db.inventory.findFirst({
      where: {
        account_id: accountId,
        branch_id: sisterBranch.id,
        medicine_id: surplusBatch.medicine_id,
        quantity: { gt: 0 },
      }
    });
    
    const sisterVelocity = await calculateBranchVelocity(
      accountId, sisterBranch.id, surplusBatch.medicine_id
    );
    
    // Does sister branch need it? (stock < 1 month supply)
    const sisterOneMonthSupply = sisterVelocity * 1;
    const sisterCurrentStock = sisterStock?.quantity || 0;
    
    if (sisterCurrentStock < sisterOneMonthSupply && sisterVelocity > 0) {
      // Calculate how many units to transfer
      const sisterDeficit = Math.ceil(sisterOneMonthSupply - sisterCurrentStock);
      const transferQty = Math.min(surplusUnits, sisterDeficit);
      
      if (transferQty > 0) {
        // Auto-generate internal transfer request
        await db.internalStockTransfer.create({
          data: {
            account_id: accountId,
            from_branch_id: surplusBatch.branch_id!,
            to_branch_id: sisterBranch.id,
            from_branch_name: currentBranch.name,
            to_branch_name: sisterBranch.name,
            medicine_id: surplusBatch.medicine_id,
            medicine_name: surplusBatch.medicine_name,
            batch_number: surplusBatch.batch_number || '',
            expiry_date: new Date(surplusBatch.expiry_date),
            quantity_transferred: transferQty,
            unit_cost: surplusBatch.purchase_price || 0,
            total_value: transferQty * (surplusBatch.purchase_price || 0),
            status: 'pending_approval',
            initiated_by: 'system',
            transfer_reason: 'expiry_surplus',
          }
        });
        
        // Update flag status
        await db.expirySurplusFlag.updateMany({
          where: { account_id: accountId, inventory_id: surplusBatch.id },
          data: { status: 'internal_transfer_initiated' }
        });
        
        return; // one transfer at a time
      }
    }
  }
  
  // No sister branch needs it → proceed to B2B listing
  // (B2B listing is manual — owner decides)
}
```

#### 3.5.3 Dynamic Markdown & Automated Offer Engine

```typescript
// src/lib/pharma/expiry-liquidator/markdown-engine.ts

/**
 * Dynamic pricing function — linear decay.
 * 
 * markdown_pct = 10 + (30 - 10) × (180 - days_to_expiry) / (180 - 120)
 * 
 * At 180 days: markdown = 10%
 * At 150 days: markdown = 20%
 * At 120 days: markdown = 30%
 * 
 * asking_price = cost_price × (1 - markdown_pct / 100)
 */
function calculateAskingPrice(
  costPrice: number,
  daysToExpiry: number
): { asking_price: number; markdown_pct: number } {
  // Clamp days to range
  const clampedDays = Math.max(120, Math.min(180, daysToExpiry));
  
  // Linear decay: 10% at 180 days → 30% at 120 days
  const markdownPct = 10 + (30 - 10) * (180 - clampedDays) / (180 - 120);
  
  const askingPrice = costPrice * (1 - markdownPct / 100);
  
  return {
    asking_price: Math.round(askingPrice * 100) / 100,
    markdown_pct: Math.round(markdownPct * 100) / 100,
  };
}

/**
 * Generate encrypted B2B trade offer payload.
 * Uses AES-256-GCM for end-to-end encryption.
 */
async function generateEncryptedOffer(
  listing: B2BListing,
  encryptionKey: Buffer
): Promise<{ encrypted_payload: string; key_id: string }> {
  const offerPayload = {
    listing_id: listing.listing_id,
    medicine_name: listing.medicine_name_anonymized,
    batch_number: listing.batch_number,
    expiry_date: listing.expiry_date,
    quantity: listing.quantity_available,
    asking_price: listing.asking_price,
    markdown_pct: listing.markdown_pct,
    seller_contact: 'anonymous', // B2B marketplace handles contact
    timestamp: new Date().toISOString(),
  };
  
  // AES-256-GCM encryption
  const iv = crypto.randomBytes(12); // 96-bit IV for GCM
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey, iv);
  
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(offerPayload), 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  
  // Combine IV + authTag + ciphertext (base64)
  const combined = Buffer.concat([iv, authTag, encrypted]).toString('base64');
  
  return {
    encrypted_payload: combined,
    key_id: process.env.ENCRYPTION_KEY_ID || 'v1',
  };
}
```

#### 3.5.4 B2B API Synchronization + WhatsApp

```typescript
// src/lib/pharma/expiry-liquidator/b2b-sync.ts

/**
 * Sync surplus to external B2B marketplace.
 * Payload is encrypted (anonymous listing — no pharmacy identity).
 */
async function syncToB2BMarketplace(
  accountId: string,
  flagId: string,
  surplusData: ExpirySurplusFlag
): Promise<B2BListing> {
  const medicine = await db.medicine.findFirst({
    where: { id: surplusData.medicine_id }
  });
  
  // Calculate asking price
  const { asking_price, markdown_pct } = calculateAskingPrice(
    medicine?.purchase_price || 0,
    surplusData.days_to_expiry
  );
  
  // Create listing record
  const listingId = `B2B-${Date.now().toString(36).toUpperCase()}`;
  const listing = await db.b2BListing.create({
    data: {
      account_id: accountId,
      listing_id: listingId,
      medicine_name_anonymized: anonymizeMedicineName(medicine?.name || ''),
      batch_number: surplusData.batch_number,
      expiry_date: surplusData.expiry_date,
      days_to_expiry: surplusData.days_to_expiry,
      quantity_available: surplusData.surplus_units,
      asking_price: asking_price,
      original_cost: medicine?.purchase_price || 0,
      markdown_pct: markdown_pct,
      price_packet_encrypted: '', // will be filled below
      encryption_key_id: process.env.ENCRYPTION_KEY_ID || 'v1',
      status: 'active',
      expires_at: new Date(Date.now() + 7 * 86400000), // listing expires in 7 days
    }
  });
  
  // Generate encrypted payload
  const encryptionKey = Buffer.from(process.env.B2B_ENCRYPTION_KEY!, 'base64');
  const { encrypted_payload, key_id } = await generateEncryptedOffer(listing, encryptionKey);
  
  await db.b2BListing.update({
    where: { id: listing.id },
    data: { price_packet_encrypted: encrypted_payload, encryption_key_id: key_id }
  });
  
  // POST to B2B marketplace API
  const b2bApiUrl = process.env.B2B_MARKETPLACE_API_URL!;
  const b2bApiKey = process.env.B2B_MARKETPLACE_API_KEY!;
  
  try {
    const response = await fetch(`${b2bApiUrl}/listings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${b2bApiKey}`,
      },
      body: JSON.stringify({
        encrypted_payload,
        key_id,
        listing_id: listingId,
      })
    });
    
    if (!response.ok) {
      throw new Error(`B2B API returned ${response.status}`);
    }
    
    // Send WhatsApp notification to owner
    await sendWhatsAppNotification(accountId, listing);
    
    // Update flag
    await db.expirySurplusFlag.update({
      where: { id: flagId },
      data: { 
        status: 'b2b_listed', 
        b2b_listing_id: listing.id,
        b2b_asking_price: asking_price,
        b2b_markdown_pct: markdown_pct,
      }
    });
    
    return listing;
  } catch (error) {
    await db.b2BListing.update({
      where: { id: listing.id },
      data: { status: 'expired' }
    });
    throw error;
  }
}

/**
 * Send WhatsApp Business API notification.
 */
async function sendWhatsAppNotification(accountId: string, listing: B2BListing) {
  const account = await db.storeAccount.findUnique({ where: { id: accountId } });
  if (!account?.owner_phone) return;
  
  const message = `🔔 *B2B Listing Created*
    
📦 Product: ${listing.medicine_name_anonymized}
📊 Batch: ${listing.batch_number}
⏰ Expiry: ${listing.expiry_date.toLocaleDateString()} (${listing.days_to_expiry}d left)
📦 Qty: ${listing.quantity_available} units
💰 Asking: PKR ${listing.asking_price}/unit (Markdown: ${listing.markdown_pct}%)

Listing ID: ${listing.listing_id}
Reply with "ACCEPT [offer_id]" to accept any offers.`;
  
  const whatsappApiUrl = process.env.WHATSAPP_API_URL!;
  const whatsappToken = process.env.WHATSAPP_API_TOKEN!;
  
  try {
    const response = await fetch(`${whatsappApiUrl}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${whatsappToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: account.owner_phone,
        type: 'text',
        text: { body: message },
      })
    });
    
    const result = await response.json();
    await db.b2BListing.update({
      where: { id: listing.id },
      data: { 
        whatsapp_notified: true, 
        whatsapp_message_id: result.messages?.[0]?.id 
      }
    });
  } catch (error) {
    console.error('WhatsApp notification failed:', error);
  }
}
```

---

## 4. Module 3: AI Smart Substitute Margin Switcher

### 4.1 Overview

When a cashier searches a stock-out item, the system instantly queries the
Inventory DB by generic salt + strength, returns all available substitute brands,
computes real-time profit margins, and sorts by profitability. For cashiers,
raw margin numbers are masked (only a `is_top_recommendation` flag is visible).
Owners/Managers see full margin data.

### 4.2 System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                     CASHIER POS UI                                   │
│  User searches "Panadol 500mg" → stock-out                          │
└───────────────────────────┬─────────────────────────────────────────┘
                            ↓ GET /api/pharma/substitutes/search
┌─────────────────────────────────────────────────────────────────────┐
│              SUBSTITUTE SEARCH API                                  │
│  1. Find searched medicine's generic_name + strength               │
│  2. Query Inventory WHERE generic_name = ? AND strength = ?        │
│     AND quantity > 0 (in-stock only)                               │
│  3. For each substitute, calculate:                                │
│     margin_pct = ((sale_price - net_purchase_price) / sale_price)  │
│  4. Sort by margin_pct DESC                                        │
│  5. Apply RBAC masking:                                            │
│     - Seller: mask margin_pct, set is_top_recommendation flag      │
│     - Owner/Manager: return raw margin_pct                         │
└───────────────────────────┬─────────────────────────────────────────┘
                            ↓ JSON response
┌─────────────────────────────────────────────────────────────────────┐
│              CASHIER UI (masked)                                    │
│  [Substitute 1] 🟢 RECOMMENDED (green badge)                       │
│  [Substitute 2]                                                     │
│  [Substitute 3]                                                     │
└─────────────────────────────────────────────────────────────────────┘
                            ↓ (owner view)
┌─────────────────────────────────────────────────────────────────────┐
│              OWNER/MANAGER UI (raw margins)                         │
│  [Substitute 1] Margin: 35.2% (PKR 12.50/unit) 🟢                  │
│  [Substitute 2] Margin: 22.1% (PKR 8.00/unit)                      │
│  [Substitute 3] Margin: 15.8% (PKR 5.20/unit)                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 4.3 Database Schema

```prisma
// Substitute search audit log (for analytics)
model SubstituteSearchLog {
  id              String   @id @default(cuid())
  account_id      String
  account         StoreAccount @relation(fields: [account_id], references: [id], onDelete: Cascade)
  
  searched_medicine_id   String?
  searched_medicine_name String
  searched_generic       String?
  searched_strength      String?
  
  substitutes_returned Int
  top_recommendation_id String? // medicine_id of top substitute
  
  seller_id       String?
  seller_name     String?
  seller_role     String
  
  // Did cashier select a substitute?
  selected_substitute_id String?
  selected_at     DateTime?
  
  // Did this lead to a sale?
  sale_id         String? // FK to Sale if substitute was sold
  
  searched_at     DateTime @default(now())
  
  @@index([account_id, searched_at])
  @@index([account_id, seller_id])
}

// Admin override for AI recommendations
model SubstituteOverride {
  id              String   @id @default(cuid())
  account_id      String
  account         StoreAccount @relation(fields: [account_id], references: [id], onDelete: Cascade)
  
  medicine_id     String   // medicine to override
  override_type   String   // 'pin_top' | 'hide' | 'weight_adjust'
  override_value  String?  // e.g., weight multiplier "1.5" or reason
  
  created_by      String   // seller_id or 'owner'
  created_at      DateTime @default(now())
  active          Boolean  @default(true)
  
  @@index([account_id, medicine_id])
}
```

### 4.4 API Endpoints

| Method | Endpoint | Roles | Description |
|--------|----------|-------|-------------|
| GET | `/api/pharma/substitutes/search` | owner, manager, seller | Search substitutes (role-based masking) |
| GET | `/api/pharma/substitutes/audit` | owner, manager | View substitute search audit log |
| GET | `/api/pharma/substitutes/overrides` | owner, manager | List admin overrides |
| POST | `/api/pharma/substitutes/overrides` | owner, manager | Add override (pin top/hide/weight) |
| DELETE | `/api/pharma/substitutes/overrides/:id` | owner, manager | Remove override |
| GET | `/api/pharma/substitutes/config` | owner, manager | Get sorting weights config |
| POST | `/api/pharma/substitutes/config` | owner, manager | Update sorting weights |

### 4.5 Core Algorithm

```typescript
// src/app/api/pharma/substitutes/search/route.ts

export async function GET(req: NextRequest) {
  const guard = requireRole(req, ['owner', 'manager', 'seller']);
  if (!guard.allowed) return NextResponse.json({ error: guard.error }, { status: 403 });
  
  const url = new URL(req.url);
  const query = url.searchParams.get('q') || '';
  const medicineId = url.searchParams.get('medicine_id');
  const accountId = req.headers.get('x-session-account-id')!;
  const isFinancialRole = guard.role === 'owner' || guard.role === 'manager';
  
  // Step 1: Find the searched medicine to get its generic + strength
  let genericName: string | null = null;
  let strength: string | null = null;
  let searchedMedicineName = query;
  
  if (medicineId) {
    const med = await db.medicine.findFirst({ 
      where: { id: medicineId, account_id: accountId } 
    });
    if (med) {
      genericName = med.generic_name;
      strength = med.strength;
      searchedMedicineName = med.name;
    }
  } else if (query) {
    // Fuzzy-find medicine by name
    const med = await db.medicine.findFirst({
      where: { 
        account_id: accountId,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { generic_name: { contains: query, mode: 'insensitive' } },
        ]
      }
    });
    if (med) {
      genericName = med.generic_name;
      strength = med.strength;
      searchedMedicineName = med.name;
    }
  }
  
  if (!genericName || !strength) {
    return NextResponse.json({ 
      success: true, 
      substitutes: [],
      message: 'No generic/strength found for search' 
    });
  }
  
  // Step 2: Query Inventory for substitutes (same generic + strength, in-stock)
  // DB INDEX RECOMMENDATION:
  // CREATE INDEX idx_medicines_generic_strength ON medicines (account_id, generic_name, strength);
  // CREATE INDEX idx_inventory_medicine_instock ON inventory (account_id, medicine_id, quantity);
  
  const substituteMeds = await db.medicine.findMany({
    where: {
      account_id: accountId,
      generic_name: { equals: genericName, mode: 'insensitive' },
      strength: { equals: strength, mode: 'insensitive' },
      id: { not: medicineId || '' },
      status: 'active',
    }
  });
  
  // Filter to in-stock only (check inventory)
  const inStockSubs: Array<Medicine & { stock: number; batch_cost: number }> = [];
  for (const med of substituteMeds) {
    const inventory = await db.inventory.findFirst({
      where: {
        account_id: accountId,
        medicine_id: med.id,
        quantity: { gt: 0 },
      },
      orderBy: { purchase_price: 'asc' } // cheapest batch first
    });
    if (inventory) {
      inStockSubs.push({ 
        ...med, 
        stock: inventory.quantity,
        batch_cost: inventory.purchase_price || med.purchase_price || 0
      });
    }
  }
  
  // Step 3: Calculate profit margin for each
  const withMargins = inStockSubs.map(sub => {
    const retailPrice = sub.sale_price;
    const netPurchasePrice = sub.batch_cost;
    const marginPct = retailPrice > 0 
      ? ((retailPrice - netPurchasePrice) / retailPrice) * 100 
      : 0;
    const marginAbs = retailPrice - netPurchasePrice;
    return {
      medicine_id: sub.id,
      name: sub.name,
      brand: sub.brand,
      generic_name: sub.generic_name,
      strength: sub.strength,
      sale_price: sub.sale_price,
      stock: sub.stock,
      margin_pct: marginPct,
      margin_abs: marginAbs,
    };
  });
  
  // Step 4: Sort by margin_pct DESC
  withMargins.sort((a, b) => b.margin_pct - a.margin_pct);
  
  // Step 5: Apply admin overrides (pin top / hide / weight)
  const overrides = await db.substituteOverride.findMany({
    where: { account_id: accountId, active: true }
  });
  
  const pinnedIds = overrides.filter(o => o.override_type === 'pin_top').map(o => o.medicine_id);
  const hiddenIds = overrides.filter(o => o.override_type === 'hide').map(o => o.medicine_id);
  
  // Remove hidden
  const filtered = withMargins.filter(s => !hiddenIds.includes(s.medicine_id));
  
  // Move pinned to top
  const pinned = filtered.filter(s => pinnedIds.includes(s.medicine_id));
  const rest = filtered.filter(s => !pinnedIds.includes(s.medicine_id));
  const sorted = [...pinned, ...rest];
  
  // Step 6: Apply RBAC masking
  const topRecommendationId = sorted.length > 0 ? sorted[0].medicine_id : null;
  
  const response = sorted.map((s, idx) => {
    if (isFinancialRole) {
      // Owner/Manager: full margin data
      return {
        medicine_id: s.medicine_id,
        name: s.name,
        brand: s.brand,
        strength: s.strength,
        sale_price: s.sale_price,
        stock: s.stock,
        margin_pct: Math.round(s.margin_pct * 100) / 100,
        margin_abs: Math.round(s.margin_abs * 100) / 100,
        is_top_recommendation: idx === 0,
        is_pinned: pinnedIds.includes(s.medicine_id),
      };
    } else {
      // Seller: mask financial data, only show recommendation flag
      return {
        medicine_id: s.medicine_id,
        name: s.name,
        brand: s.brand,
        strength: s.strength,
        sale_price: s.sale_price,
        stock: s.stock,
        // NO margin_pct, NO margin_abs
        is_top_recommendation: idx === 0,
        is_pinned: pinnedIds.includes(s.medicine_id),
      };
    }
  });
  
  // Step 7: Log search (for audit analytics)
  await db.substituteSearchLog.create({
    data: {
      account_id: accountId,
      searched_medicine_name: searchedMedicineName,
      searched_generic: genericName,
      searched_strength: strength,
      substitutes_returned: response.length,
      top_recommendation_id: topRecommendationId,
      seller_role: guard.role,
    }
  });
  
  return NextResponse.json({
    success: true,
    searched: { name: searchedMedicineName, generic: genericName, strength },
    substitutes: response,
    total: response.length,
  });
}
```

### 4.6 Database Indexing Recommendations

```sql
-- Low-latency substitute search (critical path — cashier waiting)
CREATE INDEX CONCURRENTLY idx_medicines_generic_strength 
  ON medicines (account_id, lower(generic_name), lower(strength))
  WHERE status = 'active';

-- Fast inventory lookup for in-stock check
CREATE INDEX CONCURRENTLY idx_inventory_instock 
  ON inventory (account_id, medicine_id) 
  WHERE quantity > 0;

-- Audit log analytics (owner dashboard)
CREATE INDEX CONCURRENTLY idx_substitute_log_account_date 
  ON substitute_search_logs (account_id, searched_at DESC);

CREATE INDEX CONCURRENTLY idx_substitute_log_seller 
  ON substitute_search_logs (account_id, seller_id, searched_at DESC);
```

---

## 5. Module 4: AI Smart Counter Voice-Audit

### 5.1 Overview

This module captures audio at the billing counter, transcribes multilingual
speech (Urdu/English/Romanized), performs NLP analysis to detect missed-sale
opportunities (customer asks for stock-out item, cashier says "no" without
offering substitute), and sends real-time WebSocket alerts. Owner dashboard
shows cashier compliance scores and missed revenue analytics.

### 5.2 System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                   BILLING COUNTER (Client)                          │
│  ┌─────────────┐    ┌──────────────┐    ┌──────────────────┐       │
│  │ Microphone  │───→│ Audio Capture│───→│ WebSocket Client │       │
│  │ (WebRTC)    │    │ (16kHz, Opus)│    │ (chunks 250ms)   │       │
│  └─────────────┘    └──────────────┘    └────────┬─────────┘       │
│                                                   ↓                 │
│  ┌─────────────────────────────────────────────────────────┐       │
│  │            WebSocket Server (mini-service:3003)          │       │
│  │  Receives audio chunks → buffers → ASR when silence     │       │
│  └───────────────────────────┬─────────────────────────────┘       │
└──────────────────────────────┼──────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────────┐
│              ASR & NLP PIPELINE (Backend)                           │
│  ┌────────────┐   ┌─────────────┐   ┌──────────────────┐          │
│  │ ASR Engine │──→│ NLP/NER     │──→│ Alert Decision   │          │
│  │ (Whisper)  │   │ (intent +   │   │ (missed sale?)   │          │
│  │            │   │  entities)  │   │                  │          │
│  └────────────┘   └─────────────┘   └────────┬─────────┘          │
│                                                ↓                    │
│  ┌─────────────────────────────────────────────────────────┐       │
│  │  If missed sale detected:                                │       │
│  │  1. SSE/WebSocket push → Cashier UI overlay              │       │
│  │  2. Suggest substitutes (from Module 3)                  │       │
│  │  3. If cashier bypasses → log missed_sale_event          │       │
│  └─────────────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────────┐
│              OWNER DASHBOARD ANALYTICS                              │
│  - Cashier compliance scores (offered vs missed)                   │
│  - Missed revenue analytics (potential vs captured)                │
│  - Anonymized audit trail (transcripts, no PII)                    │
└─────────────────────────────────────────────────────────────────────┘
```

### 5.2 Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Audio Capture | WebRTC `getUserMedia` API | Browser-native, no plugin needed |
| Audio Codec | Opus (16kHz mono) | Low bandwidth, good quality for speech |
| WebSocket Server | Socket.io (mini-service:3003) | Already used in PharmaOS for real-time |
| ASR Engine | ZAI `glm-4v-flash` (audio) or Whisper API | Multilingual (Urdu+English) support |
| NLP/NER | ZAI `glm-4-flash` (text classification) | Fast (8s timeout), code-switching capable |
| Alert Push | Socket.io event to cashier client | Sub-second latency |
| Data Store | PostgreSQL (existing) + JSON columns | Audit trail, analytics |

### 5.3 Database Schema

```prisma
// Voice audit session (one per billing shift)
model VoiceAuditSession {
  id              String   @id @default(cuid())
  account_id      String
  account         StoreAccount @relation(fields: [account_id], references: [id], onDelete: Cascade)
  
  session_id      String   @unique // UUID for WebSocket session
  seller_id       String?
  seller_name     String?
  branch_id       String?
  
  started_at      DateTime @default(now())
  ended_at        DateTime?
  duration_seconds Int?
  
  // Aggregate stats (updated in real-time)
  total_conversations Int   @default(0)
  stockout_mentions    Int  @default(0)
  substitutes_offered  Int  @default(0)
  missed_sales         Int  @default(0)
  compliance_score     Float @default(100) // 0-100, starts at 100
  
  // Privacy
  transcripts_retention_days Int @default(30) // auto-delete after 30 days
  
  transcripts     VoiceTranscript[]
  missed_events   MissedSaleEvent[]
  
  @@index([account_id, started_at])
  @@index([account_id, seller_id])
}

// Individual voice transcript (NLP-analyzed)
model VoiceTranscript {
  id              String   @id @default(cuid())
  session_id      String
  session         VoiceAuditSession @relation(fields: [session_id], references: [id], onDelete: Cascade)
  account_id      String
  
  transcript_text String   // full text (Urdu/English/Romanized)
  language_detected String // 'ur' | 'en' | 'mixed'
  
  // NLP Analysis
  intent          String   // 'purchase_request' | 'stockout_inquiry' | 'price_inquiry' | 'general'
  entities        String?  // JSON: { medicines: [], brands: [], quantities: [] }
  
  // Key detection flags
  has_stockout_mention   Boolean @default(false) // customer asked for out-of-stock item
  has_substitute_offer   Boolean @default(false) // cashier offered alternative
  has_negative_response  Boolean @default(false) // cashier said "nahi hai" etc.
  
  // Alert sent?
  alert_sent      Boolean  @default(false)
  alert_responded Boolean? // did cashier interact with alert?
  
  // Privacy — auto-expire
  created_at      DateTime @default(now())
  expires_at      DateTime @default(now()) // + 30 days
  
  @@index([session_id])
  @@index([account_id, created_at])
  @@index([account_id, has_stockout_mention])
}

// Missed sale event (cashier bypassed substitute prompt)
model MissedSaleEvent {
  id              String   @id @default(cuid())
  session_id      String
  session         VoiceAuditSession @relation(fields: [session_id], references: [id], onDelete: Cascade)
  account_id      String
  
  transcript_id   String   // FK to VoiceTranscript
  medicine_name   String   // requested medicine (stock-out)
  generic_name    String?
  
  // Potential revenue (from top substitute)
  potential_substitute_id String?
  potential_substitute_name String?
  potential_revenue Float?  // sale_price of substitute
  potential_margin  Float?  // margin that would have been earned
  
  // Did cashier eventually sell something else?
  actual_sale_id  String?  // FK to Sale (if they sold a different item)
  actual_revenue  Float?
  
  // Bypass details
  bypassed_at     DateTime @default(now())
  bypass_reason   String?  // 'closed_invoice' | 'customer_left' | 'ignored_alert'
  
  @@index([account_id, bypassed_at])
  @@index([session_id])
}

// Cashier compliance score (daily aggregate)
model CashierComplianceScore {
  id              String   @id @default(cuid())
  account_id      String
  account         StoreAccount @relation(fields: [account_id], references: [id], onDelete: Cascade)
  
  seller_id       String
  seller_name     String
  
  date            DateTime @db.Date // daily aggregation
  
  total_stockout_mentions Int  @default(0)
  substitutes_offered     Int  @default(0)
  missed_sales            Int  @default(0)
  
  compliance_score Float  @default(100)
  // Formula: (substitutes_offered / total_stockout_mentions) × 100
  // If 0 mentions, score = 100 (no opportunities = perfect)
  
  potential_revenue_lost Float @default(0)
  
  @@unique([account_id, seller_id, date])
  @@index([account_id, date])
}
```

### 5.4 API Endpoints

| Method | Endpoint | Roles | Description |
|--------|----------|-------|-------------|
| WS | `/?XTransformPort=3003` (socket.io) | system | WebSocket connection for audio streaming |
| POST | `/api/pharma/voice-audit/session/start` | system | Start audit session (seller login triggers) |
| POST | `/api/pharma/voice-audit/session/:id/end` | system | End audit session (seller logout triggers) |
| GET | `/api/pharma/voice-audit/compliance` | owner, manager | Get cashier compliance scores |
| GET | `/api/pharma/voice-audit/compliance/:sellerId` | owner, manager | Get specific cashier's compliance history |
| GET | `/api/pharma/voice-audit/missed-sales` | owner, manager | Get missed sale events |
| GET | `/api/pharma/voice-audit/transcripts` | owner, manager | Get voice transcripts (auto-expire 30d) |
| GET | `/api/pharma/voice-audit/analytics` | owner, manager | Dashboard analytics (revenue lost, compliance trends) |
| DELETE | `/api/pharma/voice-audit/transcripts/purge` | owner | Manually purge expired transcripts |

### 5.5 Core Implementation

#### 5.5.1 Audio Stream Ingestion (WebSocket Mini-Service)

```typescript
// mini-services/voice-audit-service/index.ts
// Port: 3003, WebSocket server for audio streaming

import { Server } from 'socket.io';
import { createServer } from 'http';

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  path: '/',
});

interface AudioBuffer {
  sessionId: string;
  chunks: Buffer[];
  lastActivity: number;
}

const audioBuffers = new Map<string, AudioBuffer>();

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('start-session', (data: { sessionId: string; accountId: string; sellerId?: string }) => {
    audioBuffers.set(data.sessionId, {
      sessionId: data.sessionId,
      chunks: [],
      lastActivity: Date.now(),
    });
    socket.join(data.sessionId);
    console.log(`Session started: ${data.sessionId}`);
  });
  
  socket.on('audio-chunk', async (data: { 
    sessionId: string; 
    audio: ArrayBuffer; // Opus-encoded 250ms chunk 
  }) => {
    const buffer = audioBuffers.get(data.sessionId);
    if (!buffer) return;
    
    buffer.chunks.push(Buffer.from(data.audio));
    buffer.lastActivity = Date.now();
    
    // Detect silence (simple heuristic: if 1.5s since last speech)
    // In production, use VAD (Voice Activity Detection)
    const silenceThreshold = 1500;
    if (Date.now() - buffer.lastActivity > silenceThreshold && buffer.chunks.length > 0) {
      await processAudioBuffer(data.sessionId, buffer);
      buffer.chunks = [];
    }
  });
  
  socket.on('end-session', (data: { sessionId: string }) => {
    const buffer = audioBuffers.get(data.sessionId);
    if (buffer && buffer.chunks.length > 0) {
      processAudioBuffer(data.sessionId, buffer);
    }
    audioBuffers.delete(data.sessionId);
    socket.leave(data.sessionId);
  });
  
  // Auto-cleanup stale buffers
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

async function processAudioBuffer(sessionId: string, buffer: AudioBuffer) {
  try {
    // Combine audio chunks
    const combinedAudio = Buffer.concat(buffer.chunks);
    const base64Audio = combinedAudio.toString('base64');
    
    // Step 1: ASR (multilingual transcription)
    const transcript = await transcribeAudio(base64Audio);
    if (!transcript || transcript.trim().length === 0) return;
    
    // Step 2: NLP Analysis (intent + entity extraction)
    const analysis = await analyzeTranscript(transcript);
    
    // Step 3: Store transcript + analysis
    await storeTranscript(sessionId, transcript, analysis);
    
    // Step 4: Check for missed-sale pattern
    if (analysis.has_stockout_mention && !analysis.has_substitute_offer) {
      // Trigger real-time alert
      io.to(sessionId).emit('missed-sale-alert', {
        transcript_id: analysis.transcript_id,
        medicine_name: analysis.requested_medicine,
        substitutes: analysis.available_substitutes,
        timestamp: Date.now(),
      });
      
      // Log as potential missed sale (will be confirmed if cashier bypasses)
      await logPotentialMissedSale(sessionId, analysis);
    }
    
    // Update session aggregate stats
    await updateSessionStats(sessionId, analysis);
    
  } catch (error) {
    console.error('Audio processing failed:', error);
  }
}

async function transcribeAudio(base64Audio: string): Promise<string> {
  // Use ZAI vision model (supports audio via data URL)
  // OR use Whisper API for better multilingual support
  const zai = await ZAI.create();
  
  const response = await zai.chat.completions.createVision({
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: 'Transcribe this audio. It may contain Urdu, English, or mixed speech. Return ONLY the transcript, no explanations.' },
        { type: 'image_url', image_url: { url: `data:audio/opus;base64,${base64Audio}` } }
      ]
    }],
    thinking: { type: 'disabled' }
  });
  
  return response.choices[0]?.message?.content || '';
}

async function analyzeTranscript(transcript: string): Promise<{
  intent: string;
  entities: any;
  has_stockout_mention: boolean;
  has_substitute_offer: boolean;
  has_negative_response: boolean;
  requested_medicine?: string;
  available_substitutes?: any[];
  transcript_id: string;
}> {
  const zai = await ZAI.create();
  
  const prompt = `Analyze this pharmacy counter conversation transcript.
Transcript: "${transcript}"

Return JSON with these fields:
{
  "intent": "purchase_request" | "stockout_inquiry" | "price_inquiry" | "general",
  "entities": { "medicines": [], "brands": [], "quantities": [] },
  "has_stockout_mention": boolean (customer asked for a medicine),
  "has_substitute_offer": boolean (cashier offered an alternative brand),
  "has_negative_response": boolean (cashier said "nahi hai", "khatam hai", "not available" etc.),
  "requested_medicine": string | null (medicine name customer asked for),
  "negative_keywords_detected": []
}

Important:
- "nahi hai", "khatam hai", "not available", "stock nahi" = negative response
- If cashier says "ye lein" or "ye bhi hai" = substitute offer
- Code-switching (Urdu+English) is common, handle naturally`;

  const response = await zai.chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.1,
  });
  
  try {
    return JSON.parse(response.choices[0]?.message?.content || '{}');
  } catch {
    return {
      intent: 'general',
      entities: {},
      has_stockout_mention: false,
      has_substitute_offer: false,
      has_negative_response: false,
      transcript_id: '',
    };
  }
}

httpServer.listen(3003, () => {
  console.log('Voice Audit WebSocket service running on port 3003');
});
```

#### 5.5.2 Client-Side Audio Capture

```typescript
// src/lib/pharma/voice-audit-client.ts

export class VoiceAuditClient {
  private socket: Socket | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private audioStream: MediaStream | null = null;
  private sessionId: string | null = null;
  private isActive = false;

  async start(accountId: string, sellerId?: string): Promise<void> {
    // Request microphone access
    this.audioStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,      // mono
        sampleRate: 16000,    // 16kHz
        echoCancellation: true,
        noiseSuppression: true,
      }
    });

    // Connect to WebSocket
    this.sessionId = `${accountId}-${Date.now()}`;
    this.socket = io('/?XTransformPort=3003', { transports: ['websocket'] });
    
    await new Promise<void>((resolve) => {
      this.socket!.on('connect', () => {
        this.socket!.emit('start-session', { sessionId: this.sessionId, accountId, sellerId });
        resolve();
      });
    });

    // Set up MediaRecorder with Opus codec
    this.mediaRecorder = new MediaRecorder(this.audioStream, {
      mimeType: 'audio/webm;codecs=opus',
      audioBitsPerSecond: 16000,
    });

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0 && this.socket?.connected) {
        event.data.arrayBuffer().then(buffer => {
          this.socket!.emit('audio-chunk', {
            sessionId: this.sessionId,
            audio: buffer,
          });
        });
      }
    };

    // Capture 250ms chunks
    this.mediaRecorder.start(250);
    this.isActive = true;

    // Listen for alerts
    this.socket.on('missed-sale-alert', (data) => {
      this.showAlertOverlay(data);
    });
  }

  private showAlertOverlay(data: any): void {
    // Dispatch custom event for UI to catch
    window.dispatchEvent(new CustomEvent('voice-audit-alert', { detail: data }));
  }

  stop(): void {
    this.isActive = false;
    this.mediaRecorder?.stop();
    this.audioStream?.getTracks().forEach(t => t.stop());
    if (this.sessionId) {
      this.socket?.emit('end-session', { sessionId: this.sessionId });
    }
    this.socket?.disconnect();
  }
}
```

#### 5.5.3 UI Blocking & Error State Event

```typescript
// src/components/pharma/voice-audit-overlay.tsx

'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, CheckCircle } from 'lucide-react';

export function VoiceAuditOverlay() {
  const [alert, setAlert] = useState<any>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (event: CustomEvent) => {
      setAlert(event.detail);
      setDismissed(false);
    };
    window.addEventListener('voice-audit-alert', handler as EventListener);
    return () => window.removeEventListener('voice-audit-alert', handler as EventListener);
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    // Log as missed sale event (cashier bypassed)
    if (alert) {
      fetch('/api/pharma/voice-audit/log-missed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript_id: alert.transcript_id,
          medicine_name: alert.medicine_name,
          bypass_reason: 'closed_invoice',
        })
      }).catch(() => {});
    }
    setTimeout(() => setAlert(null), 300);
  };

  const handleAccept = () => {
    // Navigate to substitute or add to cart
    if (alert?.substitutes?.[0]) {
      window.dispatchEvent(new CustomEvent('add-substitute-to-cart', {
        detail: alert.substitutes[0]
      }));
    }
    setAlert(null);
  };

  return (
    <AnimatePresence>
      {alert && !dismissed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-amber-950/90 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            className="bg-slate-900 border-2 border-amber-500/50 rounded-xl p-6 max-w-md w-full"
          >
            <div className="flex items-start gap-3 mb-4">
              <div className="bg-amber-500/20 p-2 rounded-full">
                <AlertTriangle className="h-6 w-6 text-amber-400 animate-pulse" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-amber-400">Substitute Suggested!</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Customer asked for <strong className="text-slate-200">{alert.medicine_name}</strong> (out of stock).
                  Offer this high-margin alternative:
                </p>
              </div>
              <button onClick={handleDismiss} className="text-slate-500 hover:text-slate-300">
                <X className="h-5 w-5" />
              </button>
            </div>

            {alert.substitutes?.[0] && (
              <div className="bg-slate-950/60 rounded-lg p-3 mb-4 border border-brand/30">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-bold text-brand">
                      {alert.substitutes[0].name}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {alert.substitutes[0].brand} · PKR {alert.substitutes[0].sale_price}
                    </p>
                  </div>
                  <span className="text-[10px] bg-brand/20 text-brand px-2 py-1 rounded-full font-bold">
                    TOP PICK
                  </span>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={handleAccept}
                className="flex-1 glow-btn py-2 rounded-lg text-xs font-bold cursor-pointer"
              >
                <CheckCircle className="h-4 w-4 inline mr-1" /> Add to Cart
              </button>
              <button
                onClick={handleDismiss}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg text-xs font-semibold cursor-pointer"
              >
                Skip
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

#### 5.5.4 Owner Dashboard Analytics

```typescript
// src/app/api/pharma/voice-audit/analytics/route.ts

export async function GET(req: NextRequest) {
  const guard = requireRole(req, ['owner', 'manager']);
  if (!guard.allowed) return NextResponse.json({ error: guard.error }, { status: 403 });
  
  const accountId = req.headers.get('x-session-account-id')!;
  const url = new URL(req.url);
  const days = parseInt(url.searchParams.get('days') || '30');
  const startDate = new Date(Date.now() - days * 86400000);
  
  // Cashier compliance scores (last N days)
  const complianceScores = await db.cashierComplianceScore.findMany({
    where: { account_id: accountId, date: { gte: startDate } },
    orderBy: { date: 'desc' },
  });
  
  // Aggregate by seller
  const sellerStats = new Map<string, any>();
  for (const score of complianceScores) {
    const existing = sellerStats.get(score.seller_id) || {
      seller_id: score.seller_id,
      seller_name: score.seller_name,
      total_stockout_mentions: 0,
      substitutes_offered: 0,
      missed_sales: 0,
      potential_revenue_lost: 0,
      days_active: 0,
    };
    existing.total_stockout_mentions += score.total_stockout_mentions;
    existing.substitutes_offered += score.substitutes_offered;
    existing.missed_sales += score.missed_sales;
    existing.potential_revenue_lost += score.potential_revenue_lost;
    existing.days_active += 1;
    sellerStats.set(score.seller_id, existing);
  }
  
  const sellerArray = Array.from(sellerStats.values()).map(s => ({
    ...s,
    compliance_score: s.total_stockout_mentions > 0
      ? Math.round((s.substitutes_offered / s.total_stockout_mentions) * 100)
      : 100,
    avg_daily_revenue_lost: Math.round(s.potential_revenue_lost / Math.max(1, s.days_active)),
  }));
  
  // Overall totals
  const totals = {
    total_compliance_score: sellerArray.length > 0
      ? Math.round(sellerArray.reduce((sum, s) => sum + s.compliance_score, 0) / sellerArray.length)
      : 100,
    total_missed_sales: sellerArray.reduce((sum, s) => sum + s.missed_sales, 0),
    total_revenue_lost: sellerArray.reduce((sum, s) => sum + s.potential_revenue_lost, 0),
    total_substitutes_offered: sellerArray.reduce((sum, s) => sum + s.substitutes_offered, 0),
  };
  
  return NextResponse.json({
    success: true,
    period_days: days,
    totals,
    sellers: sellerArray.sort((a, b) => b.compliance_score - a.compliance_score),
  });
}
```

---

## 6. Unified Database Schema (Prisma)

All 4 modules share the same PostgreSQL database. Here's the complete list of new
Prisma models to add to `prisma/schema.prisma`:

```prisma
// ============================================================
// MODULE 1: AI Supplier Price & Deal Analysis
// ============================================================
model SupplierRateList { ... }           // (see Section 2.3)
model SupplierRateListItem { ... }       // (see Section 2.3)
model SupplierIntegration { ... }        // (see Section 2.3)
model SplitPurchaseOrder { ... }         // (see Section 2.3)
model SplitPurchaseOrderItem { ... }     // (see Section 2.3)

// ============================================================
// MODULE 2: AI-Driven Smart Near-Expiry Liquidator
// ============================================================
model ExpirySurplusFlag { ... }          // (see Section 3.3)
model InternalStockTransfer { ... }      // (see Section 3.3)
model B2BListing { ... }                 // (see Section 3.3)
model B2BOffer { ... }                   // (see Section 3.3)

// ============================================================
// MODULE 3: AI Smart Substitute Margin Switcher
// ============================================================
model SubstituteSearchLog { ... }        // (see Section 4.3)
model SubstituteOverride { ... }         // (see Section 4.3)

// ============================================================
// MODULE 4: AI Smart Counter Voice-Audit
// ============================================================
model VoiceAuditSession { ... }          // (see Section 5.3)
model VoiceTranscript { ... }            // (see Section 5.3)
model MissedSaleEvent { ... }            // (see Section 5.3)
model CashierComplianceScore { ... }     // (see Section 5.3)
```

**Migration steps:**
```bash
# 1. Add all models to prisma/schema.prisma
# 2. Push schema to database
bun run db:push
# 3. Verify tables created
bun run db:studio
```

---

## 7. Implementation Roadmap

### Phase 1: Foundation (Week 1)
- [ ] Add all Prisma models to schema
- [ ] Run `bun run db:push`
- [ ] Create `src/lib/pharma/rbac-guard.ts` (unified RBAC helper)
- [ ] Create `src/lib/pharma/use-role-guard.ts` (frontend hook)
- [ ] Update `src/middleware.ts` to inject `x-session-role` (already done)

### Phase 2: Module 3 — Substitute Margin Switcher (Week 2)
**Priority:** Highest (immediate ROI, simplest to implement)
- [ ] Create `/api/pharma/substitutes/search` endpoint
- [ ] Create SubstituteSearchView UI component
- [ ] Add substitute search trigger when stock-out detected in POS
- [ ] Implement RBAC masking (seller vs owner/manager)
- [ ] Create admin override panel
- [ ] Add database indexes
- [ ] Live test with Agent Browser

### Phase 3: Module 1 — Supplier Price Analysis (Week 3-4)
- [ ] Create rate list upload API + parser (Excel, CSV, PDF, JSON)
- [ ] Implement entity resolution engine (4-stage)
- [ ] Implement net effective price calculator
- [ ] Implement expiry risk optimizer
- [ ] Implement split PO generator
- [ ] Create supplier analysis UI (upload, review, PO generation)
- [ ] Live test

### Phase 4: Module 2 — Near-Expiry Liquidator (Week 5-6)
- [ ] Set up Vercel Cron for daily scan
- [ ] Implement predictive inventory scanner
- [ ] Implement multi-branch rebalancing engine
- [ ] Implement dynamic markdown engine
- [ ] Implement B2B API sync (with encryption)
- [ ] Implement WhatsApp Business API integration
- [ ] Create liquidator dashboard UI
- [ ] Live test

### Phase 5: Module 4 — Voice-Audit (Week 7-8)
- [ ] Create WebSocket mini-service (port 3003)
- [ ] Implement ASR pipeline (ZAI glm-4v-flash or Whisper)
- [ ] Implement NLP analysis (intent + entity extraction)
- [ ] Implement real-time alert system
- [ ] Create client-side audio capture (WebRTC)
- [ ] Create cashier alert overlay UI
- [ ] Implement missed sale event logging
- [ ] Create owner analytics dashboard
- [ ] Live test

### Phase 6: Integration & Testing (Week 9)
- [ ] Cross-module integration (Module 3 substitutes feed into Module 4 alerts)
- [ ] End-to-end RBAC verification (all 4 modules)
- [ ] Performance testing (substitute search < 200ms, audio < 3s)
- [ ] Security audit (encryption, RBAC, data masking)
- [ ] Documentation finalization

### Verification Checklist
- [ ] All API endpoints return 403 for unauthorized roles
- [ ] Seller cannot see raw margins in Module 3
- [ ] Seller cannot access Module 1, 2, 4 analytics
- [ ] B2B price packets are encrypted (AES-256-GCM)
- [ ] Voice transcripts auto-expire after 30 days
- [ ] Cron job runs daily at 2:00 AM
- [ ] WebSocket service runs on port 3003
- [ ] All 4 modules have owner/manager UI access
- [ ] Console clean (no 400/401/500 errors)
- [ ] Lint passes (0 errors)
```
