'use client';

/**
 * BulkProcessorView — PharmaOS Bulk Medicine Processor UI
 *
 * Provides 3 input formats (Paste Text/CSV, Upload CSV/Excel, Upload Image),
 * processing controls (Fast vs Review mode), results table with flags, and
 * a save section that commits approved items via bulkProcessMedicines().
 */

import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import {
  Upload, FileText, Image as ImageIcon, Clipboard, Zap, Eye,
  CheckCircle, AlertTriangle, XCircle, Loader2, Save, Rocket,
  FileSpreadsheet, Check, RefreshCw, Info, X, Layers, Package,
  AlertCircle, ChevronRight, Database, Tag, MessageSquare, Send, Clock, History
} from 'lucide-react';
import {
  parseCSVText, parseRawText, parseDate,
  matchAgainstInventory, validateItem, processBulkItems, saveProcessedItems
} from '@/lib/pharma/bulk-processor';
import type {
  BulkItem, ProcessedItem, ProcessingSummary, ProcessingMode
} from '@/lib/pharma/bulk-processor';
import { bulkProcessMedicines, getMedicines, getCurrentAccountId, updateConversionFactors, updateIconCategories } from '@/lib/pharma/store';
import {
  createBulkSession, getActiveSession, getSessionInfo, applySessionChange, clearSession,
  type BulkEditSession, type BatchMedicineRecord
} from '@/lib/pharma/bulk-session';
import {
  addUploadHistory, getUploadHistory, getHistoryMinutesRemaining, deleteUploadHistory, clearUploadHistory,
  type UploadHistoryEntry
} from '@/lib/pharma/upload-history';
import {
  addToReviewQueue, getReviewQueue, approveReviewQueueItem,
  deleteReviewQueueItem, updateReviewQueueItem,
  type ReviewQueueItem
} from '@/lib/pharma/review-queue';
import { authFetch } from '@/lib/pharma/api-client';
import { parseDateInput, formatDisplay, isDateAmbiguous } from '@/lib/pharma/date-utils';
import { AmbiguousDateBatchDialog, type AmbiguousDateEntry } from '@/components/pharma/date-picker';
import { resizeImageForOCR } from '@/lib/pharma/image-utils';

type InputTab = 'paste' | 'csv' | 'image';
type PasteFormat = 'csv' | 'raw';
type MainTab = 'processor' | 'review';

// ============================================================
// Helper: normalize expiry date to ISO YYYY-MM-DD
// Uses new date-utils with ambiguity detection
// ============================================================
function normalizeExpiry(dateStr: string): string {
  const parsed = parseDateInput(dateStr);
  if (parsed.iso) return parsed.iso;
  // Fallback: return original string (store layer will treat as raw)
  return dateStr;
}

