'use client';

/**
 * MigrationWizard — Import from Previous System
 *
 * Flow:
 * 1. User uploads CSV/Excel from old system (Abuzar/WASILA/Excel)
 * 2. AI maps columns automatically (header-row only sent to API)
 * 3. User previews mapping, can manually correct
 * 4. On confirm, data is normalized and passed to existing bulkProcessMedicines()
 * 5. Progress + summary reused from Bulk Processor
 */

import React, { useState, useRef, useCallback } from 'react';
import {
  Upload, FileSpreadsheet, FileText, Loader2, Check, X, ArrowRight,
  RefreshCw, AlertCircle, CheckCircle, Database, Wand2, Table, Download
} from 'lucide-react';
import { parseCSVText } from '@/lib/pharma/bulk-processor';
import { bulkProcessMedicines, getMedicines } from '@/lib/pharma/store';
import { parseDateInput } from '@/lib/pharma/date-utils';
import type { BulkItem } from '@/lib/pharma/bulk-processor';

// ============================================================
// TYPES
// ============================================================

type Step = 'upload' | 'mapping' | 'processing' | 'done';

interface ColumnMapping {
  sourceHeader: string;
  targetField: TargetField;
  confidence: 'high' | 'medium' | 'low' | 'manual';
}

type TargetField =
  | 'medicine_name' | 'price' | 'stock_quantity' | 'expiry_date'
  | 'batch_number' | 'manufacturer' | 'brand' | 'category'
  | 'ignore';

const TARGET_FIELDS: { value: TargetField; label: string; required: boolean }[] = [
  { value: 'medicine_name', label: 'Medicine Name', required: true },
  { value: 'price', label: 'Sale Price', required: true },
  { value: 'stock_quantity', label: 'Stock Quantity', required: true },
  { value: 'expiry_date', label: 'Expiry Date', required: true },
  { value: 'batch_number', label: 'Batch Number', required: false },
  { value: 'manufacturer', label: 'Manufacturer', required: false },
  { value: 'brand', label: 'Brand', required: false },
  { value: 'category', label: 'Category', required: false },
  { value: 'ignore', label: '— Ignore —', required: false },
];

// ============================================================
// AI COLUMN MAPPING FUNCTION
// ============================================================

