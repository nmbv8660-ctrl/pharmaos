import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const maxDuration = 10;

/**
 * POST /api/pharma/substitute-switcher
 *
 * AI Smart Substitute Margin Switcher (Module 3)
 *
 * When a cashier searches a stock-out item, this endpoint:
 *   1. Finds the searched medicine's generic_name + strength
 *   2. Queries Inventory for in-stock substitutes with the SAME generic+strength
 *   3. Calculates profit margin for each: ((sale_price - net_purchase_price) / sale_price) × 100
 *   4. Sorts by margin DESC
 *   5. Applies admin overrides (pin_top, hide, weight_adjust)
 *   6. Applies RBAC masking:
 *      - Seller: raw margin HIDDEN, only is_top_recommendation flag
 *      - Owner/Manager: raw margin_pct + margin_abs visible
 *   7. Logs every search to SubstituteSearchLog for analytics
 *
 * Request body:
 *   {
 *     medicine_id?: string    // if known (preferred — exact generic lookup)
 *     query?: string          // fallback: search by name
 *   }
 */

export async function POST(req: NextRequest) {
  // RBAC: Owner, Manager, Seller all allowed (with role-based masking)
  const role = req.headers.get('x-session-role') || '';
  const accountId = req.headers.get('x-session-account-id') || '';
  const sellerId = req.headers.get('x-session-seller-id') || null;
  const sellerName = req.headers.get('x-session-seller-name') || null;

  if (!role || !accountId) {
    return NextResponse.json(
      { success: false, error: 'Missing session context (role or account_id)' },
      { status: 401 }
    );
  }

  const isFinancialRole = role === 'owner' || role === 'manager' || role === 'admin';

  try {
    const body = await req.json();
    const { medicine_id, query, log_only } = body;

    // ============================================================
    // LOG-ONLY MODE: Client-side matching already done.
    // Just log the search result for analytics.
    // ============================================================
    if (log_only) {
      const substitutes_found = body.substitutes_found || 0;
      const top_rec_id = body.top_recommendation_id || null;

      // Try to find the searched medicine for generic/strength
      let genericName: string | null = null;
      let strength: string | null = null;
      let searchedMedName: string = query || '';

      if (medicine_id) {
        const med = await db.medicine.findFirst({
          where: { id: medicine_id, account_id: accountId },
        });
        if (med) {
          genericName = med.generic_name;
          strength = med.strength;
          searchedMedName = med.name;
        }
      }

      await db.substituteSearchLog.create({
        data: {
          account_id: accountId,
          searched_medicine_id: medicine_id || null,
          searched_medicine_name: searchedMedName,
          searched_generic: genericName,
          searched_strength: strength,
          substitutes_returned: substitutes_found,
          top_recommendation_id: top_rec_id,
          seller_id: sellerId,
          seller_name: sellerName,
          seller_role: role,
        },
      });

      return NextResponse.json({ success: true, logged: true });
    }

    // STEP 1: Find the searched medicine to get its generic + strength
    let genericName: string | null = null;
    let strength: string | null = null;
    let searchedMedicineName: string = query || '';
    let searchedMedicineId: string | null = medicine_id || null;

    if (medicine_id) {
      const med = await db.medicine.findFirst({
        where: { id: medicine_id, account_id: accountId },
      });
      if (med) {
        genericName = med.generic_name;
        strength = med.strength;
        searchedMedicineName = med.name;
        searchedMedicineId = med.id;
      }
    } else if (query) {
      const med = await db.medicine.findFirst({
        where: {
          account_id: accountId,
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { generic_name: { contains: query, mode: 'insensitive' } },
          ],
        },
      });
      if (med) {
        genericName = med.generic_name;
        strength = med.strength;
        searchedMedicineName = med.name;
        searchedMedicineId = med.id;
      }
    }

    if (!genericName || !strength) {
      return NextResponse.json({
        success: true,
        searched: { name: searchedMedicineName, generic: null, strength: null },
        substitutes: [],
        total: 0,
        message: 'No generic/strength found for search — cannot find substitutes',
      });
    }

    // STEP 2: Query in-stock substitutes (uses composite index)
    const substituteMeds = await db.medicine.findMany({
      where: {
        account_id: accountId,
        generic_name: { equals: genericName, mode: 'insensitive' },
        strength: { equals: strength, mode: 'insensitive' },
        id: searchedMedicineId ? { not: searchedMedicineId } : undefined,
        status: 'active',
      },
    });

    // Filter to in-stock only (find cheapest batch for margin calc)
    const inStockSubs: Array<{
      med: any; stock: number; batch_cost: number; batch_id: string | null;
    }> = [];

    for (const med of substituteMeds) {
      const inventory = await db.inventory.findFirst({
        where: {
          account_id: accountId,
          medicine_id: med.id,
          quantity: { gt: 0 },
        },
        orderBy: { purchase_price: 'asc' },
      });
      if (inventory) {
        inStockSubs.push({
          med,
          stock: inventory.quantity,
          batch_cost: inventory.purchase_price || med.purchase_price || 0,
          batch_id: inventory.id,
        });
      }
    }

    // STEP 3: Calculate profit margin
    // Formula: ((sale_price - net_purchase_price) / sale_price) × 100
    const withMargins = inStockSubs.map(sub => {
      const retailPrice = sub.med.sale_price || 0;
      const netPurchasePrice = sub.batch_cost;
      const marginPct = retailPrice > 0
        ? ((retailPrice - netPurchasePrice) / retailPrice) * 100
        : 0;
      const marginAbs = retailPrice - netPurchasePrice;
      return {
        medicine_id: sub.med.id,
        name: sub.med.name,
        brand: sub.med.brand || '',
        generic_name: sub.med.generic_name || '',
        strength: sub.med.strength || '',
        dosage_form: sub.med.dosage_form || '',
        unit: sub.med.unit || '',
        sale_price: retailPrice,
        stock: sub.stock,
        batch_cost: netPurchasePrice,
        margin_pct: Math.round(marginPct * 100) / 100,
        margin_abs: Math.round(marginAbs * 100) / 100,
        batch_id: sub.batch_id,
      };
    });

    // STEP 4: Sort by margin_pct DESC
    withMargins.sort((a, b) => b.margin_pct - a.margin_pct);

    // STEP 5: Apply admin overrides (pin_top, hide, weight_adjust)
    const overrides = await db.substituteOverride.findMany({
      where: { account_id: accountId, active: true },
    });

    const pinnedIds = overrides
      .filter(o => o.override_type === 'pin_top')
      .map(o => o.medicine_id);
    const hiddenIds = overrides
      .filter(o => o.override_type === 'hide')
      .map(o => o.medicine_id);
    const weightAdjustments = new Map(
      overrides
        .filter(o => o.override_type === 'weight_adjust')
        .map(o => [o.medicine_id, parseFloat(o.override_value || '1')])
    );

    // Remove hidden
    const filtered = withMargins.filter(s => !hiddenIds.includes(s.medicine_id));

    // Apply weight adjustments (for sorting only)
    const weighted = filtered.map(s => {
      const weight = weightAdjustments.get(s.medicine_id) || 1;
      return { ...s, _sort_score: s.margin_pct * weight };
    });
    weighted.sort((a, b) => b._sort_score - a._sort_score);

    // Move pinned to top
    const pinned = weighted.filter(s => pinnedIds.includes(s.medicine_id));
    const rest = weighted.filter(s => !pinnedIds.includes(s.medicine_id));
    const sorted = [...pinned, ...rest];

    // STEP 6: Apply RBAC masking + build response
    const topRecommendationId = sorted.length > 0 ? sorted[0].medicine_id : null;

    const response = sorted.map((s, idx) => {
      const base: any = {
        medicine_id: s.medicine_id,
        name: s.name,
        brand: s.brand,
        generic_name: s.generic_name,
        strength: s.strength,
        dosage_form: s.dosage_form,
        unit: s.unit,
        sale_price: s.sale_price,
        stock: s.stock,
        is_top_recommendation: idx === 0,
        is_pinned: pinnedIds.includes(s.medicine_id),
      };

      if (isFinancialRole) {
        // Owner/Manager: full financial data
        base.margin_pct = s.margin_pct;
        base.margin_abs = s.margin_abs;
        base.batch_cost = s.batch_cost;
      }
      // Seller: NO margin data (masked)

      return base;
    });

    // STEP 7: Log search to SubstituteSearchLog
    await db.substituteSearchLog.create({
      data: {
        account_id: accountId,
        searched_medicine_id: searchedMedicineId,
        searched_medicine_name: searchedMedicineName,
        searched_generic: genericName,
        searched_strength: strength,
        substitutes_returned: response.length,
        top_recommendation_id: topRecommendationId,
        seller_id: sellerId,
        seller_name: sellerName,
        seller_role: role,
      },
    });

    return NextResponse.json({
      success: true,
      searched: {
        name: searchedMedicineName,
        generic: genericName,
        strength: strength,
      },
      substitutes: response,
      total: response.length,
      viewer_role: role,
    });
  } catch (error: any) {
    console.error('Substitute Switcher Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Substitute search failed' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/pharma/substitute-switcher
 * Returns substitute search logs (Owner/Manager only)
 */
export async function GET(req: NextRequest) {
  const role = req.headers.get('x-session-role') || '';
  const accountId = req.headers.get('x-session-account-id') || '';

  // RBAC: Owner/Manager only
  if (role !== 'owner' && role !== 'manager' && role !== 'admin') {
    return NextResponse.json(
      { success: false, error: 'Forbidden — audit logs are owner/manager only' },
      { status: 403 }
    );
  }

  try {
    const url = new URL(req.url);
    const days = parseInt(url.searchParams.get('days') || '30');
    const startDate = new Date(Date.now() - days * 86400000);

    const logs = await db.substituteSearchLog.findMany({
      where: { account_id: accountId, searched_at: { gte: startDate } },
      orderBy: { searched_at: 'desc' },
      take: 500,
    });

    return NextResponse.json({
      success: true,
      total: logs.length,
      logs,
    });
  } catch (error: any) {
    console.error('Substitute Audit Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
