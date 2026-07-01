'use client';

import React, { useState } from 'react';
import {
  Upload, FileText, CheckCircle, AlertTriangle, Trash2,
  Download, Plus, RefreshCw, Sparkles
} from 'lucide-react';
import { bulkImportMedicines } from '@/lib/pharma/store';
import type { Medicine, MedicineCategory, DosageForm, PackUnit } from '@/lib/pharma/types';

const CATEGORIES: MedicineCategory[] = ['Antibiotic', 'Painkiller', 'Cardiac', 'Diabetes', 'Dermatology', 'Gastro', 'Respiratory', 'Neurology', 'Ophthalmic', 'Vitamins', 'Antifungal', 'Antiviral', 'Hormonal', 'Other'];
const DOSAGE_FORMS: DosageForm[] = ['Tablet', 'Syrup', 'Injection', 'Capsule', 'Cream', 'Drop', 'Ointment', 'Powder', 'Inhaler', 'Suppository'];
const PACK_UNITS: PackUnit[] = ['Strip', 'Bottle', 'Vial', 'Tube', 'Box', 'Sachet', 'Ampoule'];

interface ParsedRecord {
  name: string;
  generic_name: string;
  category: MedicineCategory;
  manufacturer: string;
  dosage_form: DosageForm;
  strength: string;
  pack_size: number;
  unit: PackUnit;
  purchase_price: number;
  sale_price: number;
  mrp: number;
  nearest_expiry: string;
}

const CSV_TEMPLATE = `name,generic_name,category,manufacturer,dosage_form,strength,pack_size,unit,purchase_price,sale_price,mrp,nearest_expiry
Amoxicillin 250mg,Amoxicillin,Antibiotic,GSK,Capsule,250mg,10,Strip,120,155,170,2027-12-31
Paracetamol 500mg,Paracetamol,Painkiller,Generic,Tablet,500mg,20,Strip,45,60,65,2028-06-30
Omeprazole 20mg,Omeprazole,Gastro,Getz Pharma,Capsule,20mg,14,Strip,165,210,230,2027-09-25`;

