import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60  // Railway FREE TIER: 10s max;

/**
 * FBR Tier-1 POS Integration API
 *
 * HONEST ASSESSMENT:
 * This is a CONFIGURABLE MODULE ready to connect once a store has their own
 * FBR credentials. It CANNOT be fully tested end-to-end without:
 *   1. A real FBR-registered business (NTN/STRN)
 *   2. FBR POS enrollment + API token
 *   3. FBR's sandbox/test environment (if one exists)
 *
 * What IS built:
 *   - Invoice structure with FBR fields (fbr_pos_invoice_id, fbr_pos_qr_data)
 *   - Settings page for store owner to enter FBR credentials
 *   - API call logic that sends invoice data to FBR's reporting endpoint
 *   - QR code generation placeholder (for receipt printing)
 *
 * What REMAINS UNTESTABLE without real credentials:
 *   - Whether FBR's API accepts the request format
 *   - Whether the QR code format matches FBR's specification
 *   - Real-time reporting behavior
 *
 * FBR's official POS integration documentation should be consulted at:
 * https://www.fbr.gov.pk/ (POS Integration section)
 *
 * This endpoint is called AFTER a sale is completed. If FBR credentials
 * are not configured (fbr_ntn is empty), it returns success with a note
 * that FBR reporting was skipped — the system works normally without FBR.
 */

interface FBRSaleReport {
  invoice_number: string;
  invoice_date: string;
  total_amount: number;
  tax_amount: number;
  items: Array<{
    name: string;
    quantity: number;
    unit_price: number;
    total: number;
    tax_rate: number;
  }>;
  customer_cnic?: string;
}

export async function POST(req: NextRequest) {
  try {
    // Role check — only owner/manager can trigger FBR reporting
    const role = req.headers.get('x-session-role') || '';
    if (role !== 'owner' && role !== 'admin' && role !== 'manager') {
      return NextResponse.json(
        { success: false, error: 'Forbidden — FBR reporting is owner/manager only' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { profile, sale }: { profile: any; sale: FBRSaleReport } = body;

    // Check if FBR is configured
    if (!profile?.fbr_ntn) {
      // FBR not configured — skip reporting (optional module)
      return NextResponse.json({
        success: true,
        fbr_reported: false,
        message: 'FBR not configured — invoice saved locally only. Configure FBR credentials in Settings to enable Tier-1 reporting.',
      });
    }

    // FBR IS configured — attempt to report to FBR
    // NOTE: The actual FBR API endpoint URL and request format must be
    // verified against FBR's official documentation. The URL below is a
    // PLACEHOLDER based on publicly available information about FBR's
    // POS integration. It WILL need to be updated with the correct
    // production or sandbox URL before this can work with real FBR.
    const FBR_API_URL = process.env.FBR_API_URL || 'https://pos.fbr.gov.pk/api/v1/invoices';

    const fbrPayload = {
      ntn: profile.fbr_ntn,
      strn: profile.fbr_strn,
      pos_id: profile.fbr_pos_id,
      pos_type: profile.fbr_pos_type || 'tier-1',
      invoice: {
        number: sale.invoice_number,
        date: sale.invoice_date,
        total: sale.total_amount,
        tax: sale.tax_amount,
        items: sale.items,
        customer_cnic: sale.customer_cnic || '',
      },
    };

    try {
      // Attempt to send to FBR
      // WARNING: This will fail with placeholder URL/credentials.
      // The try/catch ensures the sale is NOT blocked if FBR is unreachable.
      const fbrResponse = await fetch(FBR_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${profile.fbr_api_token}`,
        },
        body: JSON.stringify(fbrPayload),
        signal: AbortSignal.timeout(10000), // 10s timeout — don't block sale
      });

      if (fbrResponse.ok) {
        const fbrData = await fbrResponse.json();
        return NextResponse.json({
          success: true,
          fbr_reported: true,
          fbr_invoice_id: fbrData.invoice_id || fbrData.fbr_invoice_number,
          fbr_qr_data: fbrData.qr_code || fbrData.qr_data || '',
        });
      } else {
        // FBR returned an error — log it but don't block the sale
        const errText = await fbrResponse.text();
        console.error('FBR API error:', fbrResponse.status, errText);
        return NextResponse.json({
          success: true,
          fbr_reported: false,
          fbr_error: `FBR returned ${fbrResponse.status}. Invoice saved locally — retry FBR reporting later.`,
        });
      }
    } catch (fbrErr: any) {
      // Network error reaching FBR — don't block the sale
      console.error('FBR network error:', fbrErr.message);
      return NextResponse.json({
        success: true,
        fbr_reported: false,
        fbr_error: `FBR unreachable: ${fbrErr.message}. Invoice saved locally — retry FBR reporting later.`,
      });
    }
  } catch (error: any) {
    console.error('FBR Report Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'FBR reporting failed' },
      { status: 500 }
    );
  }
}
