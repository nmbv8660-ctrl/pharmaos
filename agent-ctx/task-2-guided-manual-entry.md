# Task: Add "Guided Manual Entry" Mode to Bulk Import View

**Agent:** Z.ai Code (fullstack dev agent)
**Task ID:** task-2
**Date:** 2025

## Summary

Added a new "Guided Manual Entry" tab as the FIRST tab in the PharmaOS Bulk Import view (`src/components/pharma/views/bulk-import-view.tsx`). This mode is designed for store owners who need to onboard their existing inventory quickly — by reading medicine names off another screen, walking through shelves with a fast quick-add form, or uploading a shelf photo for AI text extraction. All existing tabs (AI Smart Import, CSV Upload, Invoice Parser) remain unchanged.

## Files Modified

### `src/components/pharma/views/bulk-import-view.tsx`

Single-file change, purely additive. Touched:

1. **Imports**
   - Added `Camera`, `Monitor` to the lucide-react import block.
   - Added `saveMedicines`, `getInventory`, `saveInventory` to the `@/lib/pharma/store` import (alongside the existing `bulkImportMedicines`, `getMedicines`).
   - `authFetch` was already imported from `@/lib/pharma/api-client` — reused for both the AI-enrich and delivery-scan-image calls.

2. **`EnrichedMedicine` interface**
   - Added optional `total_stock?: number` field so quick-add stock overrides can ride on the same payload that the existing AI-enrich flow produces.

3. **`ImportMode` type**
   - Extended from `'ai-smart' | 'csv-file' | 'invoice-parse'` to `'guided-manual' | 'ai-smart' | 'csv-file' | 'invoice-parse'` (new variant first).

4. **`BulkImportView` component**
   - Default `mode` state changed from `'ai-smart'` to `'guided-manual'` so the new tab is the landing tab.
   - Mode-selector grid changed from `md:grid-cols-3` to `md:grid-cols-2 lg:grid-cols-4` to fit four cards cleanly on desktop.
   - Added a new `<ModeCard>` for Guided Manual Entry at the top, using `Monitor` icon, with the `NEW` badge. Subtitle: "Doosri screen dekh kar likhein ya shelf se add karein".
   - Added `{mode === 'guided-manual' && <GuidedManualEntry />}` to the conditional render block, BEFORE the existing three modes.

5. **New `GuidedManualEntry` component** (defined just above `AISmartImport`, marked `// ============ MODE: GUIDED MANUAL ENTRY ============`)

### GuidedManualEntry Component — Feature Breakdown

