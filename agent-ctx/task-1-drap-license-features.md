# Task: DRAP Drug Sales License — Dashboard Banner + Settings Fields + Controlled Substance Sales Report

**Agent:** Z.ai Code (fullstack dev agent)
**Task ID:** task-1
**Date:** 2025

## Summary

Implemented three DRAP-compliance-focused features in the PharmaOS Next.js 16 project at `/home/z/my-project`:

1. **Dashboard License Expiry Banner** — `src/components/pharma/views/dashboard-view.tsx`
2. **Settings → DRAP Drug Sales License fields** — `src/components/pharma/views/operations-view.tsx` (SettingsTab)
3. **Reports → Controlled Substance Sales section** — `src/components/pharma/views/operations-view.tsx` (ReportsTab)

All three build on the `PharmacyProfile` interface extensions (`drug_sales_license_number?` and `drug_sales_license_expiry?`) that were already present in `src/lib/pharma/types.ts`.

## Files Modified

### 1. `src/components/pharma/views/dashboard-view.tsx`

- Added `Info` and `ShieldAlert` to the lucide-react import block.
- Inserted a `<LicenseExpiryBanner … />` invocation immediately after the KPI Stats Grid (between KPI cards and the "Charts & Lists" grid).
- Appended a new `LicenseExpiryBanner` component at the bottom of the file (after `function X()`).

**`LicenseExpiryBanner` logic:**
- **No expiry set** → subtle blue info banner using `Info` icon. Text: "DRAP Drug Sales License — Expiry Not Set" + "Add your DRAP Drug Sales License expiry in Settings to get renewal reminders." Includes "Open Settings" button that calls `onNavigate('settings')`.
- **Expired (daysUntil < 0)** → red critical banner using `ShieldAlert` icon (pulsing). Text: "DRAP Drug Sales License EXPIRED on [formatted date]. Renew immediately to avoid penalties." License number shown inline if present. Includes "Update License" button.
- **Expiring within 60 days** → amber warning banner using `AlertTriangle` icon. Text: "DRAP Drug Sales License expires in X days. Renew before [formatted date]." License number shown inline if present. Includes "Update License" button.
- **More than 60 days away** → renders `null` (no banner).

Date parsing: `new Date(expiry + 'T00:00:00')` to avoid TZ drift; today normalized to local midnight. Formatting via `toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })`.

Styling uses the dark theme: `immersive-card`, `border-{color}-500/30`, `bg-{color}-500/5`, `text-{color}-400`, with `flex flex-col sm:flex-row` for responsive layout.

### 2. `src/components/pharma/views/operations-view.tsx`

Added `ShieldAlert` and `FlaskConical` to the lucide-react import block.

#### SettingsTab changes

Inserted a new card titled "DRAP Drug Sales License" between the "Pharmacy Profile" card and the "Billing Settings" card. The new card contains:
- Header with `AlertTriangle` icon (amber) and "DRAP Compliance" badge
- Helper text explaining the renewal-reminder feature
- Two `Input` fields following the existing pattern:
  - "DRAP Drug Sales License Number" (text) → `profile.drug_sales_license_number`
  - "DRAP License Expiry Date" (date) → `profile.drug_sales_license_expiry`
- Both fields are bound via the same `setProfile({...profile, …})` pattern used by the rest of the form, so the existing "Save Settings" button persists them via `saveProfile()`.

Card has `border-brand/20` for a subtle accent.

#### ReportsTab changes

- Added `const [showControlled, setShowControlled] = useState(false);` for toggling the detailed table.
- Added controlled-substance calculation block right before the `return (`:
  - `controlledMedIds` — `Set<string>` of medicine IDs where `is_controlled_substance === true`.
  - `controlledSales` — sales filtered to those where `has_controlled_items === true` OR any line item's `medicine_id` is in `controlledMedIds`.
  - `totalControlledValue` — sum of `total_amount`.
  - `controlledMissingCnic` — count of controlled sales with no `buyer_cnic`.
  - `controlledMissingRx` — count of controlled sales with no `prescription_ref`.
- Inserted a new "Controlled Substance Sales — DRAP Inspection Readiness" card between the Payment Breakdown grid and the All Sales Records table.

**Card contents:**
- Header with `FlaskConical` icon (amber) + description + "View Details" / "Hide Details" toggle button (using `ShieldAlert` icon).
- KPI grid (2 cols on mobile, 4 on lg): Total Sales, Total Value, Missing CNIC (red if >0, brand if 0), Missing Rx Ref (same).
- Conditional compliance-gap warning row when missing CNIC or Rx > 0.
- Detailed table (shown when `showControlled === true`):
  - Columns: Date, Invoice #, Patient (md+), Items (sm+), Total Amount, Prescription Ref (lg+), Buyer CNIC (lg+)
  - Missing `prescription_ref` and `buyer_cnic` cells render as "— MISSING" in `text-red-400` to highlight compliance gaps.
  - Empty state shows `ShieldAlert` icon + "No controlled substance sales recorded".
  - Table scrolls in `max-h-96` with sticky header.

## Lint Status

```
$ cd /home/z/my-project && bun run lint
$ eslint .
---EXIT:0---
```

✅ **Lint passes with zero errors and zero warnings.**

## Dev Server Status

Dev server (`bun run dev`) auto-recompiled successfully after each edit — no compile errors in `dev.log`:
```
✓ Compiled in 228ms
✓ Compiled in 313ms
✓ Compiled in 259ms
✓ Compiled in 368ms
```

## Notes for Future Agents

- The `PharmacyProfile` interface in `src/lib/pharma/types.ts` already had `drug_sales_license_number?` and `drug_sales_license_expiry?` fields before this task — no schema migration was needed.
- `getProfile()` and `saveProfile()` from `@/lib/pharma/store` are the canonical accessors — both work against localStorage with the account-scoped `DATA_KEYS.PROFILE` key.
- The dashboard reads `profile` synchronously via `getProfile()` on every render (pre-existing pattern), so the license banner updates reactively after a Settings save + dashboard re-mount.
- The `Sale` interface (`src/lib/pharma/types.ts` lines 74-96) already exposes `buyer_cnic?`, `has_controlled_items?`, and `prescription_ref?` — the Reports tab leverages all three.
- The `Medicine` interface has `is_controlled_substance: boolean` (line 58) — used by the Reports filter to build the controlled-med ID set.
- All styling uses the existing dark theme tokens (`immersive-card`, `bg-slate-950/40`, `border-slate-800/50`, amber/red/blue `*/30` `*/5` `*/400` accents). No new global CSS was introduced.
- No existing functionality was removed or broken — all changes are purely additive.