// ============================================================
// Helper: build a save payload from a ProcessedItem
// ============================================================
function toSavePayload(item: ProcessedItem) {
  return {
    medicine_name: item.medicine_name,
    price: item.price as number,
    stock_quantity: item.stock_quantity as number,
    expiry_date: normalizeExpiry(item.expiry_date as string),
    match_type: (item.match_type === 'ambiguous' ? 'new' : item.match_type) as 'new' | 'update',
    matched_medicine_id: item.matched_medicine_id,
    units_per_pack: item.units_per_pack || undefined, // FEATURE: Pass packaging info
  };
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export function BulkProcessorView() {
  // --- Top-level tab: 'processor' (main bulk upload) vs 'review' (Review Queue) ---
  const [mainTab, setMainTab] = useState<MainTab>('processor');

  // --- Input state ---
  const [activeTab, setActiveTab] = useState<InputTab>('paste');
  const [pasteFormat, setPasteFormat] = useState<PasteFormat>('csv');
  const [pasteText, setPasteText] = useState('');
  const [parsedItems, setParsedItems] = useState<BulkItem[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string | null>(null);

  // --- Processing state ---
  const [mode, setMode] = useState<ProcessingMode>('fast');
  const [processing, setProcessing] = useState(false);
  const [summary, setSummary] = useState<ProcessingSummary | null>(null);

  // --- Save state ---
  const [saving, setSaving] = useState(false);
  const [saveResult, setSaveResult] = useState<{ saved: number; updated: number; errors: string[]; savedIds: string[]; updatedIds: string[] } | null>(null);
  const [fastAutoSaved, setFastAutoSaved] = useState<{ saved: number; updated: number } | null>(null);

  // --- UI state ---
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
  // DATE AMBIGUITY: tracks items with ambiguous expiry dates (day/month both ≤ 12)
  const [ambiguousDateEntries, setAmbiguousDateEntries] = useState<AmbiguousDateEntry[]>([]);
  const [pendingSavePayloads, setPendingSavePayloads] = useState<any[] | null>(null);

  // --- Per-row action state (3-button flagged items) ---
  // When set, shows an inline Edit form for that item
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<{ name: string; price: string; stock: string; expiry: string }>({ name: '', price: '', stock: '', expiry: '' });
  // Per-row action feedback (inline message)
  const [rowActionMsg, setRowActionMsg] = useState<{ idx: number; msg: string; type: 'success' | 'error' | 'info' } | null>(null);
  // Per-row loading state
  const [rowActionLoading, setRowActionLoading] = useState<number | null>(null);

  // --- Review Queue state (Phase 3) ---
  const [reviewQueue, setReviewQueue] = useState<ReviewQueueItem[]>([]);
  // Edit form for review queue items
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [reviewEditForm, setReviewEditForm] = useState<{ name: string; price: string; stock: string; expiry: string }>({ name: '', price: '', stock: '', expiry: '' });
  const [reviewActionMsg, setReviewActionMsg] = useState<{ id: string; msg: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [reviewActionLoading, setReviewActionLoading] = useState<string | null>(null);

  // --- Conversion Factor batch dialog state ---
  const [conversionDialogItems, setConversionDialogItems] = useState<Array<{
    medicine_id: string;
    name: string;
    original_box_qty: number;
    currentFactor: number;
    inputFactor: string;
  }>>([]);
  const [conversionDialogOpen, setConversionDialogOpen] = useState(false);
  const [conversionSaving, setConversionSaving] = useState(false);
  const [conversionResult, setConversionResult] = useState<string | null>(null);
  // Icon category review state (same dialog as conversion-factor)
  const [iconCategoryInputs, setIconCategoryInputs] = useState<Record<string, string>>({});

  // --- Filter state for clickable stat cards ---
  // null = show all; otherwise filter by match_type or status
  type StatFilter = 'new' | 'update' | 'ambiguous' | 'clean' | 'flagged' | 'failed' | null;
  const [statFilter, setStatFilter] = useState<StatFilter>(null);

  // --- 30-minute edit session state ---
  const [editSession, setEditSession] = useState<BulkEditSession | null>(null);
  const [sessionMinutesLeft, setSessionMinutesLeft] = useState(0);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string; pendingChange?: any }>>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // --- 50-minute upload history state ---
  // Each upload has its own independent 50-min timer.
  // History expiry ONLY removes the UI record — it does NOT delete saved medicines.
  const [uploadHistory, setUploadHistory] = useState<UploadHistoryEntry[]>([]);
  const [viewingHistoryId, setViewingHistoryId] = useState<string | null>(null); // when set, show that history's full results
  const [historyPage, setHistoryPage] = useState(0); // pagination for history results table
  const [historyFilter, setHistoryFilter] = useState<'new' | 'update' | 'ambiguous' | 'clean' | 'flagged' | 'failed' | null>(null); // filter for history results
  const HISTORY_PAGE_SIZE = 50;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // ============================================================
  // 30-Minute Session Timer — check expiry every 30 seconds
  // ============================================================

  // On mount: load any existing session from localStorage (so it survives page reloads)
  useEffect(() => {
    const accountId = getCurrentAccountId();
    if (!accountId) return;
    const info = getSessionInfo(accountId);
    if (info.session && !info.isExpired) {
      setEditSession(info.session);
      setSessionMinutesLeft(info.minutesRemaining);
    } else if (info.session && info.isExpired) {
      setSessionExpired(true);
    }
    // Load upload history (50-min window, independent per upload)
    setUploadHistory(getUploadHistory(accountId));
  }, []);

  // Refresh upload history every 60 seconds (to update countdowns + remove expired)
  useEffect(() => {
    const accountId = getCurrentAccountId();
    if (!accountId) return;
    const interval = setInterval(() => {
      setUploadHistory(getUploadHistory(accountId));
    }, 60000); // refresh every 60s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!editSession) return;
    const checkExpiry = () => {
      const info = getSessionInfo(editSession.account_id);
      setSessionMinutesLeft(info.minutesRemaining);
      if (info.isExpired) {
        setSessionExpired(true);
        setEditSession(null);
      }
    };
    checkExpiry(); // Check immediately
    const interval = setInterval(checkExpiry, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, [editSession]);

  // ============================================================
  // Handlers
  // ============================================================

  // Parse the pasted text using selected format
  const handleParsePaste = () => {
    setError(null);
    setNotice(null);
    if (!pasteText.trim()) {
      setError('Input text khali hai. Pehle data paste karein.');
      return;
    }
    try {
      const items = pasteFormat === 'csv'
        ? parseCSVText(pasteText)
        : parseRawText(pasteText);
      if (items.length === 0) {
        setError('Koi valid rows parse nahi hui. Format check karein.');
        return;
      }
      setParsedItems(items);
      setNotice(`${items.length} rows parse ho gayi. Ab "Process Items" par click karein.`);
    } catch (e: any) {
      setError(`Parse error: ${e?.message || e}`);
    }
  };

  // CSV/Excel file upload — read as text, call parseCSVText
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setNotice(null);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = (ev.target?.result as string) || '';
      if (!text.trim()) {
        setError('File khali hai ya text ke roop mein read nahi ho saki. .xlsx/.xls ke liye CSV export karke upload karein.');
        return;
      }
      try {
        const items = parseCSVText(text);
        if (items.length === 0) {
          setError('File se koi valid rows parse nahi hui. Header format check karein.');
          return;
        }
        setParsedItems(items);
        setNotice(`${items.length} rows parse ho gayi from "${file.name}". Ab "Process Items" par click karein.`);
      } catch (err: any) {
        setError(`File parse error: ${err?.message || err}`);
      }
    };
    reader.onerror = () => setError('File read nahi ho saki. Dobara try karein.');
    reader.readAsText(file);
  };

  // Image upload — real OCR extraction using delivery-scan-image API
  const [imageProcessing, setImageProcessing] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]); // base64 data URLs

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError(null);
    setNotice(null);
    setImageProcessing(true);

    try {
      const newImages: string[] = [];
      const allParsedItems: BulkItem[] = [];

      for (let fi = 0; fi < files.length; fi++) {
        const file = files[fi];
        setImageFileName(file.name);

        // Read file as base64 — PERF: Resize before sending to VLM
        const base64 = await resizeImageForOCR(file, 1280, 0.8);

        newImages.push(file.name);

        // Call the delivery-scan-image API for OCR extraction
        const { authFetch } = await import('@/lib/pharma/api-client');
        const res = await authFetch('/api/pharma/delivery-scan-image', {
          method: 'POST',
          body: JSON.stringify({ imageData: base64, catalog: '' }),
        });

        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          const text = await res.text();
          throw new Error(`Server returned non-JSON response (${res.status}). ${text.substring(0, 100)}`);
        }

        const json = await res.json();
        if (!json.success) throw new Error(json.error || `OCR failed for ${file.name}`);

        const ocrItems = json.items || [];

        // Convert OCR items to BulkItem format with field-level confidence flags
        for (let i = 0; i < ocrItems.length; i++) {
          const item = ocrItems[i];
          const flags: string[] = [];

          // Field-level low-confidence detection
          if (item.confidence === 'low' || item.confidence === 'medium') {
            if (!item.medicine_name || item.confidence === 'low') {
              flags.push(`Medicine name low-confidence (OCR: "${item.confidence || 'unknown'}")`);
            }
            if (!item.purchase_price || item.purchase_price === 0) {
              flags.push('Price not clearly readable from image');
            }
            if (!item.quantity || item.quantity === 0) {
              flags.push('Quantity not clearly readable from image');
            }
            if (!item.expiry_date) {
              flags.push('Expiry date not clearly readable from image');
            }
          }

          allParsedItems.push({
            medicine_name: item.medicine_name || '',
            price: item.purchase_price ? Number(item.purchase_price) : null,
            stock_quantity: item.quantity ? Number(item.quantity) : null,
            expiry_date: item.expiry_date || null,
            confidence_flags: flags,
            source_format: 'image',
            row_index: allParsedItems.length,
          });
        }
      }

      setUploadedImages(newImages);

      if (allParsedItems.length > 0) {
        setParsedItems(allParsedItems);
        setNotice(`${allParsedItems.length} items extracted from ${newImages.length} image(s). Review and process karein.`);
      } else {
        setError('No medicine items detected in the image(s). Try a clearer photo or different angle.');
      }
    } catch (err: any) {
      setError(err.message || 'Image OCR processing failed');
    } finally {
      setImageProcessing(false);
    }
    e.target.value = '';
  };

  // Process parsed items through validation engine
  const [progress, setProgress] = useState<{ processed: number; total: number } | null>(null);

  const handleProcess = async () => {
    if (parsedItems.length === 0) {
      setError('Pehle input parse karein (Paste / Upload CSV).');
      return;
    }
    setError(null);
    setNotice(null);
    setProcessing(true);
    setSummary(null);
    setSaveResult(null);
    setFastAutoSaved(null);
    setSelectedIndices(new Set());
    setProgress({ processed: 0, total: parsedItems.length });

    try {
      const existingMeds = getMedicines();
      // ASYNC chunked processing — yields to UI between chunks, prevents freeze
      const result = await processBulkItems(parsedItems, existingMeds, mode, (processed, total) => {
        setProgress({ processed, total });
      });
      setSummary(result);
      setProgress(null);

      // Add to 50-minute upload history (each upload has its own independent timer)
      // CRITICAL: History expiry (after 50 min) ONLY removes this UI record.
      // It does NOT delete or revert any medicines saved to inventory.
      const acctId = getCurrentAccountId();
      if (acctId) {
        addUploadHistory(acctId, result, fileName);
        setUploadHistory(getUploadHistory(acctId));
      }

      if (mode === 'fast' && result.clean_count > 0) {
        // Auto-save ONLY clean items with match_type 'new' or 'update'.
        // AMBIGUOUS items are NEVER auto-saved — they need user review even if
        // they have no validation flags (e.g., valid price/stock/expiry but
        // the medicine name only partially matched an existing entry).
        // This prevents silent creation of duplicate medicines.
        //
        // STRUCTURAL FIX: The `clean_count` stat includes ambiguous-clean items
        // that are NOT saved here. We now split the stat into `clean_saved_count`
        // (actually auto-saved) vs `clean_review_count` (needs review, NOT saved).
        // The UI must use these split numbers so it never shows "80 Clean" when
        // only 50 were actually saved.
        const cleanPayloads = result.items
          .filter(it => it.status === 'clean')
          .filter(it => it.match_type === 'new' || it.match_type === 'update')
          .filter(it => it.price !== null && it.stock_quantity !== null && it.expiry_date && it.medicine_name)
          .map(toSavePayload);

        if (cleanPayloads.length > 0) {
          // ============================================================
          // DATE AMBIGUITY CHECK: Before saving, detect any items where
          // the expiry date is ambiguous (both day and month ≤ 12).
          // If found, show the AmbiguousDateBatchDialog and BLOCK the save
          // until the user confirms each date.
          // ============================================================
          const ambiguousEntries: AmbiguousDateEntry[] = [];
          cleanPayloads.forEach((payload, idx) => {
            const dateStr = payload.expiry_date as string;
            if (dateStr && isDateAmbiguous(dateStr)) {
              const parsed = parseDateInput(dateStr);
              if (parsed.day && parsed.month && parsed.year) {
                ambiguousEntries.push({
                  rowIndex: idx,
                  medicineName: payload.medicine_name,
                  rawDate: dateStr,
                  day: parsed.day,
                  month: parsed.month,
                  year: parsed.year,
                });
              }
            }
          });

          if (ambiguousEntries.length > 0) {
            // BLOCK save — show ambiguous date dialog
            setAmbiguousDateEntries(ambiguousEntries);
            setPendingSavePayloads(cleanPayloads);
            setNotice(`⚠️ ${ambiguousEntries.length} item(s) have ambiguous expiry dates (day/month both ≤ 12). Please confirm the correct dates before saving.`);
            return; // Don't save yet
          }

          const res = await bulkProcessMedicines(cleanPayloads);
          // READ-BACK VERIFICATION: bulkProcessMedicines now re-reads from
          // localStorage and only returns VERIFIED saved/updated counts.
          // If res.saved < cleanPayloads.length, some items failed to persist
          // and the errors array will contain "READ-BACK VERIFICATION FAILED"
          // messages. We surface these honestly to the user.
          setFastAutoSaved({ saved: res.saved, updated: res.updated });

          // CONVERSION FACTOR: Show dialog ONLY for items AI couldn't guess
          showConversionDialog({ savedIds: res.savedIds, updatedIds: res.updatedIds, needsReviewIds: res.needsReviewIds });

          // HONEST ERROR REPORTING: if verification found silent failures,
          // show them immediately (don't hide behind a "success" message)
          if (res.errors.length > 0) {
            const verificationFailures = res.errors.filter(e => e.includes('READ-BACK VERIFICATION FAILED'));
            if (verificationFailures.length > 0) {
              setError(`⚠️ SAVE VERIFICATION FAILED: ${verificationFailures.length} of ${cleanPayloads.length} items were reported as saved but could NOT be read back from storage. They are NOT in your inventory. Errors: ${verificationFailures.slice(0, 2).join('; ')}${verificationFailures.length > 2 ? ` (+${verificationFailures.length - 2} more)` : ''}`);
            }
          }

          // Create 30-minute edit session for the saved batch — uses VERIFIED IDs only
          createEditSessionFromBatch(result.items, cleanPayloads, { savedIds: res.savedIds, updatedIds: res.updatedIds });
        } else {
          // No items were auto-saved (all clean items were ambiguous)
          setFastAutoSaved({ saved: 0, updated: 0 });
          // SURFACE the ambiguous-clean items explicitly so the user knows
          // they need manual review — they are NOT saved
          if (result.clean_review_count > 0) {
            setNotice(`ℹ️ ${result.clean_review_count} items passed validation but have ambiguous matches — they need manual review and are NOT auto-saved. Switch to Review Mode to process them.`);
          }
        }
      } else if (mode === 'review') {
        // Pre-select all clean items for convenience
        const cleanIdx = new Set<number>();
        result.items.forEach((it, idx) => {
          if (it.status === 'clean') cleanIdx.add(idx);
        });
        setSelectedIndices(cleanIdx);
      }
    } catch (e: any) {
      setError(`Processing error: ${e?.message || e}`);
    } finally {
      setProcessing(false);
      setProgress(null);
    }
  };

  // Toggle a row's checkbox
  const toggleSelect = (idx: number) => {
    setSelectedIndices(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  // Approve all clean rows at once
  const approveAllClean = () => {
    if (!summary) return;
    const next = new Set(selectedIndices);
    summary.items.forEach((it, idx) => {
      if (it.status === 'clean') next.add(idx);
    });
    setSelectedIndices(next);
    setNotice(`${summary.clean_count} clean items approved.`);
  };

  // Confirm current selection (UX feedback)
  const approveSelected = () => {
    if (selectedIndices.size === 0) {
      setError('Pehle kam az kam ek row select karein.');
      return;
    }
    setError(null);
    setNotice(`${selectedIndices.size} items approved. Ab "Save Approved Items" par click karein.`);
  };

  // Save approved items to the store
  const handleSave = async () => {
    if (!summary) return;
    if (selectedIndices.size === 0) {
      setError('Koi items approved nahi. Pehle checkboxes check karein ya "Approve All Clean" use karein.');
      return;
    }
    setError(null);
    setNotice(null);
    setSaving(true);

    // TIMEOUT: If bulkProcessMedicines takes longer than 60 seconds (e.g.,
    // DB connection hangs), abort and show an error instead of staying
    // stuck on "Saving..." forever.
    const SAVE_TIMEOUT_MS = 60000;
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Save timed out after 60 seconds. Database may be busy — please try again.')), SAVE_TIMEOUT_MS);
    });

    try {
      // CRITICAL: In Fast Mode, clean new/update items were ALREADY auto-saved.
      // The Save Approved Items button must NOT re-save them — that causes duplicates.
      // Filter out items that were already auto-saved (clean + new/update in Fast Mode).
      const isAlreadyAutoSaved = (item: ProcessedItem): boolean => {
        return mode === 'fast' && fastAutoSaved !== null &&
               item.status === 'clean' &&
               (item.match_type === 'new' || item.match_type === 'update');
      };

      const toSave = summary.items
        .filter((_, idx) => selectedIndices.has(idx))
        .filter(it => !isAlreadyAutoSaved(it)) // Prevent double-save
        .filter(it => it.price !== null && it.stock_quantity !== null && it.expiry_date && it.medicine_name)
        .map(toSavePayload);

      if (toSave.length === 0) {
        setError('Selected items mein se koi valid nahi (missing required fields).');
        setSaving(false);
        return;
      }

      // Use saveProcessedItems to get a preview count (for logging/UX)
      const preview = saveProcessedItems(summary, selectedIndices);
      void preview; // kept for potential future UX use

      // Race the save against a timeout — if DB hangs, show error instead of
      // staying stuck on "Saving..." forever.
      const res = await Promise.race([
        bulkProcessMedicines(toSave),
        timeoutPromise,
      ]);
      setSaveResult(res);

      // HONEST error handling: bulkProcessMedicines now returns VERIFIED counts
      // (read-back verification). res.saved/res.updated only count items that
      // were confirmed to actually exist in the data store after saving.
      // res.errors may contain "READ-BACK VERIFICATION FAILED" entries for
      // items that were reported as saved but couldn't be read back.
      const totalAttempted = toSave.length;
      const totalSucceeded = res.saved + res.updated;
      const verificationFailures = res.errors.filter(e => e.includes('READ-BACK VERIFICATION FAILED'));

      if (verificationFailures.length > 0) {
        // SILENT SAVE FAILURE detected by read-back verification
        setError(`⚠️ SAVE VERIFICATION FAILED: ${verificationFailures.length} of ${totalAttempted} items were reported as saved but could NOT be read back from storage. They are NOT in your inventory. Errors: ${verificationFailures.slice(0, 2).join('; ')}${verificationFailures.length > 2 ? ` (+${verificationFailures.length - 2} more)` : ''}`);
        setNotice(null);
      } else if (totalSucceeded === 0 && totalAttempted > 0) {
        // ALL items failed — show honest error
        setError(`❌ Save FAILED: 0 of ${totalAttempted} items saved. ${res.errors.length} errors: ${res.errors.slice(0, 3).join('; ')}${res.errors.length > 3 ? ` (+${res.errors.length - 3} more)` : ''}`);
        setNotice(null);
      } else if (res.errors.length > 0) {
        // PARTIAL success — show warning with error count
        setNotice(`⚠️ ${res.saved} new + ${res.updated} updated saved, BUT ${res.errors.length} items failed: ${res.errors.slice(0, 2).join('; ')}${res.errors.length > 2 ? ` (+${res.errors.length - 2} more)` : ''}`);
      } else {
        // FULL success
        setNotice(`✅ ${res.saved} new + ${res.updated} updated medicines save ho gaye! (Read-back verified)`);
      }
      // Create 30-minute edit session for the saved batch
      if (totalSucceeded > 0) {
        createEditSessionFromBatch(summary.items, toSave, { savedIds: res.savedIds, updatedIds: res.updatedIds });
      }
      setSelectedIndices(new Set());
    } catch (e: any) {
      setError(`Save error: ${e?.message || e}`);
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // PHASE 3: Per-row actions for flagged items (3 buttons)
  // ============================================================
  // 1. Confirm & Add As-Is → save item to inventory with original values
  // 2. Edit & Add → show inline edit form, then save with edited values
  // 3. Move to Review → move to Review Queue tab (persisted to DB)
  // ============================================================

  // Action 1: Confirm & Add As-Is (save with original values)
  const handleConfirmAddAsIs = async (idx: number) => {
    if (!summary) return;
    const item = summary.items[idx];
    if (!item) return;

    // Validate required fields
    if (!item.medicine_name?.trim()) {
      setRowActionMsg({ idx, msg: '❌ Medicine name missing', type: 'error' });
      return;
    }
    if (!item.price || item.price <= 0) {
      setRowActionMsg({ idx, msg: `❌ Invalid price: ${item.price}`, type: 'error' });
      return;
    }
    if (item.stock_quantity === null || item.stock_quantity === undefined || item.stock_quantity < 0) {
      setRowActionMsg({ idx, msg: `❌ Invalid stock: ${item.stock_quantity}`, type: 'error' });
      return;
    }
    if (!item.expiry_date) {
      setRowActionMsg({ idx, msg: '❌ Expiry date missing', type: 'error' });
      return;
    }

    setRowActionLoading(idx);
    setRowActionMsg(null);
    try {
      const payload = toSavePayload(item);
      const res = await bulkProcessMedicines([payload]);
      if (res.saved > 0 || res.updated > 0) {
        setRowActionMsg({ idx, msg: `✅ ${res.saved > 0 ? `Added (${res.saved} new)` : `Updated (${res.updated})`}`, type: 'success' });
        // Mark item as processed — remove from visible list after 2s
        setTimeout(() => {
          if (summary) {
            const newItems = [...summary.items];
            newItems[idx] = { ...newItems[idx], status: 'clean' as const };
            setSummary({ ...summary, items: newItems });
            setRowActionMsg(null);
          }
        }, 2000);
      } else {
        setRowActionMsg({ idx, msg: `❌ Save failed: ${res.errors.join('; ') || 'Unknown error'}`, type: 'error' });
      }
    } catch (e: any) {
      setRowActionMsg({ idx, msg: `❌ Error: ${e?.message || e}`, type: 'error' });
    } finally {
      setRowActionLoading(null);
    }
  };

  // Action 2a: Show Edit form for an item
  const handleEditAddShow = (idx: number) => {
    if (!summary) return;
    const item = summary.items[idx];
    if (!item) return;
    setEditingIdx(idx);
    setEditForm({
      name: item.medicine_name || '',
      price: item.price?.toString() || '',
      stock: item.stock_quantity?.toString() || '',
      expiry: item.expiry_date || '',
    });
    setRowActionMsg(null);
  };

  // Action 2b: Save edited item
  const handleEditAddSave = async () => {
    if (editingIdx === null || !summary) return;

    // Validate edited values
    if (!editForm.name.trim()) {
      setRowActionMsg({ idx: editingIdx, msg: '❌ Name cannot be empty', type: 'error' });
      return;
    }
    const priceNum = parseFloat(editForm.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      setRowActionMsg({ idx: editingIdx, msg: `❌ Invalid price: ${editForm.price}`, type: 'error' });
      return;
    }
    const stockNum = parseInt(editForm.stock);
    if (isNaN(stockNum) || stockNum < 0) {
      setRowActionMsg({ idx: editingIdx, msg: `❌ Invalid stock: ${editForm.stock}`, type: 'error' });
      return;
    }
    if (!editForm.expiry.trim()) {
      setRowActionMsg({ idx: editingIdx, msg: '❌ Expiry cannot be empty', type: 'error' });
      return;
    }

    setRowActionLoading(editingIdx);
    try {
      const original = summary.items[editingIdx];
      // Normalize expiry date
      const normalizedExpiry = normalizeExpiry(editForm.expiry);
      const payload = {
        medicine_name: editForm.name.trim(),
        price: priceNum,
        stock_quantity: stockNum,
        expiry_date: normalizedExpiry,
        match_type: (original.match_type === 'ambiguous' ? 'new' : original.match_type) as 'new' | 'update',
        matched_medicine_id: original.matched_medicine_id,
        units_per_pack: original.units_per_pack || undefined,
      };
      const res = await bulkProcessMedicines([payload]);
      if (res.saved > 0 || res.updated > 0) {
        setRowActionMsg({ idx: editingIdx, msg: `✅ Edited & saved (${res.saved > 0 ? 'new' : 'update'})`, type: 'success' });
        setEditingIdx(null);
        setTimeout(() => {
          if (summary) {
            const newItems = [...summary.items];
            newItems[editingIdx] = { ...newItems[editingIdx], status: 'clean' as const };
            setSummary({ ...summary, items: newItems });
            setRowActionMsg(null);
          }
        }, 2000);
      } else {
        setRowActionMsg({ idx: editingIdx, msg: `❌ Save failed: ${res.errors.join('; ')}`, type: 'error' });
      }
    } catch (e: any) {
      setRowActionMsg({ idx: editingIdx, msg: `❌ Error: ${e?.message || e}`, type: 'error' });
    } finally {
      setRowActionLoading(null);
    }
  };

  // Action 3: Move to Review Queue
  const handleMoveToReview = (idx: number) => {
    if (!summary) return;
    const item = summary.items[idx];
    if (!item) return;

    if (!item.medicine_name?.trim()) {
      setRowActionMsg({ idx, msg: '❌ Cannot move — medicine name missing', type: 'error' });
      return;
    }

    const added = addToReviewQueue({
      source: 'bulk_processor',
      file_name: fileName,
      medicine_name: item.medicine_name,
      price: item.price ?? 0,
      stock_quantity: item.stock_quantity ?? 0,
      expiry_date: item.expiry_date ?? '',
      match_type: item.match_type,
      match_confidence: item.match_confidence,
      matched_medicine_id: item.matched_medicine_id,
      matched_medicine_name: item.matched_medicine_name,
      flag_reasons: item.flag_details,
      units_per_pack: item.units_per_pack || undefined,
    });

    if (added) {
      setRowActionMsg({ idx, msg: '✅ Moved to Review Queue', type: 'success' });
      // Refresh review queue state
      setReviewQueue(getReviewQueue());
      // Remove item from visible list after 1.5s
      setTimeout(() => {
        if (summary) {
          const newItems = [...summary.items];
          newItems[idx] = { ...newItems[idx], status: 'clean' as const };
          setSummary({ ...summary, items: newItems });
          setRowActionMsg(null);
        }
      }, 1500);
    } else {
      setRowActionMsg({ idx, msg: '❌ Failed to move — no active account', type: 'error' });
    }
  };

  // ============================================================
  // REVIEW QUEUE actions
  // ============================================================

  // Refresh review queue from store
  const refreshReviewQueue = () => {
    setReviewQueue(getReviewQueue());
  };

  // Approve review queue item as-is
  const handleReviewApprove = async (itemId: string) => {
    setReviewActionLoading(itemId);
    setReviewActionMsg(null);
    try {
      const res = await approveReviewQueueItem(itemId);
      if (res.success) {
        setReviewActionMsg({ id: itemId, msg: `✅ Added to inventory (${res.saved ? 'new' : 'update'})`, type: 'success' });
        refreshReviewQueue();
        setTimeout(() => setReviewActionMsg(null), 3000);
      } else {
        setReviewActionMsg({ id: itemId, msg: `❌ ${res.error}`, type: 'error' });
      }
    } catch (e: any) {
      setReviewActionMsg({ id: itemId, msg: `❌ ${e?.message || e}`, type: 'error' });
    } finally {
      setReviewActionLoading(null);
    }
  };

  // Show edit form for review queue item
  const handleReviewEditShow = (item: ReviewQueueItem) => {
    setEditingReviewId(item.id);
    setReviewEditForm({
      name: item.medicine_name,
      price: item.price.toString(),
      stock: item.stock_quantity.toString(),
      expiry: item.expiry_date,
    });
    setReviewActionMsg(null);
  };

  // Save edited review queue item
  const handleReviewEditSave = async () => {
    if (!editingReviewId) return;

    if (!reviewEditForm.name.trim()) {
      setReviewActionMsg({ id: editingReviewId, msg: '❌ Name cannot be empty', type: 'error' });
      return;
    }
    const priceNum = parseFloat(reviewEditForm.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      setReviewActionMsg({ id: editingReviewId, msg: `❌ Invalid price`, type: 'error' });
      return;
    }
    const stockNum = parseInt(reviewEditForm.stock);
    if (isNaN(stockNum) || stockNum < 0) {
      setReviewActionMsg({ id: editingReviewId, msg: `❌ Invalid stock`, type: 'error' });
      return;
    }

    setReviewActionLoading(editingReviewId);
    try {
      const res = await approveReviewQueueItem(editingReviewId, {
        medicine_name: reviewEditForm.name.trim(),
        price: priceNum,
        stock_quantity: stockNum,
        expiry_date: reviewEditForm.expiry.trim() || undefined,
      });
      if (res.success) {
        setReviewActionMsg({ id: editingReviewId, msg: `✅ Edited & added to inventory`, type: 'success' });
        setEditingReviewId(null);
        refreshReviewQueue();
        setTimeout(() => setReviewActionMsg(null), 3000);
      } else {
        setReviewActionMsg({ id: editingReviewId, msg: `❌ ${res.error}`, type: 'error' });
      }
    } catch (e: any) {
      setReviewActionMsg({ id: editingReviewId, msg: `❌ ${e?.message || e}`, type: 'error' });
    } finally {
      setReviewActionLoading(null);
    }
  };

  // Delete review queue item
  const handleReviewDelete = (itemId: string) => {
    if (!confirm('Delete this item permanently?')) return;
    const ok = deleteReviewQueueItem(itemId);
    if (ok) {
      setReviewActionMsg({ id: itemId, msg: '✅ Deleted', type: 'success' });
      refreshReviewQueue();
      setTimeout(() => setReviewActionMsg(null), 2000);
    } else {
      setReviewActionMsg({ id: itemId, msg: '❌ Delete failed', type: 'error' });
    }
  };

  // Load review queue on mount and when mainTab switches to 'review'
  useEffect(() => {
    if (mainTab === 'review') {
      refreshReviewQueue();
    }
  }, [mainTab]);

  // Reset everything
  // ============================================================
  // CONVERSION FACTOR: Show batch dialog after processing
  // ============================================================
  // After Process Items completes, check which saved items have
  // conversion_factor = 1 (default, not set). Show a single dialog
  // with all such items so admin can set factors in batch.
  // ============================================================
  const showConversionDialog = (result: { savedIds: string[]; updatedIds: string[]; needsReviewIds?: string[] }) => {
    // Only show dialog for items that AI couldn't guess (needsReviewIds)
    const reviewIds = result.needsReviewIds || [];
    if (reviewIds.length === 0) return; // All items were auto-guessed — no dialog needed

    const meds = getMedicines();
    const itemsToShow: Array<{
      medicine_id: string;
      name: string;
      original_box_qty: number;
      currentFactor: number;
      inputFactor: string;
    }> = [];

    for (const id of reviewIds) {
      const med = meds.find(m => m.id === id);
      if (med) {
        itemsToShow.push({
          medicine_id: id,
          name: med.name,
          original_box_qty: med.total_stock,
          currentFactor: 1,
          inputFactor: '',
        });
      }
    }

    if (itemsToShow.length > 0) {
      setConversionDialogItems(itemsToShow);
      setConversionDialogOpen(true);
      setConversionResult(null);
    }
  };

  const handleConversionSave = () => {
    setConversionSaving(true);
    const updates: Array<{ medicine_id: string; factor: number; original_box_qty: number }> = [];
    for (const item of conversionDialogItems) {
      const factor = parseInt(item.inputFactor) || 1;
      if (factor > 1) {
        updates.push({
          medicine_id: item.medicine_id,
          factor,
          original_box_qty: item.original_box_qty,
        });
      }
    }

    // Also collect icon-category updates (same dialog)
    const iconUpdates: Array<{ medicine_id: string; category: string }> = [];
    for (const item of conversionDialogItems) {
      const cat = iconCategoryInputs[item.medicine_id];
      if (cat && cat !== 'default') {
        iconUpdates.push({ medicine_id: item.medicine_id, category: cat });
      }
    }

    let msgParts: string[] = [];
    if (updates.length > 0) {
      const result = updateConversionFactors(updates);
      msgParts.push(`${result.updated} conversion factors set`);
      if (result.errors.length > 0) {
        msgParts.push(`${result.errors.length} errors`);
      }
    }
    if (iconUpdates.length > 0) {
      const iconResult = updateIconCategories(iconUpdates);
      msgParts.push(`${iconResult.updated} icon categories set`);
    }

    if (msgParts.length > 0) {
      setConversionResult(`✅ ${msgParts.join(', ')}!`);
    } else {
      setConversionResult('Koi change nahi hua. Sab default par rahe.');
    }
    setConversionSaving(false);
    // Close dialog after 2 seconds
    setTimeout(() => {
      setConversionDialogOpen(false);
      setConversionResult(null);
      setIconCategoryInputs({});
    }, 2000);
  };

  const handleConversionSkip = () => {
    setConversionDialogOpen(false);
    setConversionResult(null);
  };

  const handleConversionInputChange = (medicine_id: string, value: string) => {
    setConversionDialogItems(prev => prev.map(item =>
      item.medicine_id === medicine_id ? { ...item, inputFactor: value } : item
    ));
  };

  // Reset everything
  const handleReset = () => {
    setParsedItems([]);
    setSummary(null);
    setSaveResult(null);
    setFastAutoSaved(null);
    setSelectedIndices(new Set());
    setStatFilter(null);
    setPasteText('');
    setFileName(null);
    setImageFileName(null);
    setError(null);
    setNotice(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  // ============================================================
  // 30-Minute Edit Session — create + chat handlers
  // ============================================================

  /**
   * Create an edit session record after a successful save.
   * Uses the savedIds/updatedIds returned by bulkProcessMedicines to reliably
   * find each medicine — NO name-based lookup (which fails when uploaded name
   * differs from inventory name, e.g., "Panadol" uploaded vs "Panadol Liquid" in catalog).
   */
  const createEditSessionFromBatch = (
    allItems: ProcessedItem[],
    savedPayloads: ReturnType<typeof toSavePayload>[],
    saveResult: { savedIds: string[]; updatedIds: string[] }
  ) => {
    const accountId = getCurrentAccountId();
    if (!accountId) return;

    // Clear any previous session
    clearSession(accountId);

    // Build batch medicine records using DIRECT ID lookup (not name-based)
    const batchMedicines: BatchMedicineRecord[] = [];
    const freshMeds = getMedicines();
    const medById = new Map(freshMeds.map(m => [m.id, m]));

    // Process NEW items — use savedIds
    for (const medId of saveResult.savedIds) {
      const med = medById.get(medId);
      if (!med) continue;
      const originalItem = allItems.find(it => it.medicine_name === med.name);

      batchMedicines.push({
        medicine_id: med.id,
        medicine_name: med.name,
        match_type: 'new',
        pre_save: { price: null, stock: null, expiry: null },
        post_save: {
          price: med.sale_price,
          stock: med.total_stock,
          expiry: med.nearest_expiry || '',
        },
      });
    }

    // Process UPDATE items — use updatedIds
    for (const medId of saveResult.updatedIds) {
      const med = medById.get(medId);
      if (!med) continue;
      // Find the original ProcessedItem that matched this medicine
      const originalItem = allItems.find(it => it.matched_medicine_id === medId);

      batchMedicines.push({
        medicine_id: med.id,
        medicine_name: med.name,
        match_type: 'update',
        pre_save: {
          price: originalItem ? (originalItem.price ?? null) : null,
          stock: originalItem ? (originalItem.stock_quantity ?? null) : null,
          expiry: originalItem ? (originalItem.expiry_date ?? null) : null,
        },
        post_save: {
          price: med.sale_price,
          stock: med.total_stock,
          expiry: med.nearest_expiry || '',
        },
      });
    }

    if (batchMedicines.length === 0) return;

    const session = createBulkSession(accountId, batchMedicines);
    setEditSession(session);
    setSessionExpired(false);
    setSessionMinutesLeft(30);
    setChatMessages([{
      role: 'assistant',
      content: `Batch save ho gaya! ${batchMedicines.length} medicines is session mein hain. Agle 30 minutes tak aap natural Urdu mein corrections kar sakte hain. Jaise: "Panadol 500mg ka price Rs.500 kar do"`,
    }]);
  };

  /**
   * Send a chat message to the AI agent and handle the response.
   */
  const handleSendChat = async () => {
    if (!chatInput.trim() || !editSession || chatLoading) return;
    const userMsg = chatInput.trim();
    setChatInput('');
    setChatLoading(true);

    const newMessages = [...chatMessages, { role: 'user' as const, content: userMsg }];
    setChatMessages(newMessages);

    try {
      const response = await authFetch('/api/pharma/bulk-edit-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          batchMedicines: editSession.batch_medicines,
          conversationHistory: newMessages.slice(-6).map(m => ({ role: m.role, content: m.content })),
          sessionStatus: {
            savedCount: editSession.batch_medicines.filter(m => m.match_type === 'new').length,
            updatedCount: editSession.batch_medicines.filter(m => m.match_type === 'update').length,
            changesApplied: editSession.changes.length,
            batchMedicineNames: editSession.batch_medicines.map(m => m.medicine_name),
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();

      // Build the assistant message
      let assistantMsg: { role: 'assistant'; content: string; pendingChange?: any };

      if (data.type === 'propose_change') {
        // Include pending change for user confirmation
        assistantMsg = {
          role: 'assistant',
          content: data.message,
          pendingChange: {
            medicine_id: data.medicine_id,
            medicine_name: data.medicine_name,
            field: data.field,
            old_value: data.old_value,
            new_value: data.new_value,
          },
        };
      } else {
        assistantMsg = { role: 'assistant', content: data.message };
      }

      setChatMessages([...newMessages, assistantMsg]);
    } catch (err: any) {
      setChatMessages([...newMessages, {
        role: 'assistant',
        content: `Error: ${err.message || 'AI service unavailable. Dobara try karein.'}`,
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  /**
   * Confirm and apply a pending change from the AI agent.
   */
  const handleConfirmChange = async (pendingChange: any, messageIndex: number) => {
    if (!editSession) return;
    const accountId = editSession.account_id;

    const result = await applySessionChange(
      accountId,
      pendingChange.medicine_id,
      pendingChange.field,
      pendingChange.new_value,
      chatMessages.find(m => m.pendingChange === pendingChange)?.content || 'user request'
    );

    if (result.success) {
      // Update the message to show it was applied
      const updatedMessages = [...chatMessages];
      updatedMessages[messageIndex] = {
        ...updatedMessages[messageIndex],
        content: `✅ Applied: ${pendingChange.medicine_name} — ${pendingChange.field}: ${result.oldValue} → ${pendingChange.new_value}`,
        pendingChange: undefined,
      };
      setChatMessages(updatedMessages);
      // Refresh the session (to update changes audit trail)
      const refreshed = getActiveSession(accountId);
      if (refreshed) setEditSession(refreshed);
    } else {
      setError(`Change failed: ${result.error}`);
    }
  };

  /**
   * Reject a pending change.
   */
  const handleRejectChange = (messageIndex: number) => {
    const updatedMessages = [...chatMessages];
    updatedMessages[messageIndex] = {
      ...updatedMessages[messageIndex],
      content: `❌ Rejected by user. ${updatedMessages[messageIndex].content}`,
      pendingChange: undefined,
    };
    setChatMessages(updatedMessages);
  };

  // ============================================================
  // Derived data
  // ============================================================

  // Helper: generate a human-readable "reason" for why an item is in its category
  function getItemReason(item: ProcessedItem): string {
    // If item has flags, show the first flag as the reason
    if (item.flag_details.length > 0) {
      return item.flag_details[0];
    }
    // No flags — explain the match_type
    if (item.match_type === 'new') {
      return 'No matching entry found in inventory';
    }
    if (item.match_type === 'update' && item.matched_medicine_name) {
      return `Matched: ${item.matched_medicine_name} at ${item.match_confidence}%`;
    }
    if (item.match_type === 'ambiguous' && item.matched_medicine_name) {
      return `${item.match_confidence}% match → ${item.matched_medicine_name}`;
    }
    return '—';
  }

  // Items to display in results table.
  // If statFilter is set, show only items matching that filter (overrides mode).
  // Fast Mode (no filter): shows flagged items + ambiguous-clean items.
  //    Clean new/update items are auto-saved and hidden.
  // Review Mode (no filter): shows ALL items.
  const visibleItems = useMemo(() => {
    if (!summary) return [] as { item: ProcessedItem; idx: number; reason: string }[];
    const rows = summary.items
      .map((item, idx) => ({ item, idx, reason: getItemReason(item) }))
      .filter(({ item }) => {
        // If stat filter is active, filter by that criterion
        if (statFilter) {
          if (statFilter === 'new') return item.match_type === 'new';
          if (statFilter === 'update') return item.match_type === 'update';
          if (statFilter === 'ambiguous') return item.match_type === 'ambiguous';
          if (statFilter === 'clean') return item.status === 'clean';
          if (statFilter === 'flagged') return item.status === 'flagged';
          if (statFilter === 'failed') return item.status === 'failed';
          return true;
        }
        // No stat filter — use mode-based filtering
        if (mode === 'fast') {
          // Show flagged items AND ambiguous-clean items (need user review)
          // Hide only clean new/update items (already auto-saved)
          if (item.status === 'clean' && (item.match_type === 'new' || item.match_type === 'update')) {
            return false;
          }
          return true;
        }
        return true;
      });
    return rows;
  }, [summary, mode, statFilter]);

  // Preview of how many items will be saved if user clicks Save now
  const savePreview = useMemo(() => {
    if (!summary) return { saved: 0, skipped: 0 };
    return saveProcessedItems(summary, selectedIndices);
  }, [summary, selectedIndices]);

  // ============================================================
  // Render
  // ============================================================
  return (
    <div className="space-y-4 animate-fade-in">
      {/* Top-level Tab Switcher: Bulk Processor vs Review Queue */}
      <div className="flex gap-2 bg-slate-950/60 border border-slate-700/40 rounded-lg p-1">
        <button
          onClick={() => setMainTab('processor')}
          className={`flex-1 px-4 py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-2 transition ${
            mainTab === 'processor'
              ? 'bg-brand/15 text-brand border border-brand/30'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <Layers className="h-3.5 w-3.5" /> Bulk Processor
        </button>
        <button
          onClick={() => setMainTab('review')}
          className={`flex-1 px-4 py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-2 transition ${
            mainTab === 'review'
              ? 'bg-brand/15 text-brand border border-brand/30'
              : 'text-slate-400 hover:text-slate-200 border border-transparent'
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5" /> Review Queue
          {reviewQueue.length > 0 && (
            <span className="ml-1 bg-amber-500/20 text-amber-300 text-[10px] px-1.5 py-0.5 rounded-full border border-amber-500/30">
              {reviewQueue.length}
            </span>
          )}
        </button>
      </div>

      {mainTab === 'review' ? (
        /* ============================================================
           REVIEW QUEUE TAB
           ============================================================ */
        <ReviewQueueTab
          items={reviewQueue}
          editingId={editingReviewId}
          editForm={reviewEditForm}
          setEditForm={setReviewEditForm}
          actionLoading={reviewActionLoading}
          actionMsg={reviewActionMsg}
          onApprove={handleReviewApprove}
          onEditShow={handleReviewEditShow}
          onEditSave={handleReviewEditSave}
          onEditCancel={() => { setEditingReviewId(null); setReviewActionMsg(null); }}
          onDelete={handleReviewDelete}
          onRefresh={refreshReviewQueue}
        />
      ) : (
        /* ============================================================
           BULK PROCESSOR TAB (original content)
           ============================================================ */
        <>
      {/* Header */}
      <div className="bg-gradient-to-r from-brand/10 via-slate-950/70 to-slate-950/40 border border-brand/25 rounded-xl p-5 flex items-center gap-4">
        <div className="bg-brand/10 p-3 rounded-xl text-brand border border-brand/20 animate-pulse-glow">
          <Layers className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-slate-200">Bulk Medicine Processor</h2>
          <p className="text-xs text-slate-400">
            300–500 medicines ek saath process karein — validation, fuzzy matching, aur flags ke saath
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-brand bg-brand/10 px-3 py-1.5 rounded-lg border border-brand/20">
          <Zap className="h-3 w-3" /> BULK ENGINE
        </div>
      </div>

      {/* Error / Notice banners */}
      {error && (
        <div className="immersive-card rounded-xl p-4 flex items-start gap-3 border-red-500/40 bg-red-950/30">
          <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-red-200">{error}</div>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-300">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {notice && !error && (
        <div className="immersive-card rounded-xl p-4 flex items-start gap-3 border-brand/40 bg-brand/5">
          <Info className="h-5 w-5 text-brand flex-shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-slate-200">{notice}</div>
          <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-slate-300">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ============================================================ */}
      {/* INPUT SECTION — 3 Tabs                                       */}
      {/* ============================================================ */}
      <div className="immersive-card rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Upload className="h-4 w-4 text-brand" /> 1. Input Data
          </h3>
          <div className="flex gap-1 bg-slate-900/60 border border-slate-700/40 rounded-lg p-1">
            <TabButton active={activeTab === 'paste'} onClick={() => setActiveTab('paste')} icon={Clipboard} label="Paste Text/CSV" />
            <TabButton active={activeTab === 'csv'} onClick={() => setActiveTab('csv')} icon={FileSpreadsheet} label="Upload CSV/Excel" />
            <TabButton active={activeTab === 'image'} onClick={() => setActiveTab('image')} icon={ImageIcon} label="Upload Image" />
          </div>
        </div>

        {/* --- Paste Tab --- */}
        {activeTab === 'paste' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Format:</span>
              <button
                onClick={() => setPasteFormat('csv')}
                className={`px-3 py-1 rounded-md border transition ${pasteFormat === 'csv' ? 'border-brand/50 bg-brand/10 text-brand' : 'border-slate-700/50 text-slate-400 hover:text-slate-200'}`}
              >
                CSV / Tabular
              </button>
              <button
                onClick={() => setPasteFormat('raw')}
                className={`px-3 py-1 rounded-md border transition ${pasteFormat === 'raw' ? 'border-brand/50 bg-brand/10 text-brand' : 'border-slate-700/50 text-slate-400 hover:text-slate-200'}`}
              >
                Raw Text (WhatsApp / Invoice)
              </button>
            </div>
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              rows={10}
              placeholder={
                pasteFormat === 'csv'
                  ? 'name,price,stock,expiry\nPanadol 500mg,5.50,100,12/2025\nBrufen 400mg,12.00,50,03/2026'
                  : 'Panadol 500mg | 100 | 5.50 | 12/2025\nAugmentin 625mg, 30 strips, Rs.1200, Exp: 06/2026'
              }
              className="w-full bg-slate-950/70 border border-slate-700/50 rounded-lg p-3 text-sm text-slate-200 font-mono placeholder-slate-600 focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/30 resize-y"
            />
            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={handleParsePaste}
                disabled={!pasteText.trim()}
                className="glow-btn px-4 py-2 rounded-lg text-sm flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <FileText className="h-4 w-4" /> Parse Text
              </button>
              {parsedItems.length > 0 && (
                <span className="text-xs text-brand flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" /> {parsedItems.length} rows parsed
                </span>
              )}
            </div>
          </div>
        )}

        {/* --- CSV/Excel Upload Tab --- */}
        {activeTab === 'csv' && (
          <div className="space-y-3">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-700/60 hover:border-brand/50 rounded-xl p-8 text-center cursor-pointer transition group bg-slate-950/40"
            >
              <FileSpreadsheet className="h-10 w-10 text-slate-500 group-hover:text-brand mx-auto mb-3 transition" />
              <p className="text-sm text-slate-300 font-medium">CSV / Excel file upload karein</p>
              <p className="text-xs text-slate-500 mt-1">Supported: .csv, .xlsx, .xls (text mode mein read hoti hai)</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
            {fileName && (
              <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/60 border border-slate-700/40 rounded-lg px-3 py-2">
                <FileText className="h-3.5 w-3.5 text-brand" />
                <span className="flex-1 truncate">{fileName}</span>
                {parsedItems.length > 0 && (
                  <span className="text-brand flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" /> {parsedItems.length} rows
                  </span>
                )}
              </div>
            )}
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Tip: Excel files ke liye best practice — file ko CSV (UTF-8) mein export karke upload karein. Column headers auto-detect hote hain (name, price, stock, expiry).
            </p>
          </div>
        )}

        {/* --- Image Upload Tab --- */}
        {activeTab === 'image' && (
          <div className="space-y-3">
            <div
              onClick={() => !imageProcessing && imageInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition group bg-slate-950/40 ${
                imageProcessing ? 'border-brand/50 opacity-60 cursor-wait' : 'border-slate-700/60 hover:border-brand/50'
              }`}
            >
              {imageProcessing ? (
                <>
                  <Loader2 className="h-10 w-10 text-brand mx-auto mb-3 animate-spin" />
                  <p className="text-sm text-slate-300 font-medium">AI OCR processing... image se data extract ho raha hai</p>
                  <p className="text-xs text-slate-500 mt-1">Thoda wait karein, Vision model image padh raha hai</p>
                </>
              ) : (
                <>
                  <ImageIcon className="h-10 w-10 text-slate-500 group-hover:text-brand mx-auto mb-3 transition" />
                  <p className="text-sm text-slate-300 font-medium">Invoice / Stock image upload karein</p>
                  <p className="text-xs text-slate-500 mt-1">JPG, PNG, WebP — AI OCR se medicine data extract hoga. Multi-image supported.</p>
                </>
              )}
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
            {uploadedImages.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {uploadedImages.map((name, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-900/60 border border-brand/20 rounded-lg px-2.5 py-1.5">
                    <ImageIcon className="h-3 w-3 text-brand" />
                    <span className="truncate max-w-40">{name}</span>
                    <CheckCircle className="h-3 w-3 text-brand" />
                  </div>
                ))}
              </div>
            )}
            <div className="immersive-card rounded-lg p-3 border-sky-500/20 bg-sky-950/10">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-sky-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-slate-400 leading-relaxed">
                  <span className="font-semibold text-sky-400">How it works:</span> Image upload karein → AI Vision model image padhega → har medicine line item extract hoga (name, price, stock, expiry). Blurry fields automatically "low-confidence" flag ke sath mark honge — poori row reject nahi hogi.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* PROCESSING CONTROLS                                          */}
      {/* ============================================================ */}
      <div className="immersive-card rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <Zap className="h-4 w-4 text-brand" /> 2. Processing Controls
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Fast Mode */}
          <ModeCard
            active={mode === 'fast'}
            onClick={() => setMode('fast')}
            icon={Zap}
            title="Fast Mode"
            subtitle="Clean items auto-save ho jate hain; flagged items review ke liye hold"
            badge="AUTO-SAVE"
          />
          {/* Review Mode */}
          <ModeCard
            active={mode === 'review'}
            onClick={() => setMode('review')}
            icon={Eye}
            title="Review Mode"
            subtitle="Sab items preview hote hain save se pehle — har row manually approve karein"
            badge="MANUAL"
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap pt-2">
          <button
            onClick={handleProcess}
            disabled={parsedItems.length === 0 || processing}
            className="glow-btn px-5 py-2.5 rounded-lg text-sm flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {progress ? `Processing ${progress.processed}/${progress.total}…` : 'Processing…'}
              </>
            ) : (
              <><Rocket className="h-4 w-4" /> Process Items ({parsedItems.length})</>
            )}
          </button>
          {processing && progress && (
            <div className="flex-1 max-w-xs">
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand transition-all duration-300 rounded-full"
                  style={{ width: `${Math.round((progress.processed / progress.total) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-500 font-mono text-center mt-1">
                {Math.round((progress.processed / progress.total) * 100)}% — {progress.processed}/{progress.total} rows
              </p>
            </div>
          )}
          {(summary || parsedItems.length > 0) && (
            <button
              onClick={handleReset}
              className="px-4 py-2.5 rounded-lg text-sm border border-slate-700/50 text-slate-300 hover:bg-slate-800/40 flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" /> Reset
            </button>
          )}
          {parsedItems.length > 0 && !summary && (
            <span className="text-xs text-slate-400">
              {parsedItems.length} rows ready • Mode: <span className="text-brand">{mode === 'fast' ? 'Fast' : 'Review'}</span>
            </span>
          )}
        </div>
      </div>

      {/* ============================================================ */}
      {/* RESULTS SECTION                                              */}
      {/* ============================================================ */}
      {summary && (
        <div className="immersive-card rounded-xl p-5 space-y-4 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-brand" /> 3. Processing Results
            </h3>
            {mode === 'fast' && fastAutoSaved && (
              <div className="text-xs text-brand bg-brand/10 border border-brand/30 rounded-lg px-3 py-1.5 flex items-center gap-2">
                <Zap className="h-3 w-3" />
                Auto-saved: {fastAutoSaved.saved} new + {fastAutoSaved.updated} updated
                <span className="text-slate-500">
                  (of {summary.clean_saved_count} clean saveable items
                  {summary.clean_review_count > 0 && ` — ${summary.clean_review_count} ambiguous items need review, NOT saved`})
                </span>
              </div>
            )}
          </div>

          {/* Summary stats — clickable cards in ONE horizontal row.
              CRITICAL LAYOUT: flex flex-nowrap overflow-x-auto — NEVER wrap on desktop.
              min-w-[140px] per card prevents squeeze. Mobile uses 2-per-row grid.
              Click a card → filter the table below by that category.
              STRUCTURAL FIX: "Saved" card shows clean_saved_count (actually auto-saved).
              "Needs Review" card shows clean_review_count (clean but ambiguous, NOT saved).
              This prevents the UI from showing "80 Clean" when only 50 were saved. */}
          <div className="flex flex-nowrap gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-thin min-w-0">
            <StatCard label="Total" sublabel="Detected" value={summary.total_rows} color="slate" icon={Database}
              active={statFilter === null} onClick={() => setStatFilter(null)} />
            <StatCard label="Saved" sublabel="Auto-saved" value={summary.clean_saved_count} color="green" icon={CheckCircle}
              active={statFilter === 'clean'} onClick={() => setStatFilter('clean')} />
            {summary.clean_review_count > 0 && (
              <StatCard label="Needs Review" sublabel="Clean but NOT saved" value={summary.clean_review_count} color="yellow" icon={AlertCircle}
                active={statFilter === 'ambiguous'} onClick={() => setStatFilter('ambiguous')} />
            )}
            <StatCard label="Flagged" sublabel="Needs review" value={summary.flagged_count} color="amber" icon={AlertTriangle}
              active={statFilter === 'flagged'} onClick={() => setStatFilter('flagged')} />
            <StatCard label="Failed" sublabel="Cannot save" value={summary.failed_count} color="red" icon={XCircle}
              active={statFilter === 'failed'} onClick={() => setStatFilter('failed')} />
            <StatCard label="New" sublabel="Detected" value={summary.new_items} color="teal" icon={Package}
              active={statFilter === 'new'} onClick={() => setStatFilter('new')} />
            <StatCard label="Update" sublabel="Detected" value={summary.update_items} color="blue" icon={Tag}
              active={statFilter === 'update'} onClick={() => setStatFilter('update')} />
            <StatCard label="Ambiguous" sublabel="Detected" value={summary.ambiguous_items} color="purple" icon={AlertCircle}
              active={statFilter === 'ambiguous'} onClick={() => setStatFilter('ambiguous')} />
          </div>

          {/* Filter indicator + Clear button */}
          {statFilter && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">
                Filtered by: <span className="text-brand font-semibold capitalize">{statFilter}</span>
                {' '}({visibleItems.length} items)
              </span>
              <button
                onClick={() => setStatFilter(null)}
                className="px-2 py-1 rounded border border-slate-600/50 text-slate-300 hover:bg-slate-800/40 flex items-center gap-1"
              >
                <X className="h-3 w-3" /> Clear Filter / Show All
              </button>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <button
              onClick={approveAllClean}
              className="px-3 py-2 rounded-lg text-xs border border-green-500/40 text-green-300 hover:bg-green-950/30 flex items-center gap-2"
            >
              <CheckCircle className="h-3.5 w-3.5" /> Approve All Clean
            </button>
            <button
              onClick={approveSelected}
              className="px-3 py-2 rounded-lg text-xs border border-brand/40 text-brand hover:bg-brand/10 flex items-center gap-2"
            >
              <Check className="h-3.5 w-3.5" /> Approve Selected ({selectedIndices.size})
            </button>
            <span className="text-xs text-slate-500 ml-auto">
              {mode === 'fast'
                ? 'Showing flagged + ambiguous items — clean new/update items already auto-saved'
                : 'Showing all items — check rows to approve for save'}
            </span>
          </div>

          {/* Results table */}
          <div className="border border-slate-700/40 rounded-lg overflow-hidden">
            <div className="max-h-96 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-900/80 sticky top-0 z-10">
                  <tr className="text-left text-slate-400 border-b border-slate-700/40">
                    <th className="px-2 py-2 w-8">✓</th>
                    <th className="px-2 py-2">Name</th>
                    <th className="px-2 py-2 text-right">Price</th>
                    <th className="px-2 py-2 text-right">Stock</th>
                    <th className="px-2 py-2">Expiry</th>
                    <th className="px-2 py-2">Match</th>
                    <th className="px-2 py-2">Status</th>
                    <th className="px-2 py-2 min-w-[180px]">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleItems.length === 0 && (
                    <tr>
                      <td colSpan={8} className="text-center py-8 text-slate-500">
                        {statFilter
                          ? `No items in "${statFilter}" category.`
                          : (mode === 'fast'
                            ? '🎉 Koi flagged items nahi — sab clean the aur auto-save ho gaye!'
                            : 'Koi items nahi.')}
                      </td>
                    </tr>
                  )}
                  {visibleItems.map(({ item, idx, reason }) => (
                    <ResultRow
                      key={idx}
                      item={item}
                      idx={idx}
                      reason={reason}
                      selected={selectedIndices.has(idx)}
                      onToggle={() => toggleSelect(idx)}
                      // Phase 3: 3-button action props (only for flagged/failed items)
                      isFlagged={item.status === 'flagged' || item.status === 'failed'}
                      isEditing={editingIdx === idx}
                      editForm={editForm}
                      setEditForm={setEditForm}
                      actionLoading={rowActionLoading === idx}
                      actionMsg={rowActionMsg}
                      onConfirmAddAsIs={handleConfirmAddAsIs}
                      onEditAddShow={handleEditAddShow}
                      onEditAddSave={handleEditAddSave}
                      onEditCancel={() => { setEditingIdx(null); setRowActionMsg(null); }}
                      onMoveToReview={handleMoveToReview}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SAVE SECTION                                                 */}
      {/* ============================================================ */}
      {summary && (
        <div className="immersive-card rounded-xl p-5 space-y-3 animate-fade-in">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Save className="h-4 w-4 text-brand" /> 4. Save Approved Items
          </h3>
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={handleSave}
              disabled={saving || selectedIndices.size === 0}
              className="glow-btn px-5 py-2.5 rounded-lg text-sm flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {saving ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
              ) : (
                <><Save className="h-4 w-4" /> Save Approved Items ({selectedIndices.size})</>
              )}
            </button>
            <span className="text-xs text-slate-400">
              Preview: <span className="text-brand">{savePreview.saved}</span> items will be saved
              {mode === 'fast' && fastAutoSaved && (
                <span className="text-slate-500"> (in addition to {fastAutoSaved.saved + fastAutoSaved.updated} already auto-saved)</span>
              )}
            </span>
          </div>

          {saveResult && (
            <div className="rounded-lg p-4 border border-green-500/40 bg-green-950/30 flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1 text-sm text-green-200">
                <p className="font-semibold">
                  ✅ {saveResult.saved} new + {saveResult.updated} updated medicines save ho gaye!
                </p>
                {saveResult.errors.length > 0 && (
                  <p className="text-xs text-red-300 mt-1">
                    {saveResult.errors.length} errors: {saveResult.errors.slice(0, 2).join('; ')}
                    {saveResult.errors.length > 2 && ` … (+${saveResult.errors.length - 2} more)`}
                  </p>
                )}
              </div>
              <button onClick={() => setSaveResult(null)} className="text-green-400 hover:text-green-300">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 30-MINUTE EDIT SESSION + CONVERSATIONAL AI CHAT              */}
      {/* ============================================================ */}
      {(editSession || sessionExpired) && (
        <div className="immersive-card rounded-xl p-5 space-y-4 animate-fade-in border-brand/30">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-brand" /> 5. Quick Edit Assistant
              <span className="text-xs text-slate-500 font-normal">(30-min window)</span>
            </h3>
            {editSession && !sessionExpired && (
              <div className="flex items-center gap-2 text-xs text-brand bg-brand/10 border border-brand/30 rounded-lg px-3 py-1.5">
                <Clock className="h-3 w-3" />
                {sessionMinutesLeft > 0
                  ? `${sessionMinutesLeft} min remaining — ${editSession.batch_medicines.length} medicines in batch`
                  : 'Expiring...'}
              </div>
            )}
            {sessionExpired && (
              <div className="flex items-center gap-2 text-xs text-red-400 bg-red-950/30 border border-red-500/30 rounded-lg px-3 py-1.5">
                <XCircle className="h-3 w-3" /> Edit window closed
              </div>
            )}
          </div>

          {sessionExpired ? (
            <div className="text-center py-6 text-slate-400 text-sm">
              Yeh edit-window band ho chuki hai. Changes ke liye inventory page par jayein.
              {editSession?.changes && editSession.changes.length > 0 && (
                <div className="mt-3 text-xs text-slate-500">
                  <History className="h-3 w-3 inline mr-1" />
                  {editSession.changes.length} changes were made during this session (saved in audit log)
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Chat messages */}
              <div className="max-h-64 overflow-y-auto space-y-2 bg-slate-950/40 rounded-lg p-3 border border-slate-700/40 scrollbar-thin">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] rounded-lg px-3 py-2 text-xs ${
                      msg.role === 'user'
                        ? 'bg-brand/15 text-slate-200 border border-brand/30'
                        : 'bg-slate-800/60 text-slate-300 border border-slate-700/40'
                    }`}>
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                      {msg.pendingChange && (
                        <div className="mt-2 pt-2 border-t border-slate-600/40 space-y-2">
                          <div className="text-[11px] text-slate-400">
                            <span className="font-semibold">{msg.pendingChange.medicine_name}</span> — {msg.pendingChange.field}:{' '}
                            <span className="text-red-300">{msg.pendingChange.old_value}</span> →{' '}
                            <span className="text-green-300">{msg.pendingChange.new_value}</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleConfirmChange(msg.pendingChange, idx)}
                              className="px-3 py-1 rounded text-[11px] bg-green-600/30 text-green-300 border border-green-500/40 hover:bg-green-600/50 flex items-center gap-1"
                            >
                              <Check className="h-3 w-3" /> Confirm & Apply
                            </button>
                            <button
                              onClick={() => handleRejectChange(idx)}
                              className="px-3 py-1 rounded text-[11px] bg-red-600/20 text-red-300 border border-red-500/30 hover:bg-red-600/40 flex items-center gap-1"
                            >
                              <X className="h-3 w-3" /> Reject
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-800/60 border border-slate-700/40 rounded-lg px-3 py-2 text-xs text-slate-400 flex items-center gap-2">
                      <Loader2 className="h-3 w-3 animate-spin" /> AI soch raha hai...
                    </div>
                  </div>
                )}
              </div>

              {/* Chat input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendChat(); } }}
                  placeholder='Roman Urdu mein likhein: "Panadol 500mg ka price Rs.500 kar do"'
                  className="flex-1 bg-slate-950/70 border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand/50 focus:ring-1 focus:ring-brand/30"
                  disabled={chatLoading || !editSession}
                />
                <button
                  onClick={handleSendChat}
                  disabled={!chatInput.trim() || chatLoading || !editSession}
                  className="glow-btn px-4 py-2 rounded-lg text-sm flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {chatLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Send
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                Agent sirf is batch ke {editSession?.batch_medicines?.length || 0} medicines par corrections kar sakta hai.
                Batch ke bahar ki medicine ke liye inventory page use karein.
              </p>
            </>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 50-MINUTE UPLOAD HISTORY                                     */}
      {/* Each upload has its own independent 50-min countdown.        */}
      {/* CRITICAL: History expiry ONLY removes the UI record.         */}
      {/* It does NOT delete medicines saved to inventory.             */}
      {/* ============================================================ */}
      {uploadHistory.length > 0 && (
        <div className="immersive-card rounded-xl p-5 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <History className="h-4 w-4 text-brand" /> Upload History
              <span className="text-xs text-slate-500 font-normal">(last 50 minutes)</span>
            </h3>
            <button
              onClick={() => setViewingHistoryId(null)}
              className="text-xs text-slate-400 hover:text-brand"
            >
              {viewingHistoryId ? '← Back to current' : ''}
            </button>
          </div>

          {/* History entries list */}
          {viewingHistoryId === null ? (
            <div className="space-y-2">
              {uploadHistory.map(entry => {
                const minsLeft = getHistoryMinutesRemaining(entry);
                const s = entry.summary;
                return (
                  <div key={entry.history_id} className="flex items-center gap-3 bg-slate-950/40 border border-slate-700/40 rounded-lg p-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-200 font-medium truncate">
                        {entry.file_name || 'Pasted text'}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {new Date(entry.uploaded_at).toLocaleTimeString()} • {entry.total_rows} rows •
                        {' '}{s.new_items} new, {s.update_items} update, {s.ambiguous_items} ambig
                        {' '}• {s.clean_saved_count || s.clean_count} saved, {s.flagged_count} flagged
                        {s.clean_review_count > 0 && ` • ${s.clean_review_count} need review (NOT saved)`}
                      </div>
                    </div>
                    <div className="text-xs text-brand bg-brand/10 border border-brand/30 rounded px-2 py-1 flex-shrink-0">
                      {minsLeft}m left
                    </div>
                    <button
                      onClick={() => setViewingHistoryId(entry.history_id)}
                      className="text-xs text-slate-300 hover:text-brand border border-slate-600/50 hover:border-brand/30 rounded px-2 py-1 flex-shrink-0"
                    >
                      View Results
                    </button>
                    <button
                      onClick={() => {
                        const acctId = getCurrentAccountId();
                        if (acctId) {
                          // CRITICAL: This ONLY removes the history/UI record.
                          // It does NOT delete medicines saved to inventory.
                          deleteUploadHistory(acctId, entry.history_id);
                          setUploadHistory(getUploadHistory(acctId));
                        }
                      }}
                      className="text-xs text-red-400/70 hover:text-red-400 border border-red-500/20 hover:border-red-500/40 rounded px-2 py-1 flex-shrink-0"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Viewing a specific history entry's full results — with clickable stat cards + pagination */
            (() => {
              const entry = uploadHistory.find(e => e.history_id === viewingHistoryId);
              if (!entry) return <div className="text-xs text-slate-500">History entry not found or expired.</div>;
              const s = entry.summary;

              // Apply filter to items
              const filteredItems = s.items.filter(item => {
                if (!historyFilter) return true;
                if (historyFilter === 'new') return item.match_type === 'new';
                if (historyFilter === 'update') return item.match_type === 'update';
                if (historyFilter === 'ambiguous') return item.match_type === 'ambiguous';
                if (historyFilter === 'clean') return item.status === 'clean';
                if (historyFilter === 'flagged') return item.status === 'flagged';
                if (historyFilter === 'failed') return item.status === 'failed';
                return true;
              });

              // Pagination
              const totalPages = Math.ceil(filteredItems.length / HISTORY_PAGE_SIZE);
              const currentPage = Math.min(historyPage, totalPages > 0 ? totalPages - 1 : 0);
              const pageStart = currentPage * HISTORY_PAGE_SIZE;
              const pageEnd = pageStart + HISTORY_PAGE_SIZE;
              const pageItems = filteredItems.slice(pageStart, pageEnd);

              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="text-xs text-slate-400">
                      Showing results for: <span className="text-slate-200 font-medium">{entry.file_name || 'Pasted text'}</span>
                      {' '}— uploaded {new Date(entry.uploaded_at).toLocaleTimeString()}
                      {' '}({getHistoryMinutesRemaining(entry)}m ago)
                    </div>
                    <button
                      onClick={() => { setViewingHistoryId(null); setHistoryPage(0); setHistoryFilter(null); }}
                      className="text-xs text-brand hover:text-brand/80 border border-brand/30 rounded px-3 py-1"
                    >
                      ← Back to current
                    </button>
                  </div>

                  {/* Clickable stat cards — same as main results view */}
                  <div className="flex flex-nowrap gap-2 overflow-x-auto pb-2 scrollbar-thin min-w-0">
                    <button onClick={() => { setHistoryFilter(null); setHistoryPage(0); }}
                      className={`rounded-lg border p-3 flex items-center gap-2 transition-all cursor-pointer flex-shrink-0 min-w-[120px] border-slate-700/40 text-slate-300 bg-slate-900/40 ${historyFilter === null ? 'ring-2 ring-brand/60 scale-[1.02]' : 'opacity-80 hover:opacity-100'}`}>
                      <div><div className="text-lg font-bold">{s.total_rows}</div><div className="text-[10px] uppercase opacity-70">Total</div></div>
                    </button>
                    <button onClick={() => { setHistoryFilter('clean'); setHistoryPage(0); }}
                      className={`rounded-lg border p-3 flex items-center gap-2 transition-all cursor-pointer flex-shrink-0 min-w-[120px] border-green-500/40 text-green-300 bg-green-950/20 ${historyFilter === 'clean' ? 'ring-2 ring-brand/60 scale-[1.02]' : 'opacity-80 hover:opacity-100'}`}>
                      <div><div className="text-lg font-bold">{s.clean_saved_count || s.clean_count}</div><div className="text-[10px] uppercase opacity-70">Saved</div></div>
                    </button>
                    <button onClick={() => { setHistoryFilter('flagged'); setHistoryPage(0); }}
                      className={`rounded-lg border p-3 flex items-center gap-2 transition-all cursor-pointer flex-shrink-0 min-w-[120px] border-amber-500/40 text-amber-300 bg-amber-950/20 ${historyFilter === 'flagged' ? 'ring-2 ring-brand/60 scale-[1.02]' : 'opacity-80 hover:opacity-100'}`}>
                      <div><div className="text-lg font-bold">{s.flagged_count}</div><div className="text-[10px] uppercase opacity-70">Flagged</div></div>
                    </button>
                    <button onClick={() => { setHistoryFilter('new'); setHistoryPage(0); }}
                      className={`rounded-lg border p-3 flex items-center gap-2 transition-all cursor-pointer flex-shrink-0 min-w-[120px] border-brand/40 text-brand bg-brand/5 ${historyFilter === 'new' ? 'ring-2 ring-brand/60 scale-[1.02]' : 'opacity-80 hover:opacity-100'}`}>
                      <div><div className="text-lg font-bold">{s.new_items}</div><div className="text-[10px] uppercase opacity-70">New</div></div>
                    </button>
                    <button onClick={() => { setHistoryFilter('update'); setHistoryPage(0); }}
                      className={`rounded-lg border p-3 flex items-center gap-2 transition-all cursor-pointer flex-shrink-0 min-w-[120px] border-blue-500/40 text-blue-300 bg-blue-950/20 ${historyFilter === 'update' ? 'ring-2 ring-brand/60 scale-[1.02]' : 'opacity-80 hover:opacity-100'}`}>
                      <div><div className="text-lg font-bold">{s.update_items}</div><div className="text-[10px] uppercase opacity-70">Update</div></div>
                    </button>
                    <button onClick={() => { setHistoryFilter('ambiguous'); setHistoryPage(0); }}
                      className={`rounded-lg border p-3 flex items-center gap-2 transition-all cursor-pointer flex-shrink-0 min-w-[120px] border-purple-500/40 text-purple-300 bg-purple-950/20 ${historyFilter === 'ambiguous' ? 'ring-2 ring-brand/60 scale-[1.02]' : 'opacity-80 hover:opacity-100'}`}>
                      <div><div className="text-lg font-bold">{s.ambiguous_items}</div><div className="text-[10px] uppercase opacity-70">Ambiguous</div></div>
                    </button>
                  </div>

                  {/* Filter indicator */}
                  {historyFilter && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-400">
                        Filtered by: <span className="text-brand font-semibold capitalize">{historyFilter}</span>
                        {' '}({filteredItems.length} items)
                      </span>
                      <button onClick={() => { setHistoryFilter(null); setHistoryPage(0); }}
                        className="px-2 py-1 rounded border border-slate-600/50 text-slate-300 hover:bg-slate-800/40"
                      >
                        <X className="h-3 w-3 inline" /> Clear Filter
                      </button>
                    </div>
                  )}

                  {/* Results table with pagination */}
                  <div className="border border-slate-700/40 rounded-lg overflow-hidden">
                    <div className="max-h-64 overflow-y-auto">
                      <table className="w-full text-xs">
                        <thead className="bg-slate-900/80 sticky top-0 z-10">
                          <tr className="text-left text-slate-400 border-b border-slate-700/40">
                            <th className="px-2 py-2">#</th>
                            <th className="px-2 py-2">Name</th>
                            <th className="px-2 py-2 text-right">Price</th>
                            <th className="px-2 py-2 text-right">Stock</th>
                            <th className="px-2 py-2">Match</th>
                            <th className="px-2 py-2">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {pageItems.map((item, i) => (
                            <tr key={pageStart + i} className="border-b border-slate-800/60">
                              <td className="px-2 py-1.5 text-slate-500">{pageStart + i + 1}</td>
                              <td className="px-2 py-1.5 text-slate-200">{item.medicine_name || '—'}</td>
                              <td className="px-2 py-1.5 text-right font-mono text-slate-300">{item.price !== null ? `Rs.${item.price.toFixed(2)}` : '—'}</td>
                              <td className="px-2 py-1.5 text-right font-mono text-slate-300">{item.stock_quantity ?? '—'}</td>
                              <td className="px-2 py-1.5">{item.match_type === 'new' ? 'NEW' : item.match_type === 'update' ? `UPD (${item.match_confidence}%)` : `AMB (${item.match_confidence}%)`}</td>
                              <td className="px-2 py-1.5">{item.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Pagination controls */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-500">
                        Page {currentPage + 1} of {totalPages} — Items {pageStart + 1}–{Math.min(pageEnd, filteredItems.length)} of {filteredItems.length}
                      </span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => setHistoryPage(Math.max(0, currentPage - 1))}
                          disabled={currentPage === 0}
                          className="px-3 py-1 rounded border border-slate-600/50 text-slate-300 hover:bg-slate-800/40 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          ← Prev
                        </button>
                        {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
                          const pageNum = i;
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setHistoryPage(pageNum)}
                              className={`px-2 py-1 rounded border text-xs ${
                                currentPage === pageNum
                                  ? 'border-brand/50 bg-brand/10 text-brand'
                                  : 'border-slate-600/50 text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              {pageNum + 1}
                            </button>
                          );
                        })}
                        {totalPages > 10 && <span className="text-slate-500 px-1">...</span>}
                        <button
                          onClick={() => setHistoryPage(Math.min(totalPages - 1, currentPage + 1))}
                          disabled={currentPage >= totalPages - 1}
                          className="px-3 py-1 rounded border border-slate-600/50 text-slate-300 hover:bg-slate-800/40 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          Next →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* DATE AMBIGUITY DIALOG — blocks save until user confirms       */}
      {/* ============================================================ */}
      {ambiguousDateEntries.length > 0 && pendingSavePayloads && (
        <AmbiguousDateBatchDialog
          entries={ambiguousDateEntries}
          onResolve={(resolutions) => {
            // Apply confirmed dates to the pending payloads
            const updatedPayloads = pendingSavePayloads.map((payload, idx) => {
              const resolution = resolutions.find(r => r.rowIndex === idx);
              if (resolution) {
                return { ...payload, expiry_date: resolution.isoDate };
              }
              return payload;
            });
            setAmbiguousDateEntries([]);
            setPendingSavePayloads(null);
            setNotice(null);
            // Now save with confirmed dates
            (async () => {
              const res = await bulkProcessMedicines(updatedPayloads);
              setFastAutoSaved({ saved: res.saved, updated: res.updated });
              if (res.errors.length > 0) {
                setError(`Save completed with ${res.errors.length} errors. Check console for details.`);
              }
            })();
          }}
          onCancel={() => {
            setAmbiguousDateEntries([]);
            setPendingSavePayloads(null);
            setNotice('Upload cancelled — ambiguous dates were not confirmed.');
          }}
        />
      )}
        </>
      )}

      {/* ============================================================
          CONVERSION FACTOR BATCH DIALOG
          Shows after Process Items completes for all factor=1 items.
          Admin can set "1 Box = kitni units" for each product.
          ============================================================ */}
      {conversionDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 max-w-3xl w-full max-h-[80vh] overflow-y-auto">
            <h3 className="text-sm font-bold text-slate-100 mb-2 flex items-center gap-2">
              <Package className="h-4 w-4 text-brand" /> Review: Conversion Factor + Icon Category
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Niche listed products ke liye AI confident nahi hai. Agar aap jaante hain ke
              1 Box mein kitni units hain (conversion factor) aur product ka type kya hai
              (Tablet/Syrup/Injection waghera), toh select karein. Baaki khaali chhor sakte hain.
            </p>
            <div className="space-y-2 mb-4">
              {conversionDialogItems.map((item) => {
                const meds = getMedicines();
                const med = meds.find(m => m.id === item.medicine_id);
                const currentIconCat = med?.icon_category || 'default';
                return (
                  <div key={item.medicine_id} className="flex items-center gap-3 bg-slate-950/50 border border-slate-700/40 rounded-lg p-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-200 font-medium truncate">{item.name}</div>
                      <div className="text-[10px] text-slate-500">Stock: {item.original_box_qty} units (factor=1) | Icon: {currentIconCat}</div>
                    </div>
                    {/* Icon category selector */}
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-400">Icon:</span>
                      <select
                        value={iconCategoryInputs[item.medicine_id] || ''}
                        onChange={(e) => setIconCategoryInputs(prev => ({ ...prev, [item.medicine_id]: e.target.value }))}
                        className="bg-slate-900 border border-slate-700/50 rounded px-1.5 py-1 text-[11px] text-slate-200"
                      >
                        <option value="">—</option>
                        <option value="tablet">Tablet</option>
                        <option value="syrup">Syrup</option>
                        <option value="injection">Injection</option>
                        <option value="cream">Cream</option>
                        <option value="drops">Drops</option>
                        <option value="inhaler">Inhaler</option>
                        <option value="default">Default</option>
                      </select>
                    </div>
                    {/* Conversion factor input */}
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-400">1 Box =</span>
                      <input
                        type="number"
                        min="1"
                        placeholder="1"
                        value={item.inputFactor}
                        onChange={(e) => handleConversionInputChange(item.medicine_id, e.target.value)}
                        className="w-16 bg-slate-900 border border-slate-700/50 rounded px-2 py-1 text-xs text-slate-200 text-center"
                      />
                      <span className="text-[10px] text-slate-400">units</span>
                    </div>
                  </div>
                );
              })}
            </div>
            {conversionResult && (
              <div className="mb-3 text-sm text-brand bg-brand/10 border border-brand/30 rounded p-2">
                {conversionResult}
              </div>
            )}
            <div className="flex gap-2 justify-end">
              <button
                onClick={handleConversionSkip}
                className="px-4 py-2 rounded-lg text-xs border border-slate-600/50 text-slate-300 hover:bg-slate-800/40"
              >
                Skip (sab 1 par rahein)
              </button>
              <button
                onClick={handleConversionSave}
                disabled={conversionSaving}
                className="glow-btn px-4 py-2 rounded-lg text-xs flex items-center gap-2 disabled:opacity-40"
              >
                {conversionSaving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                Save & Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// SUB-COMPONENTS
// ============================================================

function TabButton({
  active, onClick, icon: Icon, label
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-md text-xs flex items-center gap-1.5 transition ${
        active
          ? 'bg-brand/15 text-brand border border-brand/30'
          : 'text-slate-400 hover:text-slate-200 border border-transparent'
      }`}
    >
      <Icon className="h-3.5 w-3.5" /> {label}
    </button>
  );
}

function ModeCard({
  active, onClick, icon: Icon, title, subtitle, badge
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  badge?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-left p-4 rounded-xl border transition flex items-start gap-3 ${
        active
          ? 'border-brand/50 bg-brand/5 shadow-[0_0_20px_rgba(2,195,154,0.08)]'
          : 'border-slate-700/40 bg-slate-950/40 hover:border-slate-600/60'
      }`}
    >
      <div className={`p-2 rounded-lg ${active ? 'bg-brand/15 text-brand' : 'bg-slate-800/60 text-slate-400'}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-semibold ${active ? 'text-slate-100' : 'text-slate-300'}`}>{title}</span>
          {badge && (
            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-400 border border-slate-700/40">
              {badge}
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{subtitle}</p>
      </div>
      {active && <ChevronRight className="h-4 w-4 text-brand flex-shrink-0" />}
    </button>
  );
}

function StatCard({
  label, sublabel, value, color, icon: Icon, active, onClick
}: {
  label: string;
  sublabel?: string;
  value: number;
  color: 'slate' | 'green' | 'amber' | 'red' | 'teal' | 'blue' | 'purple' | 'yellow';
  icon: React.ComponentType<{ className?: string }>;
  active?: boolean;
  onClick?: () => void;
}) {
  const colorClasses: Record<string, string> = {
    slate: 'border-slate-700/40 text-slate-300 bg-slate-900/40',
    green: 'border-green-500/40 text-green-300 bg-green-950/20',
    amber: 'border-amber-500/40 text-amber-300 bg-amber-950/20',
    red: 'border-red-500/40 text-red-300 bg-red-950/20',
    teal: 'border-brand/40 text-brand bg-brand/5',
    blue: 'border-blue-500/40 text-blue-300 bg-blue-950/20',
    purple: 'border-purple-500/40 text-purple-300 bg-purple-950/20',
    yellow: 'border-yellow-500/40 text-yellow-300 bg-yellow-950/20',
  };
  const iconColor: Record<string, string> = {
    slate: 'text-slate-400',
    green: 'text-green-400',
    amber: 'text-amber-400',
    red: 'text-red-400',
    teal: 'text-brand',
    blue: 'text-blue-400',
    purple: 'text-purple-400',
    yellow: 'text-yellow-400',
  };
  // Active card gets a glow ring; non-active cards are dimmed slightly
  const activeRing = active ? 'ring-2 ring-brand/60 shadow-[0_0_15px_rgba(2,195,154,0.15)] scale-[1.02]' : 'opacity-80 hover:opacity-100 hover:scale-[1.01]';
  return (
    <button
      onClick={onClick}
      className={`rounded-lg border p-3 flex items-center gap-2 transition-all duration-150 cursor-pointer flex-shrink-0 min-w-[140px] ${colorClasses[color]} ${activeRing}`}
    >
      <Icon className={`h-4 w-4 flex-shrink-0 ${iconColor[color]}`} />
      <div className="text-left">
        <div className="text-lg font-bold leading-none">{value}</div>
        <div className="text-[10px] uppercase tracking-wide opacity-70 mt-0.5">{label}</div>
        {sublabel && <div className="text-[9px] opacity-50 mt-0.5">{sublabel}</div>}
      </div>
    </button>
  );
}

function ResultRow({
  item, idx, reason, selected, onToggle,
  // Phase 3: 3-button action props (optional — passed from parent)
  isFlagged, isEditing, editForm, setEditForm,
  actionLoading, actionMsg,
  onConfirmAddAsIs, onEditAddShow, onEditAddSave, onEditCancel, onMoveToReview
}: {
  item: ProcessedItem;
  idx: number;
  reason: string;
  selected: boolean;
  onToggle: () => void;
  // Phase 3 optional props
  isFlagged?: boolean;
  isEditing?: boolean;
  editForm?: { name: string; price: string; stock: string; expiry: string };
  setEditForm?: (f: { name: string; price: string; stock: string; expiry: string }) => void;
  actionLoading?: boolean;
  actionMsg?: { idx: number; msg: string; type: 'success' | 'error' | 'info' } | null;
  onConfirmAddAsIs?: (idx: number) => void;
  onEditAddShow?: (idx: number) => void;
  onEditAddSave?: () => void;
  onEditCancel?: () => void;
  onMoveToReview?: (idx: number) => void;
}) {
  // Row styling based on status
  let rowClass = 'border-b border-slate-800/60';
  let statusBadge: React.ReactNode;

  if (item.status === 'clean') {
    rowClass += ' border-l-2 border-l-green-500/60';
    statusBadge = (
      <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-green-950/40 text-green-300 border border-green-700/40">
        <CheckCircle className="h-3 w-3" /> Clean
      </span>
    );
  } else if (item.status === 'flagged') {
    rowClass += ' bg-amber-950/15 border-l-2 border-l-amber-500/60';
    statusBadge = (
      <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-950/40 text-amber-300 border border-amber-700/40">
        <AlertTriangle className="h-3 w-3" /> Flagged
      </span>
    );
  } else {
    rowClass += ' bg-red-950/20 border-l-2 border-l-red-500/60';
    statusBadge = (
      <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-red-950/40 text-red-300 border border-red-700/40">
        <XCircle className="h-3 w-3" /> Failed
      </span>
    );
  }

  const matchBadge = (
    <span className={`text-[10px] px-1.5 py-0.5 rounded ${
      item.match_type === 'new' ? 'bg-blue-950/40 text-blue-300 border border-blue-700/40' :
      item.match_type === 'update' ? 'bg-teal-950/40 text-brand border border-brand/40' :
      'bg-purple-950/40 text-purple-300 border border-purple-700/40'
    }`}>
      {item.match_type === 'new' ? 'NEW' : item.match_type === 'update' ? `UPDATE (${item.match_confidence}%)` : `AMBIG (${item.match_confidence}%)`}
    </span>
  );

  return (
    <>
      <tr className={rowClass}>
        <td className="px-2 py-2 text-center">
          <input
            type="checkbox"
            checked={selected}
            onChange={onToggle}
            className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-800 text-brand focus:ring-brand/40 cursor-pointer"
          />
        </td>
        <td className="px-2 py-2 text-slate-200">
          <div className="font-medium truncate max-w-[160px]">{item.medicine_name || <span className="text-red-400 italic">— missing —</span>}</div>
          {item.matched_medicine_name && (
            <div className="text-[10px] text-slate-500 truncate max-w-[160px]">→ {item.matched_medicine_name}</div>
          )}
        </td>
        <td className="px-2 py-2 text-right font-mono text-slate-300">
          {item.price !== null ? `Rs.${item.price.toFixed(2)}` : <span className="text-red-400">—</span>}
        </td>
        <td className="px-2 py-2 text-right font-mono text-slate-300">
          {item.stock_quantity !== null ? item.stock_quantity : <span className="text-red-400">—</span>}
        </td>
        <td className="px-2 py-2 text-slate-300 font-mono text-[11px]">
          {item.expiry_date ? formatDisplay(item.expiry_date as string) : <span className="text-red-400">—</span>}
        </td>
        <td className="px-2 py-2">{matchBadge}</td>
        <td className="px-2 py-2">{statusBadge}</td>
        <td className="px-2 py-2 text-[11px] text-slate-400">
          <div className="leading-tight">{reason}</div>
          {item.flag_details.length > 1 && (
            <div className="text-slate-500 mt-0.5">+{item.flag_details.length - 1} more flag(s)</div>
          )}
        </td>
        {/* Phase 3: 3 action buttons for flagged items */}
        {isFlagged && onConfirmAddAsIs && onEditAddShow && onMoveToReview && (
          <td className="px-2 py-2">
            <div className="flex gap-1 flex-wrap">
              <button
                onClick={() => onConfirmAddAsIs(idx)}
                disabled={actionLoading}
                className="px-2 py-1 rounded text-[10px] bg-green-600/30 text-green-300 border border-green-500/40 hover:bg-green-600/50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                title="Confirm & Add As-Is — save with original values"
              >
                {actionLoading ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> : <Check className="h-2.5 w-2.5" />}
                Confirm & Add
              </button>
              <button
                onClick={() => onEditAddShow(idx)}
                disabled={actionLoading}
                className="px-2 py-1 rounded text-[10px] bg-blue-600/30 text-blue-300 border border-blue-500/40 hover:bg-blue-600/50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                title="Edit & Add — edit fields, then save"
              >
                <RefreshCw className="h-2.5 w-2.5" /> Edit & Add
              </button>
              <button
                onClick={() => onMoveToReview(idx)}
                disabled={actionLoading}
                className="px-2 py-1 rounded text-[10px] bg-amber-600/30 text-amber-300 border border-amber-500/40 hover:bg-amber-600/50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                title="Move to Review Queue — save for later"
              >
                <AlertCircle className="h-2.5 w-2.5" /> To Review
              </button>
            </div>
            {/* Inline action feedback */}
            {actionMsg && actionMsg.idx === idx && (
              <div className={`mt-1 text-[10px] px-1.5 py-0.5 rounded ${
                actionMsg.type === 'success' ? 'bg-green-950/40 text-green-300' :
                actionMsg.type === 'error' ? 'bg-red-950/40 text-red-300' :
                'bg-blue-950/40 text-blue-300'
              }`}>
                {actionMsg.msg}
              </div>
            )}
          </td>
        )}
      </tr>
      {/* Phase 3: Inline Edit Form row (shown when isEditing is true) */}
      {isEditing && editForm && setEditForm && onEditAddSave && onEditCancel && (
        <tr className="bg-slate-900/60 border-b border-slate-700/40">
          <td colSpan={9} className="px-4 py-3">
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex flex-col">
                <label className="text-[10px] text-slate-400 mb-1">Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="bg-slate-950/70 border border-slate-700/50 rounded px-2 py-1 text-xs text-slate-200 w-48"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[10px] text-slate-400 mb-1">Price (Rs)</label>
                <input
                  type="number"
                  step="0.01"
                  value={editForm.price}
                  onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                  className="bg-slate-950/70 border border-slate-700/50 rounded px-2 py-1 text-xs text-slate-200 w-24"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[10px] text-slate-400 mb-1">Stock Qty</label>
                <input
                  type="number"
                  value={editForm.stock}
                  onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                  className="bg-slate-950/70 border border-slate-700/50 rounded px-2 py-1 text-xs text-slate-200 w-20"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-[10px] text-slate-400 mb-1">Expiry</label>
                <input
                  type="text"
                  placeholder="YYYY-MM-DD or Apr 2027"
                  value={editForm.expiry}
                  onChange={(e) => setEditForm({ ...editForm, expiry: e.target.value })}
                  className="bg-slate-950/70 border border-slate-700/50 rounded px-2 py-1 text-xs text-slate-200 w-32"
                />
              </div>
              <button
                onClick={onEditAddSave}
                disabled={actionLoading}
                className="glow-btn px-3 py-1 rounded text-xs flex items-center gap-1 disabled:opacity-40"
              >
                {actionLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                Save Edit
              </button>
              <button
                onClick={onEditCancel}
                className="px-3 py-1 rounded text-xs border border-slate-600/50 text-slate-300 hover:bg-slate-800/40"
              >
                Cancel
              </button>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// ============================================================
// REVIEW QUEUE TAB COMPONENT
// ============================================================
function ReviewQueueTab({
  items, editingId, editForm, setEditForm,
  actionLoading, actionMsg,
  onApprove, onEditShow, onEditSave, onEditCancel, onDelete, onRefresh
}: {
  items: ReviewQueueItem[];
  editingId: string | null;
  editForm: { name: string; price: string; stock: string; expiry: string };
  setEditForm: (f: { name: string; price: string; stock: string; expiry: string }) => void;
  actionLoading: string | null;
  actionMsg: { id: string; msg: string; type: 'success' | 'error' | 'info' } | null;
  onApprove: (id: string) => void;
  onEditShow: (item: ReviewQueueItem) => void;
  onEditSave: () => void;
  onEditCancel: () => void;
  onDelete: (id: string) => void;
  onRefresh: () => void;
}) {
  return (
    <div className="immersive-card rounded-xl p-5 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-amber-400" /> Review Queue
          <span className="text-xs text-slate-500 font-normal">
            Flagged items for later review ({items.length} pending)
          </span>
        </h2>
        <button
          onClick={onRefresh}
          className="px-3 py-1 rounded border border-slate-600/50 text-slate-300 hover:bg-slate-800/40 text-xs flex items-center gap-1"
        >
          <RefreshCw className="h-3 w-3" /> Refresh
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-8 text-slate-500 text-sm">
          <CheckCircle className="h-8 w-8 mx-auto mb-2 opacity-40" />
          Review Queue khaali hai. Jab bhi koi flagged item &quot;Move to Review&quot; button se yahan bheja jaye, woh yahan persist hoga.
        </div>
      ) : (
        <div className="border border-slate-700/40 rounded-lg overflow-hidden">
          <div className="max-h-[60vh] overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-900/80 sticky top-0 z-10">
                <tr className="text-left text-slate-400 border-b border-slate-700/40">
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2 text-right">Price</th>
                  <th className="px-3 py-2 text-right">Stock</th>
                  <th className="px-3 py-2">Expiry</th>
                  <th className="px-3 py-2">Match</th>
                  <th className="px-3 py-2">Flag Reasons</th>
                  <th className="px-3 py-2">Added</th>
                  <th className="px-3 py-2 min-w-[280px]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <React.Fragment key={item.id}>
                    <tr className="border-b border-slate-800/60 bg-amber-950/10 border-l-2 border-l-amber-500/40">
                      <td className="px-3 py-2 text-slate-200">
                        <div className="font-medium">{item.medicine_name}</div>
                        {item.matched_medicine_name && (
                          <div className="text-[10px] text-slate-500">→ {item.matched_medicine_name}</div>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-slate-300">Rs.{item.price.toFixed(2)}</td>
                      <td className="px-3 py-2 text-right font-mono text-slate-300">{item.stock_quantity}</td>
                      <td className="px-3 py-2 text-slate-300 font-mono">{item.expiry_date}</td>
                      <td className="px-3 py-2">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                          item.match_type === 'new' ? 'bg-blue-950/40 text-blue-300 border border-blue-700/40' :
                          item.match_type === 'update' ? 'bg-teal-950/40 text-brand border border-brand/40' :
                          'bg-purple-950/40 text-purple-300 border border-purple-700/40'
                        }`}>
                          {item.match_type.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-[10px] text-slate-400">
                        {item.flag_reasons?.length > 0 ? item.flag_reasons.join('; ') : '—'}
                      </td>
                      <td className="px-3 py-2 text-[10px] text-slate-500">
                        {new Date(item.added_at).toLocaleString()}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex gap-1 flex-wrap">
                          <button
                            onClick={() => onApprove(item.id)}
                            disabled={actionLoading === item.id}
                            className="px-2 py-1 rounded text-[10px] bg-green-600/30 text-green-300 border border-green-500/40 hover:bg-green-600/50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                            title="Approve & Add As-Is — save to inventory with current values"
                          >
                            {actionLoading === item.id ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> : <Check className="h-2.5 w-2.5" />}
                            Confirm & Add
                          </button>
                          <button
                            onClick={() => onEditShow(item)}
                            disabled={actionLoading === item.id}
                            className="px-2 py-1 rounded text-[10px] bg-blue-600/30 text-blue-300 border border-blue-500/40 hover:bg-blue-600/50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                          >
                            <RefreshCw className="h-2.5 w-2.5" /> Edit & Add
                          </button>
                          <button
                            onClick={() => onDelete(item.id)}
                            disabled={actionLoading === item.id}
                            className="px-2 py-1 rounded text-[10px] bg-red-600/30 text-red-300 border border-red-500/40 hover:bg-red-600/50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                          >
                            <X className="h-2.5 w-2.5" /> Delete
                          </button>
                        </div>
                        {actionMsg && actionMsg.id === item.id && (
                          <div className={`mt-1 text-[10px] px-1.5 py-0.5 rounded ${
                            actionMsg.type === 'success' ? 'bg-green-950/40 text-green-300' :
                            actionMsg.type === 'error' ? 'bg-red-950/40 text-red-300' :
                            'bg-blue-950/40 text-blue-300'
                          }`}>
                            {actionMsg.msg}
                          </div>
                        )}
                      </td>
                    </tr>
                    {/* Inline Edit Form for Review Queue item */}
                    {editingId === item.id && (
                      <tr className="bg-slate-900/60 border-b border-slate-700/40">
                        <td colSpan={8} className="px-4 py-3">
                          <div className="flex flex-wrap items-end gap-3">
                            <div className="flex flex-col">
                              <label className="text-[10px] text-slate-400 mb-1">Name</label>
                              <input
                                type="text"
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                className="bg-slate-950/70 border border-slate-700/50 rounded px-2 py-1 text-xs text-slate-200 w-48"
                              />
                            </div>
                            <div className="flex flex-col">
                              <label className="text-[10px] text-slate-400 mb-1">Price (Rs)</label>
                              <input
                                type="number"
                                step="0.01"
                                value={editForm.price}
                                onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                                className="bg-slate-950/70 border border-slate-700/50 rounded px-2 py-1 text-xs text-slate-200 w-24"
                              />
                            </div>
                            <div className="flex flex-col">
                              <label className="text-[10px] text-slate-400 mb-1">Stock Qty</label>
                              <input
                                type="number"
                                value={editForm.stock}
                                onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                                className="bg-slate-950/70 border border-slate-700/50 rounded px-2 py-1 text-xs text-slate-200 w-20"
                              />
                            </div>
                            <div className="flex flex-col">
                              <label className="text-[10px] text-slate-400 mb-1">Expiry</label>
                              <input
                                type="text"
                                placeholder="YYYY-MM-DD or Apr 2027"
                                value={editForm.expiry}
                                onChange={(e) => setEditForm({ ...editForm, expiry: e.target.value })}
                                className="bg-slate-950/70 border border-slate-700/50 rounded px-2 py-1 text-xs text-slate-200 w-32"
                              />
                            </div>
                            <button
                              onClick={onEditSave}
                              disabled={actionLoading === item.id}
                              className="glow-btn px-3 py-1 rounded text-xs flex items-center gap-1 disabled:opacity-40"
                            >
                              {actionLoading === item.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                              Save & Add
                            </button>
                            <button
                              onClick={onEditCancel}
                              className="px-3 py-1 rounded text-xs border border-slate-600/50 text-slate-300 hover:bg-slate-800/40"
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <div className="text-[11px] text-slate-500">
        💡 Yahan items tab tak rehte hain jab tak aap explicitly Confirm/Edit/Delete na karein. Refresh ke baad bhi persist rehte hain (localStorage + DB).
      </div>
    </div>
  );
}
