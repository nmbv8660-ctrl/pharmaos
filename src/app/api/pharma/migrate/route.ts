import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * Database Migration Endpoint
 *
 * Adds missing columns to the Medicine table in Supabase:
 * - conversion_factor (Int, default 1)
 * - conversion_factor_confidence (String, default "unknown")
 * - icon_category (String, nullable)
 * - icon_category_confidence (String, default "unknown")
 *
 * This endpoint is idempotent — safe to call multiple times.
 * If columns already exist, it reports success without changes.
 *
 * Usage: POST /api/pharma/migrate
 */
export async function POST(req: NextRequest) {
  try {
    const results: string[] = [];

    // Check + add each column using raw SQL (idempotent)
    const columnsToAdd = [
      {
        name: 'conversion_factor',
        sql: 'ALTER TABLE "Medicine" ADD COLUMN IF NOT EXISTS "conversion_factor" INTEGER NOT NULL DEFAULT 1;',
      },
      {
        name: 'conversion_factor_confidence',
        sql: 'ALTER TABLE "Medicine" ADD COLUMN IF NOT EXISTS "conversion_factor_confidence" TEXT NOT NULL DEFAULT \'unknown\';',
      },
      {
        name: 'icon_category',
        sql: 'ALTER TABLE "Medicine" ADD COLUMN IF NOT EXISTS "icon_category" TEXT;',
      },
      {
        name: 'icon_category_confidence',
        sql: 'ALTER TABLE "Medicine" ADD COLUMN IF NOT EXISTS "icon_category_confidence" TEXT NOT NULL DEFAULT \'unknown\';',
      },
    ];

    for (const col of columnsToAdd) {
      try {
        await db.$executeRawUnsafe(col.sql);
        results.push(`✅ ${col.name}: column ensured`);
      } catch (err: any) {
        results.push(`❌ ${col.name}: ${err.message}`);
      }
    }

    // Verify columns exist
    let verification: any[] = [];
    try {
      verification = await db.$queryRawUnsafe(`
        SELECT column_name, data_type, column_default
        FROM information_schema.columns
        WHERE table_name = 'Medicine'
        AND column_name IN ('conversion_factor', 'conversion_factor_confidence', 'icon_category', 'icon_category_confidence')
        ORDER BY column_name;
      `) as any[];
    } catch (err: any) {
      results.push(`⚠️ Verification query failed: ${err.message}`);
    }

    return NextResponse.json({
      success: true,
      message: 'Migration complete',
      results,
      verifiedColumns: verification.map((v: any) => ({
        name: v.column_name,
        type: v.data_type,
        default: v.column_default,
      })),
    });
  } catch (error: any) {
    console.error('Migration error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Migration failed' },
      { status: 500 }
    );
  }
}
