'use client';

import React, { useState, useRef, useCallback } from 'react';
import {
  Upload, FileText, CheckCircle, AlertTriangle, Trash2,
  Download, Plus, Sparkles, Brain, Zap, Bot, Loader2,
  FileSpreadsheet, Clipboard, Rocket, TrendingUp, Package,
  Image as ImageIcon
} from 'lucide-react';
import { bulkImportMedicines, getMedicines } from '@/lib/pharma/store';
import { authFetch } from '@/lib/pharma/api-client';
import type { Medicine, MedicineCategory, DosageForm, PackUnit } from '@/lib/pharma/types';

const CATEGORIES: MedicineCategory[] = ['Antibiotic', 'Painkiller', 'Cardiac', 'Diabetes', 'Dermatology', 'Gastro', 'Respiratory', 'Neurology', 'Ophthalmic', 'Vitamins', 'Antifungal', 'Antiviral', 'Hormonal', 'Other'];
const DOSAGE_FORMS: DosageForm[] = ['Tablet', 'Syrup', 'Injection', 'Capsule', 'Cream', 'Drop', 'Ointment', 'Powder', 'Inhaler', 'Suppository'];
const PACK_UNITS: PackUnit[] = ['Strip', 'Bottle', 'Vial', 'Tube', 'Box', 'Sachet', 'Ampoule'];

interface EnrichedMedicine {
  name: string;
  generic_name: string;
  brand: string;
  category: MedicineCategory;
  sub_category: string;
  manufacturer: string;
  dosage_form: DosageForm;
  strength: string;
  pack_size: number;
  unit: PackUnit;
  purchase_price: number;
  sale_price: number;
  mrp: number;
  is_prescription_required: boolean;
  is_controlled_substance: boolean;
  storage_conditions: string;
  nearest_expiry: string;
  original_name?: string;
}

type ImportMode = 'ai-smart' | 'csv-file' | 'invoice-parse';

export function BulkImportView() {
  const [mode, setMode] = useState<ImportMode>('ai-smart');

  return (
    <div className="space-y-4 animate-fade-in">

      {/* Header */}
      <div className="bg-gradient-to-r from-brand/10 via-slate-950/70 to-slate-950/40 border border-brand/25 rounded-xl p-5 flex items-center gap-4">
        <div className="bg-brand/10 p-3 rounded-xl text-brand border border-brand/20 animate-pulse-glow">
          <Rocket className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-slate-200">AI-Powered Bulk Import Engine</h2>
          <p className="text-xs text-slate-400">
            50,000+ medicines import karein bina manual entry ke — AI sab kuch automatically bharega
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-[10px] font-mono text-brand bg-brand/10 px-3 py-1.5 rounded-lg border border-brand/20">
          <Zap className="h-3 w-3" /> AI AUTOMATED
        </div>
      </div>

      {/* Mode Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <ModeCard
          active={mode === 'ai-smart'}
          onClick={() => setMode('ai-smart')}
          icon={Brain}
          title="Smart AI Import"
          subtitle="Naam list paste karein, AI baqi sab bharega"
          badge="RECOMMENDED"
        />
        <ModeCard
          active={mode === 'csv-file'}
          onClick={() => setMode('csv-file')}
          icon={FileSpreadsheet}
          title="CSV / Excel File"
          subtitle="File upload karein, automatic parse ho jayega"
        />
        <ModeCard
          active={mode === 'invoice-parse'}
          onClick={() => setMode('invoice-parse')}
          icon={Clipboard}
          title="Invoice / PDF Parser"
          subtitle="Supplier ki raw text paste karein, AI extract karega"
        />
      </div>

      {/* Mode Content */}
      {mode === 'ai-smart' && <AISmartImport />}
      {mode === 'csv-file' && <CSVFileImport />}
      {mode === 'invoice-parse' && <InvoiceParseImport />}
    </div>
  );
}

