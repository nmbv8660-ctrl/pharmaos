# Task: issue-2-12-13-createPortal-fix
**Agent:** full-stack-developer  
**Date:** Auto-generated  
**Scope:** Apply `createPortal(..., document.body)` to all remaining modal-rendering files to fix navbar overlap caused by Framer Motion `transform` stacking context.

---

## Context
Previous agent (issue-2-12-13) proved the fix pattern in `medicines-view.tsx` and `pos-billing.tsx`:
- Wrap each `fixed inset-0` modal JSX with `createPortal(..., document.body)`.
- Add `typeof document !== 'undefined' &&` guard before the portal call so SSR doesn't blow up.

This agent applied the same pattern to the 4 remaining files identified by the orchestrator.

---

## Files Modified (4 files, 7 modals)

### 1. `src/components/pharma/views/additional-features.tsx`
- Added `import { createPortal } from 'react-dom';`
- Wrapped modal at line ~131 (Process Return modal — `showForm`)
- Wrapped modal at line ~777 (New Online Order modal — `showForm`)
- Wrapped shared `Modal` component at line ~2426 (used by Payment/Purchase/Record-Payment forms) — every `<Modal>` usage now inherits the portal automatically

### 2. `src/components/pharma/views/dashboard-view.tsx`
- Added `import { createPortal } from 'react-dom';`
- Wrapped Invoice Detail modal at line ~553 (`selectedInvoice && ...`)

### 3. `src/components/pharma/views/operations-view.tsx`
- Added `import { createPortal } from 'react-dom';`
- Wrapped shared `Modal` component at line ~785 (used by Suppliers/Patients/Prescriptions/Expenses edit forms)

### 4. `src/components/pharma/views/payment-requests-panel.tsx`
- Added `import { createPortal } from 'react-dom';`
- Wrapped Screenshot modal at line ~275 (`selectedRequest && ...`)
- Wrapped Reject Reason modal at line ~301 (`showRejectModal && ...`)

---

## Implementation Notes
- For inline conditionals: changed `{cond && (<div className="fixed inset-0 ...">...</div>)}` → `{cond && typeof document !== 'undefined' && createPortal(<div className="fixed inset-0 ...">...</div>, document.body)}`
- Closing token `)}` becomes `, document.body)}`
- For shared `Modal` function components: returned `null` early if `typeof document === 'undefined'`, then `return createPortal(<div>...</div>, document.body)`. This means **every** call site of `<Modal>` inherits the portal fix automatically — no need to wrap each call.
- No modal content, styling, or logic was modified — only the wrapping changed.
- The `pos-billing.tsx` and `medicines-view.tsx` files were left untouched (they already had the fix per the orchestrator's note).

---

## Verification
- Ran `bun run lint` → **0 errors, 13 warnings** (all pre-existing unused eslint-disable directives — unrelated to this change).
- Verified dev server (`dev.log`) compiles cleanly with no new errors after the edits.

---

## Result
All `fixed inset-0` modals in the 4 target files now render through `createPortal(..., document.body)`, escaping the Framer Motion `transform`-created stacking context. Modals will now correctly overlay the top navbar instead of being clipped/offset below it.