export function BulkImportView() {
  const [csvText, setCsvText] = useState('');
  const [parsedRecords, setParsedRecords] = useState<ParsedRecord[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [imported, setImported] = useState(false);

  const parseCSV = () => {
    setErrors([]);
    setParsedRecords([]);
    setImported(false);

    if (!csvText.trim()) {
      setErrors(['Please paste CSV data first']);
      return;
    }

    const lines = csvText.trim().split('\n');
    if (lines.length < 2) {
      setErrors(['CSV must have a header row and at least one data row']);
      return;
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const records: ParsedRecord[] = [];
    const errs: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = parseCSVLine(line);
      if (values.length < 1) continue;

      const row: Record<string, string> = {};
      headers.forEach((h, idx) => { row[h] = values[idx] || ''; });

      if (!row.name) {
        errs.push(`Row ${i + 1}: Missing medicine name`);
        continue;
      }

      const category = (CATEGORIES.includes(row.category as MedicineCategory) ? row.category : 'Other') as MedicineCategory;
      const dosageForm = (DOSAGE_FORMS.includes(row.dosage_form as DosageForm) ? row.dosage_form : 'Tablet') as DosageForm;
      const packUnit = (PACK_UNITS.includes(row.unit as PackUnit) ? row.unit : 'Strip') as PackUnit;

      records.push({
        name: row.name,
        generic_name: row.generic_name || '',
        category,
        manufacturer: row.manufacturer || '',
        dosage_form: dosageForm,
        strength: row.strength || '',
        pack_size: parseInt(row.pack_size) || 10,
        unit: packUnit,
        purchase_price: parseFloat(row.purchase_price) || 0,
        sale_price: parseFloat(row.sale_price) || 0,
        mrp: parseFloat(row.mrp) || parseFloat(row.sale_price) || 0,
        nearest_expiry: row.nearest_expiry || '',
      });
    }

    if (errs.length > 0) setErrors(errs);
    setParsedRecords(records);
  };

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

  const handleImport = () => {
    if (parsedRecords.length === 0) return;
    const result = bulkImportMedicines(parsedRecords as any);
    if (result.success) {
      setImported(true);
      setParsedRecords([]);
      setCsvText('');
      alert(`Successfully imported ${result.count} medicines!`);
    }
  };

  const handleLoadTemplate = () => {
    setCsvText(CSV_TEMPLATE);
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medicine_import_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 animate-fade-in">

      {/* Header */}
      <div className="bg-gradient-to-r from-brand/10 via-slate-950/70 to-slate-950/40 border border-brand/25 rounded-xl p-5 flex items-center gap-4">
        <div className="bg-brand/10 p-3 rounded-xl text-brand border border-brand/20">
          <Upload className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-200">Bulk CSV Import</h2>
          <p className="text-xs text-slate-400">Import multiple medicines at once from CSV data</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Input Panel */}
        <div className="lg:col-span-6 immersive-card rounded-xl p-5 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-slate-200">CSV Input</h3>
            <div className="flex gap-2">
              <button onClick={handleLoadTemplate} className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-1 rounded font-semibold cursor-pointer">Load Sample</button>
              <button onClick={handleDownloadTemplate} className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-1 rounded font-semibold flex items-center gap-1 cursor-pointer"><Download className="h-3 w-3" /> Template</button>
            </div>
          </div>

          <p className="text-[10px] text-slate-400">Expected columns: name, generic_name, category, manufacturer, dosage_form, strength, pack_size, unit, purchase_price, sale_price, mrp, nearest_expiry</p>

          <textarea
            className="w-full bg-slate-950 border border-slate-800 text-slate-100 p-3 rounded-lg text-xs font-mono focus:outline-none focus:border-brand resize-none"
            rows={12}
            placeholder="Paste CSV data here..."
            value={csvText}
            onChange={e => setCsvText(e.target.value)}
          />

          <button
            onClick={parseCSV}
            disabled={!csvText.trim()}
            className="w-full glow-btn py-2.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" /> Parse & Preview
          </button>

          {errors.length > 0 && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 space-y-1">
              {errors.map((err, i) => (
                <p key={i} className="text-[10px] text-red-400 flex items-start gap-1.5"><AlertTriangle className="h-3 w-3 mt-0.5 flex-shrink-0" /> {err}</p>
              ))}
            </div>
          )}
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-6 immersive-card rounded-xl p-5">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold text-slate-200">Preview ({parsedRecords.length})</h3>
            {parsedRecords.length > 0 && (
              <button onClick={handleImport} className="text-[10px] glow-btn px-3 py-1 rounded font-bold flex items-center gap-1 cursor-pointer">
                <Plus className="h-3 w-3" /> Import All
              </button>
            )}
          </div>

          {imported ? (
            <div className="text-center py-12">
              <CheckCircle className="h-10 w-10 mx-auto mb-3 text-brand" />
              <p className="text-xs text-brand font-semibold">Import successful!</p>
              <button onClick={() => setImported(false)} className="mt-3 text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer">Import more</button>
            </div>
          ) : parsedRecords.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
              Parsed medicines will appear here
            </div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {parsedRecords.map((rec, i) => (
                <div key={i} className="bg-slate-950/40 border border-slate-800/50 rounded-lg p-3">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-xs font-semibold text-slate-200">{rec.name}</p>
                    <span className="text-[9px] bg-brand/10 text-brand px-1.5 py-0.5 rounded">{rec.category}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 text-[9px] text-slate-400">
                    <span>{rec.dosage_form}</span>
                    <span>{rec.strength}</span>
                    <span>{rec.manufacturer || '-'}</span>
                    <span>Buy: {rec.purchase_price}</span>
                    <span>Sell: {rec.sale_price}</span>
                    <span>MRP: {rec.mrp}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="immersive-card rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-2">How to use Bulk Import</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-400">
          <div className="space-y-1">
            <p className="text-brand font-bold">1. Prepare CSV</p>
            <p>Create a CSV file with medicine data. Download the template for the correct format.</p>
          </div>
          <div className="space-y-1">
            <p className="text-brand font-bold">2. Paste & Parse</p>
            <p>Copy your CSV content and paste it into the input box. Click "Parse & Preview" to validate.</p>
          </div>
          <div className="space-y-1">
            <p className="text-brand font-bold">3. Import</p>
            <p>Review the preview, fix any errors, then click "Import All" to add medicines to your catalog.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