// ============ MODE 1: AI SMART IMPORT ============
function AISmartImport() {
  const [inputText, setInputText] = useState('');
  const [enriched, setEnriched] = useState<EnrichedMedicine[]>([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0, current: 0 });
  const [imported, setImported] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);

  const medicineNames = inputText
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0 && !l.toLowerCase().startsWith('name') && !l.toLowerCase().startsWith('medicine'));

  const handleEnrich = async () => {
    if (medicineNames.length === 0) {
      setError('Pehle medicine names paste karein');
      return;
    }
    setError(null);
    setEnriched([]);
    setImported(0);
    setProcessing(true);
    setProgress({ done: 0, total: medicineNames.length, current: 0 });

    const allEnriched: EnrichedMedicine[] = [];
    const BATCH_SIZE = 50;

    // Process in batches of 50
    for (let i = 0; i < medicineNames.length; i += BATCH_SIZE) {
      const batch = medicineNames.slice(i, i + BATCH_SIZE);
      setProgress(prev => ({ ...prev, current: i }));

      try {
        const res = await authFetch('/api/pharma/ai-enrich', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ names: batch }),
        });
        // BUG 2 PATTERN FIX: Guard against HTML error pages before JSON parse
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error(`Server error (${res.status}) — skipping batch.`);
        }
        const json = await res.json();

        if (!json.success) throw new Error(json.error || 'AI enrichment failed');

        allEnriched.push(...json.enriched);
        setEnriched([...allEnriched]);
        setProgress(prev => ({ ...prev, done: prev.done + json.enriched.length }));
      } catch (err: any) {
        console.error('Batch error:', err);
        // Continue with next batch even if one fails
      }

      // Small delay between batches to avoid rate limiting
      if (i + BATCH_SIZE < medicineNames.length) {
        await new Promise(r => setTimeout(r, 500));
      }
    }

    setProcessing(false);
    setProgress(prev => ({ ...prev, current: medicineNames.length }));
  };

  const handleImport = () => {
    if (enriched.length === 0) return;
    const result = bulkImportMedicines(enriched as any);
    setImported(result.count);
    setEnriched([]);
    setInputText('');
    setProgress({ done: 0, total: 0, current: 0 });
    alert(`✅ ${result.count} medicines successfully import ho gaye!`);
  };

  // ===== Upload Handlers (Image / CSV / Excel) =====
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setScanning(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      try {
        const res = await authFetch('/api/pharma/delivery-scan-image', {
          method: 'POST',
          body: JSON.stringify({ imageData: base64, catalog: '' }),
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.error || 'Image scan failed');
        const names = (json.items || [])
          .map((item: any) => item.medicine_name)
          .filter(Boolean);
        if (names.length > 0) {
          setInputText(prev => (prev.trim() ? prev.trim() + '\n' : '') + names.join('\n'));
        } else {
          setError('No medicines detected in image');
        }
      } catch (err: any) {
        setError(err.message || 'Image scan failed');
      } finally {
        setScanning(false);
      }
    };
    reader.onerror = () => {
      setError('Failed to read image file');
      setScanning(false);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      let startIdx = 0;
      if (lines.length > 0) {
        const firstLower = lines[0].toLowerCase();
        if (firstLower.includes('name') || firstLower.includes('medicine') || firstLower.includes('product')) {
          startIdx = 1;
        }
      }
      const names = lines.slice(startIdx).map(line => {
        const firstCol = line.split(',')[0] || '';
        return firstCol.trim().replace(/^["']|["']$/g, '');
      }).filter(n => n.length > 0);
      if (names.length > 0) {
        setInputText(prev => (prev.trim() ? prev.trim() + '\n' : '') + names.join('\n'));
      } else {
        setError('No medicine names found in CSV');
      }
    };
    reader.onerror = () => setError('Failed to read CSV file');
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = reader.result as string;
        // Excel files are binary; attempt to extract readable strings as names
        const matches = text.match(/[A-Za-z][A-Za-z0-9\s\-()%./]{2,80}/g) || [];
        const names = matches
          .map(m => m.trim())
          .filter(m => m.length >= 3 && /^[A-Za-z]/.test(m) && !/[<>{}|\\^]/.test(m))
          .filter((m, i, arr) => arr.indexOf(m) === i)
          .slice(0, 500);
        if (names.length > 0) {
          setInputText(prev => (prev.trim() ? prev.trim() + '\n' : '') + names.join('\n'));
        } else {
          alert('Excel support coming soon');
        }
      } catch {
        alert('Excel support coming soon');
      }
    };
    reader.onerror = () => alert('Excel support coming soon');
    reader.readAsText(file);
    e.target.value = '';
  };

  const progressPct = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

      {/* Input Panel */}
      <div className="lg:col-span-5 immersive-card rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <Brain className="h-5 w-5 text-brand" />
          <h3 className="text-sm font-semibold text-slate-200">AI Smart Import</h3>
        </div>
        <p className="text-xs text-slate-400">
          Medicine names paste karein (har line ek medicine). AI automatically fill karega: generic name, category, dosage form, manufacturer, pricing, Rx requirement — sab kuch!
        </p>

        {/* Upload Buttons (Image / CSV / Excel) */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="file"
            ref={imageInputRef}
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
          <input
            type="file"
            ref={csvInputRef}
            accept=".csv"
            className="hidden"
            onChange={handleCSVUpload}
          />
          <input
            type="file"
            ref={excelInputRef}
            accept=".xlsx,.xls"
            className="hidden"
            onChange={handleExcelUpload}
          />
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            disabled={processing || scanning}
            className="flex items-center gap-1.5 text-[11px] bg-slate-900 border border-slate-800 text-slate-300 hover:text-brand hover:border-brand/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors disabled:opacity-50"
          >
            <ImageIcon className="h-3.5 w-3.5" /> Image Upload
          </button>
          <button
            type="button"
            onClick={() => csvInputRef.current?.click()}
            disabled={processing || scanning}
            className="flex items-center gap-1.5 text-[11px] bg-slate-900 border border-slate-800 text-slate-300 hover:text-brand hover:border-brand/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors disabled:opacity-50"
          >
            <FileText className="h-3.5 w-3.5" /> CSV Upload
          </button>
          <button
            type="button"
            onClick={() => excelInputRef.current?.click()}
            disabled={processing || scanning}
            className="flex items-center gap-1.5 text-[11px] bg-slate-900 border border-slate-800 text-slate-300 hover:text-brand hover:border-brand/30 px-2.5 py-1.5 rounded cursor-pointer transition-colors disabled:opacity-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" /> Excel Upload
          </button>
          {scanning && (
            <span className="flex items-center gap-1 text-[10px] text-brand">
              <Loader2 className="h-3 w-3 animate-spin" /> Scanning image...
            </span>
          )}
        </div>

        <textarea
          className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-3 rounded-lg text-xs font-mono focus:outline-none focus:border-brand resize-none"
          rows={12}
          placeholder={`Paste medicine names here (one per line)...\n\nExample:\nAugmentin 625mg\nPanadol Extra\nGlucophage 500mg\nAmoxicillin 250mg\nRisek 20mg\n...`}
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          disabled={processing}
        />

        <div className="flex justify-between items-center text-[10px] text-slate-500">
          <span>{medicineNames.length} medicines detected</span>
          {medicineNames.length > 50 && (
            <span className="text-amber-400 font-semibold">
              Will process in {Math.ceil(medicineNames.length / 50)} AI batches
            </span>
          )}
        </div>

        <button
          onClick={handleEnrich}
          disabled={processing || medicineNames.length === 0}
          className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {processing ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> AI Processing... {progressPct}%</>
          ) : (
            <><Sparkles className="h-4 w-4" /> Enrich with AI ({medicineNames.length} meds)</>
          )}
        </button>

        {/* Progress Bar */}
        {processing && (
          <div className="space-y-2">
            <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-brand to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>Processed: {progress.done} / {progress.total}</span>
              <span>~{Math.ceil((progress.total - progress.done) / 50 * 8)}s remaining</span>
            </div>
          </div>
        )}

        {/* Quick Load Examples */}
        <div className="pt-2 border-t border-slate-800/50">
          <p className="text-[10px] text-slate-500 mb-2 font-mono uppercase">Quick Test:</p>
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => setInputText(SAMPLE_NAMES_10)}
              className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 hover:text-brand hover:border-brand/30 px-2 py-1 rounded cursor-pointer"
            >
              10 medicines
            </button>
            <button
              onClick={() => setInputText(SAMPLE_NAMES_50)}
              className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 hover:text-brand hover:border-brand/30 px-2 py-1 rounded cursor-pointer"
            >
              50 medicines
            </button>
            <button
              onClick={() => setInputText(SAMPLE_NAMES_100)}
              className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 hover:text-brand hover:border-brand/30 px-2 py-1 rounded cursor-pointer"
            >
              100 medicines
            </button>
          </div>
        </div>
      </div>

      {/* Results Panel */}
      <div className="lg:col-span-7 immersive-card rounded-xl p-5 min-h-[500px]">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Package className="h-4 w-4 text-brand" /> AI Enriched Preview
            {enriched.length > 0 && <span className="text-brand">({enriched.length})</span>}
          </h3>
          {enriched.length > 0 && (
            <button onClick={handleImport} className="text-[10px] glow-btn px-3 py-1.5 rounded font-bold flex items-center gap-1 cursor-pointer">
              <Plus className="h-3 w-3" /> Import All {enriched.length}
            </button>
          )}
        </div>

        {imported > 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="h-12 w-12 mx-auto mb-3 text-brand" />
            <p className="text-sm text-brand font-bold">{imported} medicines imported!</p>
            <button onClick={() => setImported(0)} className="mt-3 text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer">Import more</button>
          </div>
        ) : enriched.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-xs">
            <Bot className="h-10 w-10 mx-auto mb-3 opacity-50" />
            {processing ? 'AI is enriching your medicines...' : 'Enriched medicines will appear here'}
            {processing && <Loader2 className="h-4 w-4 animate-spin text-brand mx-auto mt-2" />}
          </div>
        ) : (
          <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
            {enriched.map((med, i) => (
              <div key={i} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
                <div className="flex justify-between items-start mb-1.5">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold text-slate-200">{med.name}</p>
                      {med.is_prescription_required && <span className="text-[8px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1 py-0.5 rounded font-bold">Rx</span>}
                    </div>
                    {med.original_name && med.original_name !== med.name && (
                      <p className="text-[9px] text-slate-500 italic">from: "{med.original_name}"</p>
                    )}
                  </div>
                  <span className="text-[9px] bg-brand/10 text-brand px-1.5 py-0.5 rounded">{med.category}</span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-[9px] text-slate-400">
                  <span>Generic: <span className="text-slate-300">{med.generic_name || '-'}</span></span>
                  <span>Form: <span className="text-slate-300">{med.dosage_form}</span></span>
                  <span>Strength: <span className="text-slate-300">{med.strength || '-'}</span></span>
                  <span>Mfr: <span className="text-slate-300">{med.manufacturer}</span></span>
                  <span>Buy: <span className="text-slate-300">{med.purchase_price}</span></span>
                  <span>Sell: <span className="text-brand font-bold">{med.sale_price}</span></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Banner */}
      <div className="lg:col-span-12 immersive-card rounded-xl p-5">
        <div className="flex items-start gap-3">
          <div className="bg-brand/10 p-2 rounded-lg text-brand border border-brand/15 flex-shrink-0">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div className="text-xs text-slate-300 space-y-1">
            <p className="font-semibold text-slate-200">50,000 medicines kaise import karein? — 3 tarike:</p>
            <p className="text-slate-400"><strong className="text-brand">1. AI Smart Import:</strong> Medicine names ki list paste karein (supplier se mili, Excel se copy, ya manual likhi). AI har medicine ke liye category, generic name, pricing sab automatic bharega. 50 medicines per batch process hote hain.</p>
            <p className="text-slate-400"><strong className="text-brand">2. CSV File Upload:</strong> Agar aapke paas pehle se Excel/CSV hai (distributor se mila ya purane software se export kiya), wo upload karein. Automatic parse ho jayega.</p>
            <p className="text-slate-400"><strong className="text-brand">3. Invoice Parser:</strong> Supplier ki PDF/email ka text copy-paste karein. AI extract karega medicines + prices + quantities sab.</p>
            <p className="text-amber-400 mt-2"><strong>Pro Tip:</strong> 50,000 medicines ke liye CSV upload sabse fast hai (seconds mein). AI Smart Import best hai jab sirf names hain aur data enrich karna hai.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ MODE 2: CSV FILE IMPORT ============
function CSVFileImport() {
  const [dragOver, setDragOver] = useState(false);
  const [parsed, setParsed] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [imported, setImported] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const parseCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') { inQuotes = !inQuotes; continue; }
      if (char === ',' && !inQuotes) { result.push(current.trim()); current = ''; continue; }
      current += char;
    }
    result.push(current.trim());
    return result;
  };

  const handleFile = useCallback((file: File) => {
    setError(null);
    setParsed([]);
    setImported(0);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      // Parse inline to avoid useCallback dependency issues
      const lines = text.trim().split('\n');
      if (lines.length < 2) {
        setError('CSV mein kam se kam header aur 1 data row honi chahiye');
        return;
      }
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
      const records: any[] = [];
      let errorCount = 0;
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const values = parseCSVLine(line);
        const row: Record<string, string> = {};
        headers.forEach((h, idx) => { row[h] = (values[idx] || '').replace(/"/g, ''); });
        if (!row.name) { errorCount++; continue; }
        records.push({
          name: row.name,
          generic_name: row.generic_name || '',
          brand: row.brand || '',
          category: CATEGORIES.includes(row.category as MedicineCategory) ? row.category : 'Other',
          sub_category: row.sub_category || '',
          manufacturer: row.manufacturer || 'Generic',
          dosage_form: DOSAGE_FORMS.includes(row.dosage_form as DosageForm) ? row.dosage_form : 'Tablet',
          strength: row.strength || '',
          pack_size: parseInt(row.pack_size) || 10,
          unit: PACK_UNITS.includes(row.unit as PackUnit) ? row.unit : 'Strip',
          purchase_price: parseFloat(row.purchase_price) || 0,
          sale_price: parseFloat(row.sale_price) || 0,
          mrp: parseFloat(row.mrp) || parseFloat(row.sale_price) || 0,
          tax_percentage: 0,
          reorder_level: parseInt(row.reorder_level) || 10,
          is_prescription_required: row.is_prescription_required === 'true' || row.rx === 'true',
          is_controlled_substance: false,
          storage_conditions: row.storage_conditions || 'Store below 25°C',
          nearest_expiry: row.nearest_expiry || '',
        });
      }
      setParsed(records);
      if (errorCount > 0) {
        setError(`${errorCount} rows skip hui (name missing). ${records.length} valid medicines parsed.`);
      }
    };
    reader.onerror = () => setError('File read nahi ho saka');
    reader.readAsText(file);
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleImport = () => {
    if (parsed.length === 0) return;
    const result = bulkImportMedicines(parsed as any);
    setImported(result.count);
    setParsed([]);
    setFileName('');
    alert(`✅ ${result.count} medicines imported!`);
  };

  const downloadTemplate = () => {
    const template = `name,generic_name,brand,category,manufacturer,dosage_form,strength,pack_size,unit,purchase_price,sale_price,mrp,reorder_level,is_prescription_required,nearest_expiry
Augmentin 625mg,Co-Amoxiclav,Augmentin,Antibiotic,GSK,Tablet,625mg,6,Strip,340,420,450,20,true,2027-07-22
Panadol Extra 500mg,Paracetamol+Caffeine,Panadol,Painkiller,GSK,Tablet,500mg,24,Strip,85,110,120,30,false,2028-06-30
Glucophage 500mg,Metformin,Glucophage,Diabetes,Merck,Tablet,500mg,20,Strip,110,145,160,20,true,2027-10-05`;
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medicine_import_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Upload Zone */}
        <div className="lg:col-span-5 immersive-card rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <FileSpreadsheet className="h-5 w-5 text-brand" />
            <h3 className="text-sm font-semibold text-slate-200">CSV / Excel Upload</h3>
          </div>
          <p className="text-xs text-slate-400">
            Apni CSV file drag-drop karein ya click karke select karein. Excel se "Save as CSV" karke bhi upload kar sakte hain.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              dragOver ? 'border-brand bg-brand/5' : 'border-slate-700 hover:border-slate-600'
            }`}
          >
            <Upload className={`h-10 w-10 mx-auto mb-2 ${dragOver ? 'text-brand' : 'text-slate-500'}`} />
            <p className="text-xs text-slate-300 font-semibold">
              {fileName ? fileName : 'File yahan drop karein'}
            </p>
            <p className="text-[10px] text-slate-500 mt-1">
              {fileName ? 'Click to change' : 'CSV files supported'}
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.txt"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </div>

          <button
            onClick={downloadTemplate}
            className="w-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="h-3 w-3" /> Download CSV Template
          </button>

          {error && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5 text-[10px] text-amber-400">
              {error}
            </div>
          )}
        </div>

        {/* Preview */}
        <div className="lg:col-span-7 immersive-card rounded-xl p-5 min-h-[400px]">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold text-slate-200">
              Parsed Preview {parsed.length > 0 && <span className="text-brand">({parsed.length})</span>}
            </h3>
            {parsed.length > 0 && (
              <button onClick={handleImport} className="text-[10px] glow-btn px-3 py-1.5 rounded font-bold flex items-center gap-1 cursor-pointer">
                <Plus className="h-3 w-3" /> Import {parsed.length} Medicines
              </button>
            )}
          </div>

          {imported > 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="h-12 w-12 mx-auto mb-3 text-brand" />
              <p className="text-sm text-brand font-bold">{imported} medicines imported!</p>
            </div>
          ) : parsed.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-xs">
              <FileSpreadsheet className="h-10 w-10 mx-auto mb-3 opacity-50" />
              CSV upload karne ke baad preview yahan dikhega
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[400px]">
              <table className="w-full text-[10px]">
                <thead className="sticky top-0 bg-slate-950">
                  <tr className="text-slate-400 font-mono uppercase text-[9px] border-b border-slate-800">
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2">Category</th>
                    <th className="text-left p-2 hidden md:table-cell">Form</th>
                    <th className="text-right p-2">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {parsed.slice(0, 200).map((m, i) => (
                    <tr key={i} className="border-b border-slate-800/30">
                      <td className="p-2 text-slate-200">{m.name}</td>
                      <td className="p-2 text-slate-400">{m.category}</td>
                      <td className="p-2 text-slate-400 hidden md:table-cell">{m.dosage_form}</td>
                      <td className="p-2 text-right font-mono text-brand">{m.sale_price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {parsed.length > 200 && (
                <p className="text-center text-[10px] text-slate-500 py-2">
                  Showing first 200 of {parsed.length} medicines
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="immersive-card rounded-xl p-5">
        <div className="flex items-start gap-3">
          <Zap className="h-4 w-4 text-brand flex-shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300">
            <p className="font-semibold text-slate-200 mb-1">50,000+ medicines CSV se import karna sabse fast hai</p>
            <p className="text-slate-400">Apne distributor se Excel file mang lein, ya purane software se data export karein. "Save as CSV" karke yahan upload karein — seconds mein sab import ho jayega. Required column: <code className="text-brand">name</code>. Baqi columns optional hain (AI defaults fill kar dega).</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ MODE 3: INVOICE/PDF PARSE ============
function InvoiceParseImport() {
  const [invoiceText, setInvoiceText] = useState('');
  const [parsed, setParsed] = useState<any[]>([]);
  const [processing, setProcessing] = useState(false);
  const [imported, setImported] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleParse = async () => {
    if (!invoiceText.trim()) {
      setError('Pehle invoice text paste karein');
      return;
    }
    setError(null);
    setProcessing(true);
    setParsed([]);

    try {
      const res = await authFetch('/api/pharma/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentType: 'invoice', data: { text: invoiceText } }),
      });
      // BUG 2 PATTERN FIX: Guard against HTML error pages before JSON parse
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await res.text();
        if (res.status === 502 || res.status === 504 || text.includes('502 Bad Gateway') || text.includes('504 Gateway Time-out')) {
          throw new Error('Server timeout — AI service load par hai. Thodi der baad try karein.');
        }
        throw new Error(`Server error (${res.status}). AI service temporarily unavailable.`);
      }
      const json = await res.json();

      if (!json.success) throw new Error(json.error || 'Parse failed');

      const items = Array.isArray(json.result) ? json.result : [];
      // Enrich the parsed items with defaults
      const enriched = items.map((item: any) => ({
        name: item.name || 'Unknown',
        generic_name: item.generic_name || '',
        brand: item.brand || '',
        category: CATEGORIES.includes(item.category as MedicineCategory) ? item.category : 'Other',
        manufacturer: item.manufacturer || 'Generic',
        dosage_form: DOSAGE_FORMS.includes(item.dosage_form as DosageForm) ? item.dosage_form : 'Tablet',
        strength: item.strength || '',
        pack_size: Number(item.pack_size) || 10,
        unit: PACK_UNITS.includes(item.pack_unit as PackUnit) ? item.pack_unit : 'Strip',
        purchase_price: Math.round(Number(item.sale_price) * 0.85) || 50,
        sale_price: Number(item.sale_price) || 60,
        mrp: Number(item.mrp) || Number(item.sale_price) || 65,
        tax_percentage: 0,
        reorder_level: 10,
        is_prescription_required: false,
        is_controlled_substance: false,
        storage_conditions: 'Store below 25°C',
        nearest_expiry: '',
      }));

      setParsed(enriched);
    } catch (err: any) {
      setError(err.message || 'Parse failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleImport = () => {
    if (parsed.length === 0) return;
    const result = bulkImportMedicines(parsed as any);
    setImported(result.count);
    setParsed([]);
    setInvoiceText('');
    alert(`✅ ${result.count} medicines imported!`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-5 immersive-card rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <Clipboard className="h-5 w-5 text-brand" />
          <h3 className="text-sm font-semibold text-slate-200">Invoice / PDF Parser</h3>
        </div>
        <p className="text-xs text-slate-400">
          Supplier ki PDF, email, ya invoice ka text yahan paste karein. AI extract karega: medicine names, prices, quantities, manufacturers — sab kuch!
        </p>

        <textarea
          className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-3 rounded-lg text-xs font-mono focus:outline-none focus:border-brand resize-none"
          rows={14}
          placeholder={`Supplier invoice / PDF text paste karein...\n\nExample:\nINVOICE #INV-2024-001\nDate: 15 Jan 2024\n\nItem 1: Augmentin 625mg - GSK\nPack: 6 tablets per strip\nPrice: Rs 420 per strip\nQty: 50 strips\n\nItem 2: Panadol Extra 500mg - GSK\nPack: 24 tablets per strip\nPrice: Rs 110 per strip\nQty: 100 strips\n...`}
          value={invoiceText}
          onChange={e => setInvoiceText(e.target.value)}
          disabled={processing}
        />

        <button
          onClick={handleParse}
          disabled={processing || !invoiceText.trim()}
          className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {processing ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> AI Parsing...</>
          ) : (
            <><Zap className="h-4 w-4" /> Parse with AI</>
          )}
        </button>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 text-[10px] text-red-400">
            {error}
          </div>
        )}
      </div>

      <div className="lg:col-span-7 immersive-card rounded-xl p-5 min-h-[500px]">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold text-slate-200">
            Parsed Medicines {parsed.length > 0 && <span className="text-brand">({parsed.length})</span>}
          </h3>
          {parsed.length > 0 && (
            <button onClick={handleImport} className="text-[10px] glow-btn px-3 py-1.5 rounded font-bold flex items-center gap-1 cursor-pointer">
              <Plus className="h-3 w-3" /> Import All
            </button>
          )}
        </div>

        {imported > 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="h-12 w-12 mx-auto mb-3 text-brand" />
            <p className="text-sm text-brand font-bold">{imported} medicines imported!</p>
          </div>
        ) : parsed.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-xs">
            <Clipboard className="h-10 w-10 mx-auto mb-3 opacity-50" />
            {processing ? 'AI is parsing your invoice...' : 'Parsed medicines will appear here'}
            {processing && <Loader2 className="h-4 w-4 animate-spin text-brand mx-auto mt-2" />}
          </div>
        ) : (
          <div className="space-y-2 max-h-[450px] overflow-y-auto">
            {parsed.map((med, i) => (
              <div key={i} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3 text-xs">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-semibold text-slate-200">{med.name}</p>
                  <span className="text-brand font-mono">{med.sale_price}</span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-[9px] text-slate-400">
                  <span>{med.category}</span>
                  <span>{med.dosage_form}</span>
                  <span>{med.manufacturer}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============ SHARED COMPONENTS ============
function ModeCard({ active, onClick, icon: Icon, title, subtitle, badge }: {
  active: boolean;
  onClick: () => void;
  icon: any;
  title: string;
  subtitle: string;
  badge?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`p-4 rounded-xl border transition-all cursor-pointer text-left relative ${
        active
          ? 'bg-brand/10 border-brand/40 shadow-[0_0_15px_rgba(2,195,154,0.1)]'
          : 'bg-slate-950/40 border-slate-800/50 hover:border-slate-700'
      }`}
    >
      {badge && (
        <span className="absolute top-2 right-2 text-[8px] bg-brand text-[#050a15] px-1.5 py-0.5 rounded font-bold">
          {badge}
        </span>
      )}
      <Icon className={`h-6 w-6 mb-2 ${active ? 'text-brand' : 'text-slate-400'}`} />
      <p className={`text-sm font-bold ${active ? 'text-brand' : 'text-slate-200'}`}>{title}</p>
      <p className="text-[10px] text-slate-500 mt-0.5">{subtitle}</p>
    </button>
  );
}

// ============ SAMPLE DATA ============
const SAMPLE_NAMES_10 = `Augmentin 625mg
Panadol Extra 500mg
Glucophage 500mg
Amoxicillin 250mg
Risek 20mg
Brufen 400mg
Calpol 500mg
Concor 5mg
Lipiget 20mg
Telfast 120mg`;

const SAMPLE_NAMES_50 = `Augmentin 625mg
Augmentin 1g
Panadol Extra 500mg
Panadol Syrup
Glucophage 500mg
Glucophage 850mg
Amoxicillin 250mg
Amoxicillin 500mg
Risek 20mg
Risek 40mg
Brufen 400mg
Brufen 600mg
Calpol 500mg
Calpol Syrup
Concor 5mg
Concor 10mg
Lipiget 20mg
Lipiget 40mg
Telfast 120mg
Telfast 180mg
Ciproxin 500mg
Ciproxin 250mg
Flagyl 400mg
Flagyl Syrup
Bactoclav 625mg
Bactoclav 375mg
Ospamox 500mg
Ospamox 250mg
Ventolin Inhaler
Ventolin Syrup
Symbicort Inhaler
Seretide Inhaler
Clexane Injection
Lovenox Injection
Insulin Lantus
Insulin Humalog
Insulin Novomix
Glimepiride 2mg
Glimepiride 4mg
Sitagliptin 50mg
Sitagliptin 100mg
Empagliflozin 10mg
Empagliflozin 25mg
Dapagliflozin 5mg
Dapagliflozin 10mg
Atorvastatin 20mg
Atorvastatin 40mg
Rosuvastatin 10mg
Rosuvastatin 20mg
Clopidogrel 75mg`;

const SAMPLE_NAMES_100 = SAMPLE_NAMES_50 + `
Aspirin 75mg
Aspirin 150mg
Clopilet 75mg
Clopitab 75mg
Angised 0.5mg
Sorbitrate 5mg
Sorbitrate 10mg
Monotrate 20mg
Monotrate 40mg
Inderal 10mg
Inderal 40mg
Tenormin 50mg
Tenormin 100mg
Lopressor 50mg
Lopressor 100mg
Cardizem 30mg
Cardizem 60mg
Norvasc 5mg
Norvasc 10mg
Adalat 10mg
Adalat 20mg
Lasix 20mg
Lasix 40mg
Aldactone 25mg
Aldactone 50mg
Dytor 5mg
Dytor 10mg
Telpres 40mg
Telpres 80mg
Telmisartan 40mg
Telmisartan 80mg
Losartan 50mg
Losartan 100mg
Enalapril 5mg
Enalapril 10mg
Lisinopril 5mg
Lisinopril 10mg
Ramipril 2.5mg
Ramipril 5mg
Coversyl 4mg
Coversyl 8mg
Pantoprazole 20mg
Pantoprazole 40mg
Omeprazole 20mg
Omeprazole 40mg
Esomeprazole 20mg
Esomeprazole 40mg
Rabeprazole 20mg
Dexilant 30mg
Motilium 10mg
Metoclopramide 10mg`;