**(a) Dictation Mode** — large 280px textarea with `font-mono` styling where the user reads medicine names off their old software/Excel/supplier screen. Framing in the panel header is "Dictation — Read From Another Screen" (distinct from the AI Smart Import's "paste supplier list" framing). Below the textarea, a small footer shows how many names were detected and warns when ≥50 names will require multiple AI batches.

**(b) Quick-Add Form** — three-field inline form (Name, Price (PKR), Stock Qty) in the right column. All three fields listen for `Enter` via `handleQuickAddKeyDown`, which calls `handleQuickAdd`. Each add appends to `quickAddList` and clears the inputs so the user can immediately type the next product. Added items render in a scrollable list (`max-h-56 overflow-y-auto`) below the form, with each row showing name + Rs price + stock count + a `Trash2` remove button (with `aria-label`). A "Clear all" link appears when the list is non-empty. Empty state shows a dashed-border placeholder.

**(c) Photo-to-AI Bridge** — a thin input row at the top of the dictation panel with a `Camera` icon, a label showing the last photo filename (or hint text), and an "Upload Shelf Photo" button. Clicking it opens the native file picker (`accept="image/*"`). On file selection, `FileReader.readAsDataURL()` converts the image to a base64 data URL, which is POSTed to `/api/pharma/delivery-scan-image` via `authFetch` with `{ imageData, catalog: '' }` (empty catalog — onboarding new inventory, no existing matches needed). The endpoint uses the VLM to read text from the image and returns `{ items: [{ medicine_name, ... }] }`. We extract all `medicine_name` values, filter to non-empty strings, and APPEND them (joined by newlines) to the dictation textarea for the user to review. Errors display in an amber warning box. The file input value is reset after each pick so the same file can be re-selected.

**(d) Batch Controls** — a full-width card below the input row showing:
   - A `Package` icon tile + "Current Batch: N medicines" headline, broken down as "X from dictation + Y quick-added".
   - A big `glow-btn` "Import N Medicines" button (right-aligned, full-width on mobile) that triggers `handleEnrich`.
   - During processing: a brand-to-emerald gradient progress bar + `Processed: D / T` + estimated seconds remaining (clamped to ≥0 with `Math.max(0, …)`).
   - Validation errors (e.g., empty batch) show in an amber box.

### Enrichment Flow (handleEnrich)

- Combines `dictationNames` (each as `{ source: 'dictation' }`) with `quickAddList` (each as `{ source: 'quick' }`) into `batchMedicines`.
- Builds an `overrideMap` keyed by lowercased name from quick-added items that have `sale_price > 0` or `stock > 0`.
- Iterates in batches of 50 (matching AI Smart Import's pacing), calling `authFetch('/api/pharma/ai-enrich', { method: 'POST', body: JSON.stringify({ names: batch }) })`.
- For each enriched medicine, looks up the override by `m.name` (and falls back to `m.original_name` — what the user actually typed), then overrides:
  - `sale_price` (from quick-add)
  - `purchase_price` = `Math.round(sale_price * 0.85)` (derived)
  - `mrp` = `Math.round(sale_price * 1.1)` (derived)
  - `total_stock` (from quick-add)
- 500ms delay between batches to avoid rate limiting. Failed batches are logged but don't abort the run.

### Save Flow (handleImport)

- Calls `bulkImportMedicines(enriched as any)` — same pattern as AI Smart Import. This creates medicines with `total_stock: 0` and optional expiry-only inventory records.
- For quick-added items with `stock > 0`: post-processes by reading `getMedicines()` + `getInventory()`, iterating from the tail (recently-imported medicines are at the end), and for each name match:
  - Sets `med.total_stock = stock`
  - Pushes a new inventory record `{ id: 'inv-init-<ts>-<idx>', batch_number: 'BN-INITIAL', quantity: stock, initial_quantity: stock, expiry_date: med.nearest_expiry || '', purchase_price: med.purchase_price }`
  - This mirrors the canonical `receiveStock` pattern (update Medicine.total_stock AND create an inventory batch).
- Saves updated medicines + inventory, then resets all state and shows a success alert.

### Preview Panel

- Bottom immersive card showing enriched medicines with the same row layout as AI Smart Import, plus a `Stock: N` badge (brand-tinted) when `med.total_stock != null && med.total_stock > 0`.
- "Save All N" button (top-right) triggers `handleImport`.
- Empty state shows `Bot` icon + "Enriched medicines will appear here".
- Success state shows `CheckCircle` + "N medicines imported!" + "Import more" reset link.

## Lint Status

```
$ cd /home/z/my-project && bun run lint
$ eslint .
---EXIT:0---
```

✅ **Lint passes with zero errors and zero warnings.**

## Dev Server Status

```
$ curl -s -o /dev/null -w "HTTP %{http_code} in %{time_total}s\n" http://localhost:3000/
HTTP 200 in 0.028197s

$ tail dev.log
✓ Compiled in 366ms
✓ Compiled in 93ms
✓ Compiled in 186ms
✓ Compiled in 96ms
✓ Compiled in 255ms
 GET / 200 in 630ms (compile: 52ms, render: 579ms)
 GET / 200 in 27ms (compile: 4ms, render: 23ms)
```

✅ **Dev server compiles cleanly and serves HTTP 200** with no errors or warnings in `dev.log`.

## Notes for Future Agents

- The `/api/pharma/delivery-scan-image` endpoint accepts `{ imageData: <base64-data-url>, catalog: <string> }`. When called with `catalog: ''`, it returns all extracted medicine names unmatched — exactly what we want for the photo-bridge flow on a fresh onboarding (no catalog to match against yet).
- The endpoint's `maxDuration = 120` seconds — large shelf photos may take a while. The UI shows "Reading Photo..." with a spinner; if the request exceeds the timeout, the catch block displays the error message in the amber box.
- `bulkImportMedicines` always sets `total_stock: 0` and omits `total_stock` from its `Omit<Medicine, 'id' | 'status' | 'total_stock'>` parameter type. To honor quick-add stock entries, we MUST post-process via `getMedicines() → mutate → saveMedicines()` after `bulkImportMedicines`, AND create a corresponding inventory record (mirroring the `receiveStock` pattern). This is implemented in `handleImport`.
- The `EnrichedMedicine.total_stock?: number` field is informational in the preview (the badge) — the actual stock save happens in the post-processing step, not via the enriched payload.
- The mode-selector grid was bumped from 3 to 4 columns on `lg:` to keep all four ModeCards visible on one row at desktop widths. On `md:` (tablets), it's 2 columns × 2 rows. On mobile, single column.
- Default tab is now `'guided-manual'` — the user explicitly wanted it as the FIRST tab and the new landing experience. The previous default `'ai-smart'` is now the second tab.
- The file input value is explicitly reset to `''` after each photo pick (in the `onChange` handler) so users can re-upload the same filename if needed.
- `authFetch` automatically attaches the `Authorization` header and sets `Content-Type: application/json` when a body is provided — no need to set headers manually for the image-enrich or AI-enrich calls.