async function aiMapColumns(headers: string[]): Promise<ColumnMapping[]> {
  // Call our own API route (server-side) for AI column mapping
  const response = await fetch('/api/pharma/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'map-columns',
      headers,
    }),
  });

  if (!response.ok) {
    throw new Error('AI mapping API failed');
  }

  const data = await response.json();
  const aiMappings = data.mappings as Array<{
    source: string;
    target: TargetField;
    confidence: 'high' | 'medium' | 'low';
  }>;

  // Build full mapping for ALL headers (including unmapped ones)
  return headers.map(header => {
    const aiMatch = aiMappings.find(
      m => m.source === header || m.source.toLowerCase() === header.toLowerCase()
    );
    if (aiMatch) {
      return {
        sourceHeader: header,
        targetField: aiMatch.target,
        confidence: aiMatch.confidence as 'high' | 'medium' | 'low',
      };
    }
    return {
      sourceHeader: header,
      targetField: 'ignore' as TargetField,
      confidence: 'manual' as const,
    };
  });
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export function MigrationWizard() {
  const [step, setStep] = useState<Step>('upload');
  const [fileName, setFileName] = useState<string | null>(null);
  const [rawText, setRawText] = useState<string>('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [sampleRows, setSampleRows] = useState<string[][]>([]);
  const [mappings, setMappings] = useState<ColumnMapping[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{ saved: number; updated: number; errors: string[] } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ============================================================
  // STEP 1: FILE UPLOAD + PARSE
  // ============================================================

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setRawText(text);
      parseAndExtractHeaders(text);
    };
    reader.readAsText(file);
  }, []);

  const parseAndExtractHeaders = (text: string) => {
    const lines = text.trim().split('\n');
    if (lines.length === 0) return;

    // Detect delimiter (comma, tab, semicolon)
    const firstLine = lines[0];
    const delimiter = firstLine.includes('\t') ? '\t' :
                      firstLine.includes(';') ? ';' : ',';

    const parsedHeaders = firstLine.split(delimiter).map(h => h.trim().replace(/^["']|["']$/g, ''));
    const parsedSampleRows = lines.slice(1, 6).map(line =>
      line.split(delimiter).map(c => c.trim().replace(/^["']|["']$/g, ''))
    );

    setHeaders(parsedHeaders);
    setSampleRows(parsedSampleRows);
  };

  // ============================================================
  // STEP 2: AI COLUMN MAPPING
  // ============================================================

  const handleAIMap = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const aiMappings = await aiMapColumns(headers);
      setMappings(aiMappings);
      setStep('mapping');
    } catch (err: any) {
      setAiError(err.message || 'AI mapping failed. You can map manually.');
      // Still go to mapping screen with auto-guess
      const guessed = headers.map(h => {
        const hl = h.toLowerCase();
        let target: TargetField = 'ignore';
        if (hl.includes('name') || hl.includes('product') || hl.includes('item') || hl.includes('med')) target = 'medicine_name';
        else if (hl.includes('price') || hl.includes('rate') || hl.includes('s.r') || hl.includes('sale') || hl.includes('mrp')) target = 'price';
        else if (hl.includes('qty') || hl.includes('stock') || hl.includes('quantity') || hl.includes('on')) target = 'stock_quantity';
        else if (hl.includes('exp') || hl.includes('date')) target = 'expiry_date';
        else if (hl.includes('batch') || hl.includes('lot')) target = 'batch_number';
        else if (hl.includes('mfg') || hl.includes('comp') || hl.includes('manuf')) target = 'manufacturer';
        else if (hl.includes('brand')) target = 'brand';
        else if (hl.includes('categ') || hl.includes('type')) target = 'category';
        return {
          sourceHeader: h,
          targetField: target,
          confidence: 'manual' as const,
        };
      });
      setMappings(guessed);
      setStep('mapping');
    } finally {
      setAiLoading(false);
    }
  };

  // ============================================================
  // STEP 3: MAPPING PREVIEW + CONFIRM
  // ============================================================

  const handleMappingChange = (index: number, newTarget: TargetField) => {
    setMappings(prev => prev.map((m, i) =>
      i === index ? { ...m, targetField: newTarget, confidence: 'manual' } : m
    ));
  };

  const canProceed = () => {
    const required = TARGET_FIELDS.filter(f => f.required);
    return required.every(req =>
      mappings.some(m => m.targetField === req.value)
    );
  };

  // ============================================================
  // STEP 4: PROCESS (uses existing bulkProcessMedicines)
  // ============================================================

  const handleProcess = async () => {
    setStep('processing');
    setProcessing(true);

    try {
      // Build field-name lookup from mappings
      const fieldMap = new Map<string, TargetField>();
      for (const m of mappings) {
        if (m.targetField !== 'ignore') {
          fieldMap.set(m.sourceHeader, m.targetField);
        }
      }

      // Parse the raw CSV and transform each row into BulkItem format
      const lines = rawText.trim().split('\n');
      const delimiter = lines[0].includes('\t') ? '\t' :
                        lines[0].includes(';') ? ';' : ',';

      const sourceHeaders = lines[0].split(delimiter).map(h => h.trim().replace(/^["']|["']$/g, ''));

      const bulkItems: BulkItem[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cells = lines[i].split(delimiter).map(c => c.trim().replace(/^["']|["']$/g, ''));

        const rowData: Record<string, string> = {};
        sourceHeaders.forEach((h, idx) => {
          rowData[h] = cells[idx] || '';
        });

        // Extract fields using mapping
        let medicine_name = '';
        let price: number | null = null;
        let stock_quantity: number | null = null;
        let expiry_date: string | null = null;

        for (const [header, target] of fieldMap) {
          const value = rowData[header] || '';
          switch (target) {
            case 'medicine_name': medicine_name = value; break;
            case 'price':
              price = parseFloat(value.replace(/[^0-9.]/g, '')) || null;
              break;
            case 'stock_quantity':
              stock_quantity = parseInt(value.replace(/[^0-9-]/g, '')) || null;
              break;
            case 'expiry_date':
              // Normalize date using existing date-utils
              const parsed = parseDateInput(value);
              expiry_date = parsed.iso || value;
              break;
          }
        }

        if (medicine_name) {
          bulkItems.push({
            medicine_name,
            price,
            stock_quantity,
            expiry_date,
            confidence_flags: [],
            source_format: 'csv',
            row_index: i,
          });
        }
      }

      // CALL EXISTING bulkProcessMedicines — no new processing logic!
      const res = await bulkProcessMedicines(bulkItems.map(item => ({
        medicine_name: item.medicine_name,
        price: item.price || 0,
        stock_quantity: item.stock_quantity || 0,
        expiry_date: item.expiry_date || '',
        match_type: 'new', // Let bulkProcessMedicines handle matching
      })));

      setResult({
        saved: res.saved,
        updated: res.updated,
        errors: res.errors,
      });
      setStep('done');
    } catch (err: any) {
      setResult({
        saved: 0,
        updated: 0,
        errors: [err.message || 'Processing failed'],
      });
      setStep('done');
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    setStep('upload');
    setFileName(null);
    setRawText('');
    setHeaders([]);
    setSampleRows([]);
    setMappings([]);
    setResult(null);
    setAiError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-brand/10 via-slate-950/70 to-slate-950/40 border border-brand/25 rounded-xl p-5 flex items-center gap-4">
        <div className="bg-brand/10 p-3 rounded-xl text-brand border border-brand/20">
          <Wand2 className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-slate-200">Migration Wizard</h2>
          <p className="text-xs text-slate-400">
            Purane system (Abuzar/WASILA/Excel) se data import karein — AI automatically columns map karega
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-brand bg-brand/10 px-3 py-1.5 rounded-lg border border-brand/20">
          <Database className="h-3 w-3" /> MIGRATION
        </div>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2 text-xs">
        {[
          { num: 1, label: 'Upload', active: step === 'upload' },
          { num: 2, label: 'AI Mapping', active: step === 'mapping' },
          { num: 3, label: 'Process', active: step === 'processing' },
          { num: 4, label: 'Done', active: step === 'done' },
        ].map((s, i) => (
          <React.Fragment key={s.num}>
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
              s.active ? 'bg-brand/15 border-brand/30 text-brand' : 'border-slate-700/40 text-slate-500'
            }`}>
              <span className="font-bold">{s.num}</span>
              <span>{s.label}</span>
            </div>
            {i < 3 && <ArrowRight className="h-3 w-3 text-slate-600" />}
          </React.Fragment>
        ))}
      </div>

      {/* STEP 1: UPLOAD */}
      {step === 'upload' && (
        <div className="immersive-card rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Upload className="h-4 w-4 text-brand" /> CSV/Excel File Upload Karein
          </h3>

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-700/60 hover:border-brand/50 rounded-xl p-10 text-center cursor-pointer transition group bg-slate-950/40"
          >
            <FileSpreadsheet className="h-12 w-12 text-slate-500 group-hover:text-brand mx-auto mb-3 transition" />
            <p className="text-sm text-slate-300 font-medium">CSV ya Excel file upload karein</p>
            <p className="text-xs text-slate-500 mt-1">Supported: .csv, .txt (tab/semicolon/comma delimited)</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt,.xls,.xlsx"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {fileName && (
            <div className="flex items-center gap-3 bg-slate-950/40 border border-slate-700/40 rounded-lg p-3">
              <CheckCircle className="h-5 w-5 text-green-400" />
              <div className="flex-1">
                <div className="text-sm text-slate-200 font-medium">{fileName}</div>
                <div className="text-xs text-slate-500">
                  {headers.length} columns detected • {rawText.trim().split('\n').length - 1} rows
                </div>
              </div>
            </div>
          )}

          {headers.length > 0 && (
            <div className="bg-slate-950/40 border border-slate-700/40 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-2">Detected Columns:</div>
              <div className="flex flex-wrap gap-2">
                {headers.map((h, i) => (
                  <span key={i} className="text-[10px] px-2 py-1 rounded bg-slate-800/60 text-slate-300 border border-slate-700/40">
                    {h}
                  </span>
                ))}
              </div>
            </div>
          )}

          {aiError && (
            <div className="flex items-center gap-2 text-xs text-amber-300 bg-amber-950/30 border border-amber-700/40 rounded p-2">
              <AlertCircle className="h-4 w-4" /> {aiError}
            </div>
          )}

          {headers.length > 0 && (
            <button
              onClick={handleAIMap}
              disabled={aiLoading}
              className="glow-btn px-5 py-2.5 rounded-lg text-sm flex items-center gap-2 disabled:opacity-40"
            >
              {aiLoading ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> AI Columns Map Kar Raha Hai...</>
              ) : (
                <><Wand2 className="h-4 w-4" /> AI Auto-Map Columns</>
              )}
            </button>
          )}
        </div>
      )}

      {/* STEP 2: MAPPING PREVIEW */}
      {step === 'mapping' && (
        <div className="immersive-card rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Table className="h-4 w-4 text-brand" /> Column Mapping — Review & Confirm
          </h3>
          <p className="text-xs text-slate-400">
            AI ne columns map kiye hain. Review karein — agar koi galat hai, dropdown se correct karein.
          </p>

          {/* Mapping Table */}
          <div className="border border-slate-700/40 rounded-lg overflow-hidden">
            <div className="max-h-96 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-900/80 sticky top-0 z-10">
                  <tr className="text-left text-slate-400 border-b border-slate-700/40">
                    <th className="px-3 py-2">Your Column</th>
                    <th className="px-3 py-2">Sample Data</th>
                    <th className="px-3 py-2">→ Map To</th>
                    <th className="px-3 py-2">Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {mappings.map((m, i) => (
                    <tr key={i} className="border-b border-slate-800/60">
                      <td className="px-3 py-2 text-slate-200 font-medium">{m.sourceHeader}</td>
                      <td className="px-3 py-2 text-slate-500 font-mono text-[10px] max-w-[120px] truncate">
                        {sampleRows[0]?.[i] || '—'}
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={m.targetField}
                          onChange={(e) => handleMappingChange(i, e.target.value as TargetField)}
                          className="bg-slate-900 border border-slate-700/50 rounded px-2 py-1 text-xs text-slate-200"
                        >
                          {TARGET_FIELDS.map(f => (
                            <option key={f.value} value={f.value}>
                              {f.label}{f.required ? ' *' : ''}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                          m.confidence === 'high' ? 'bg-green-950/40 text-green-300 border border-green-700/40' :
                          m.confidence === 'medium' ? 'bg-yellow-950/40 text-yellow-300 border border-yellow-700/40' :
                          m.confidence === 'low' ? 'bg-orange-950/40 text-orange-300 border border-orange-700/40' :
                          'bg-slate-800/60 text-slate-400 border border-slate-700/40'
                        }`}>
                          {m.confidence}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Required fields check */}
          <div className="flex items-center gap-2 text-xs">
            {TARGET_FIELDS.filter(f => f.required).map(f => {
              const mapped = mappings.some(m => m.targetField === f.value);
              return (
                <span key={f.value} className={`px-2 py-1 rounded border ${
                  mapped ? 'bg-green-950/30 text-green-300 border-green-700/30' : 'bg-red-950/30 text-red-300 border-red-700/30'
                }`}>
                  {mapped ? '✓' : '✗'} {f.label}
                </span>
              );
            })}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setStep('upload')}
              className="px-4 py-2 rounded-lg text-xs border border-slate-600/50 text-slate-300 hover:bg-slate-800/40"
            >
              ← Back
            </button>
            <button
              onClick={handleProcess}
              disabled={!canProceed()}
              className="glow-btn px-5 py-2 rounded-lg text-xs flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Check className="h-3.5 w-3.5" /> Confirm & Process ({rawText.trim().split('\n').length - 1} rows)
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: PROCESSING */}
      {step === 'processing' && (
        <div className="immersive-card rounded-xl p-8 text-center">
          <Loader2 className="h-12 w-12 text-brand mx-auto mb-4 animate-spin" />
          <h3 className="text-sm font-semibold text-slate-200 mb-2">Processing Data...</h3>
          <p className="text-xs text-slate-400">
            {rawText.trim().split('\n').length - 1} rows process ho rahi hain. Existing Bulk-Processor engine use ho raha hai.
          </p>
        </div>
      )}

      {/* STEP 4: DONE */}
      {step === 'done' && result && (
        <div className="immersive-card rounded-xl p-6 space-y-4">
          {result.saved > 0 || result.updated > 0 ? (
            <>
              <div className="flex items-center gap-3 text-green-300">
                <CheckCircle className="h-8 w-8" />
                <div>
                  <h3 className="text-sm font-bold">Migration Successful!</h3>
                  <p className="text-xs text-slate-400">{result.saved} new + {result.updated} updated medicines import ho gaye</p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3 text-red-300">
              <X className="h-8 w-8" />
              <div>
                <h3 className="text-sm font-bold">Migration Failed</h3>
                <p className="text-xs text-slate-400">{result.errors[0] || 'Unknown error'}</p>
              </div>
            </div>
          )}

          {result.errors.length > 0 && (
            <div className="bg-red-950/20 border border-red-700/30 rounded p-3 text-xs text-red-300 max-h-40 overflow-y-auto">
              {result.errors.slice(0, 10).map((err, i) => (
                <div key={i}>• {err}</div>
              ))}
              {result.errors.length > 10 && <div>... +{result.errors.length - 10} more</div>}
            </div>
          )}

          <button
            onClick={handleReset}
            className="px-5 py-2 rounded-lg text-xs border border-slate-600/50 text-slate-300 hover:bg-slate-800/40 flex items-center gap-2"
          >
            <RefreshCw className="h-3.5 w-3.5" /> New Migration
          </button>
        </div>
      )}
    </div>
  );
}
