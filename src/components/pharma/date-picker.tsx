'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Calendar as CalendarIcon, X, AlertTriangle, CheckCircle } from 'lucide-react';
import {
  MONTH_NAMES_SHORT, MONTH_NAMES_FULL,
  parseDateInput, formatDisplay, isDateAmbiguous,
  buildISODate, parseISOToDateParts, getDaysInMonth,
  todayISO,
} from '@/lib/pharma/date-utils';

// ============================================================
// DatePicker — reusable date input component
// Features:
//   1. Visual calendar picker (default mode)
//   2. Dropdown mode (separate Day/Month(name)/Year selects) for manual entry
//   3. Real-time ambiguity detection
//   4. Emits ISO format (YYYY-MM-DD) to parent
//   5. Shows DD-MMM-YYYY display format
// ============================================================

interface DatePickerProps {
  value: string | null | undefined;  // ISO format (YYYY-MM-DD)
  onChange: (isoDate: string) => void;
  label?: string;
  required?: boolean;
  placeholder?: string;
  minYear?: number;
  maxYear?: number;
}

export function DatePicker({
  value,
  onChange,
  label,
  required,
  placeholder = 'Select date',
  minYear = 2020,
  maxYear = 2035,
}: DatePickerProps) {
  const [mode, setMode] = useState<'calendar' | 'dropdown'>('calendar');
  const [showCalendar, setShowCalendar] = useState(false);
  const [textValue, setTextValue] = useState('');
  const [ambiguityWarning, setAmbiguityWarning] = useState<string | null>(null);
  const [showAmbiguousDialog, setShowAmbiguousDialog] = useState(false);
  const [pendingDate, setPendingDate] = useState<{ day: number; month: number; year: number } | null>(null);

  const { day, month, year } = parseISOToDateParts(value);
  const displayValue = value ? formatDisplay(value) : '';

  // Handle text input with real-time ambiguity detection
  const handleTextInput = (input: string) => {
    setTextValue(input);
    if (!input.trim()) {
      setAmbiguityWarning(null);
      return;
    }

    const result = parseDateInput(input);
    if (result.ambiguous && result.day && result.month && result.year) {
      // Both day and month ≤ 12 — show warning
      setAmbiguityWarning(result.reason || 'Ambiguous date');
      setPendingDate({ day: result.day, month: result.month, year: result.year });
      setShowAmbiguousDialog(true);
    } else if (result.iso) {
      setAmbiguityWarning(null);
      onChange(result.iso);
    } else {
      setAmbiguityWarning(result.reason || 'Invalid date');
    }
  };

  // Handle dropdown selection (Day/Month/Year)
  const handleDropdownChange = (newDay: number, newMonth: number, newYear: number) => {
    if (newDay > 0 && newMonth > 0 && newYear > 0) {
      const daysInMonth = getDaysInMonth(newYear, newMonth).length;
      const validDay = Math.min(newDay, daysInMonth);
      const iso = buildISODate(validDay, newMonth, newYear);
      onChange(iso);
      setAmbiguityWarning(null); // Dropdown is never ambiguous
    }
  };

  // Handle ambiguous date confirmation
  const confirmAmbiguousDate = (asDayFirst: boolean) => {
    if (!pendingDate) return;
    let day: number, month: number;
    if (asDayFirst) {
      day = pendingDate.day;
      month = pendingDate.month;
    } else {
      day = pendingDate.month;  // Swap — first was month
      month = pendingDate.day;
    }
    const iso = buildISODate(day, month, pendingDate.year);
    onChange(iso);
    setTextValue('');
    setShowAmbiguousDialog(false);
    setAmbiguityWarning(null);
    setPendingDate(null);
  };

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-[10px] text-slate-400 mb-1 font-mono uppercase">
          {label} {required && <span className="text-red-400">*</span>}
        </label>
      )}

      {/* Mode toggle */}
      <div className="flex gap-1 mb-1">
        <button
          type="button"
          onClick={() => setMode('calendar')}
          className={`px-2 py-0.5 rounded text-[9px] font-bold cursor-pointer ${mode === 'calendar' ? 'bg-brand text-[#050a15]' : 'bg-slate-800 text-slate-400'}`}
        >
          📅 Calendar
        </button>
        <button
          type="button"
          onClick={() => setMode('dropdown')}
          className={`px-2 py-0.5 rounded text-[9px] font-bold cursor-pointer ${mode === 'dropdown' ? 'bg-brand text-[#050a15]' : 'bg-slate-800 text-slate-400'}`}
        >
          🔢 Dropdown
        </button>
      </div>

      {/* Calendar mode — text input + visual calendar popup */}
      {mode === 'calendar' && (
        <>
          <div className="relative">
            <input
              type="text"
              value={textValue || displayValue}
              onChange={e => handleTextInput(e.target.value)}
              onFocus={() => setShowCalendar(true)}
              placeholder={placeholder + ' (DD/MM/YYYY or YYYY-MM-DD)'}
              className="w-full bg-slate-950 border border-slate-700 text-slate-100 px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
            />
            <button
              type="button"
              onClick={() => setShowCalendar(!showCalendar)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand cursor-pointer"
            >
              <CalendarIcon className="h-4 w-4" />
            </button>
          </div>

          {/* Visual calendar popup */}
          {showCalendar && typeof document !== 'undefined' && createPortal(
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setShowCalendar(false)}>
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 shadow-2xl max-w-xs" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-sm font-bold text-slate-200">Select Date</h4>
                  <button onClick={() => setShowCalendar(false)} className="text-slate-400 hover:text-red-400 cursor-pointer">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <input
                  type="date"
                  value={value || todayISO()}
                  onChange={e => {
                    onChange(e.target.value);
                    setShowCalendar(false);
                  }}
                  min={`${minYear}-01-01`}
                  max={`${maxYear}-12-31`}
                  className="w-full bg-slate-950 border border-slate-700 text-slate-100 px-3 py-2 rounded-lg text-sm focus:outline-none focus:border-brand"
                />
                <p className="text-[9px] text-slate-500 mt-2">Uses native calendar. Date stored as ISO (YYYY-MM-DD).</p>
              </div>
            </div>,
            document.body
          )}
        </>
      )}

      {/* Dropdown mode — Day/Month(name)/Year separate selects */}
      {mode === 'dropdown' && (
        <div className="grid grid-cols-3 gap-1">
          {/* Day */}
          <select
            value={day || 0}
            onChange={e => handleDropdownChange(Number(e.target.value), month || 1, year || new Date().getFullYear())}
            className="bg-slate-950 border border-slate-700 text-slate-100 px-2 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
          >
            <option value={0}>Day</option>
            {(month && year ? getDaysInMonth(year, month) : Array.from({length: 31}, (_, i) => i + 1)).map(d => (
              <option key={d} value={d}>{String(d).padStart(2, '0')}</option>
            ))}
          </select>

          {/* Month (name) */}
          <select
            value={month || 0}
            onChange={e => handleDropdownChange(day || 1, Number(e.target.value), year || new Date().getFullYear())}
            className="bg-slate-950 border border-slate-700 text-slate-100 px-2 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
          >
            <option value={0}>Month</option>
            {MONTH_NAMES_FULL.map((name, idx) => (
              <option key={idx} value={idx + 1}>{name}</option>
            ))}
          </select>

          {/* Year */}
          <select
            value={year || 0}
            onChange={e => handleDropdownChange(day || 1, month || 1, Number(e.target.value))}
            className="bg-slate-950 border border-slate-700 text-slate-100 px-2 py-2 rounded-lg text-xs focus:outline-none focus:border-brand"
          >
            <option value={0}>Year</option>
            {Array.from({ length: maxYear - minYear + 1 }, (_, i) => minYear + i).map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      )}

      {/* Display value preview */}
      {value && (
        <p className="text-[10px] text-brand font-bold">
          ✓ {formatDisplay(value)}
        </p>
      )}

      {/* Ambiguity warning */}
      {ambiguityWarning && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] p-2 rounded flex items-center gap-1">
          <AlertTriangle className="h-3 w-3 flex-shrink-0" />
          {ambiguityWarning}
        </div>
      )}

      {/* Ambiguous Date Confirmation Dialog */}
      {showAmbiguousDialog && pendingDate && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70">
          <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-6 max-w-md shadow-2xl">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
              <h3 className="text-sm font-bold text-amber-400">Confirm Date Selection</h3>
            </div>
            <p className="text-xs text-slate-300 mb-4">
              The date you entered is ambiguous — both day and month are ≤ 12. Please confirm which is the day and which is the month:
            </p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              <button
                onClick={() => confirmAmbiguousDate(true)}
                className="bg-brand/10 hover:bg-brand/20 border border-brand/30 text-brand p-3 rounded-lg text-center cursor-pointer transition-colors"
              >
                <p className="text-sm font-bold">{String(pendingDate.day).padStart(2, '0')} {MONTH_NAMES_SHORT[pendingDate.month - 1]} {pendingDate.year}</p>
                <p className="text-[9px] text-slate-400 mt-1">Day {pendingDate.day}, Month {MONTH_NAMES_FULL[pendingDate.month - 1]}</p>
              </button>
              <button
                onClick={() => confirmAmbiguousDate(false)}
                className="bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-400 p-3 rounded-lg text-center cursor-pointer transition-colors"
              >
                <p className="text-sm font-bold">{String(pendingDate.month).padStart(2, '0')} {MONTH_NAMES_SHORT[pendingDate.day - 1]} {pendingDate.year}</p>
                <p className="text-[9px] text-slate-400 mt-1">Day {pendingDate.month}, Month {MONTH_NAMES_FULL[pendingDate.day - 1]}</p>
              </button>
            </div>
            <button
              onClick={() => {
                setShowAmbiguousDialog(false);
                setTextValue('');
                setAmbiguityWarning(null);
                setPendingDate(null);
              }}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

// ============================================================
// AmbiguousDateBatchDialog — for bulk processor
// Shows when CSV/Excel upload contains ambiguous dates.
// Lets user confirm ALL ambiguous dates at once.
// ============================================================

export interface AmbiguousDateEntry {
  rowIndex: number;
  medicineName: string;
  rawDate: string;
  day: number;
  month: number;
  year: number;
}

interface AmbiguousDateBatchDialogProps {
  entries: AmbiguousDateEntry[];
  onResolve: (resolutions: { rowIndex: number; isoDate: string }[]) => void;
  onCancel: () => void;
}

export function AmbiguousDateBatchDialog({ entries, onResolve, onCancel }: AmbiguousDateBatchDialogProps) {
  const [resolutions, setResolutions] = useState<Record<number, 'dayFirst' | 'monthFirst'>>({});

  const handleResolve = () => {
    const resolved: { rowIndex: number; isoDate: string }[] = [];
    for (const entry of entries) {
      const choice = resolutions[entry.rowIndex] || 'dayFirst';
      let day: number, month: number;
      if (choice === 'dayFirst') {
        day = entry.day;
        month = entry.month;
      } else {
        day = entry.month;
        month = entry.day;
      }
      resolved.push({
        rowIndex: entry.rowIndex,
        isoDate: buildISODate(day, month, entry.year),
      });
    }
    onResolve(resolved);
  };

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
      <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="h-5 w-5 text-amber-400" />
          <h3 className="text-sm font-bold text-amber-400">
            Confirm Ambiguous Dates ({entries.length} items)
          </h3>
        </div>
        <p className="text-xs text-slate-300 mb-4">
          The following dates have both day and month ≤ 12, making them ambiguous. Please confirm the correct interpretation for each:
        </p>

        <div className="space-y-2 mb-4 max-h-96 overflow-y-auto">
          {entries.map(entry => (
            <div key={entry.rowIndex} className="bg-slate-950/50 border border-slate-800 rounded-lg p-3">
              <p className="text-xs font-bold text-slate-200 mb-1">{entry.medicineName}</p>
              <p className="text-[10px] text-slate-500 mb-2">Raw: "{entry.rawDate}"</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setResolutions({ ...resolutions, [entry.rowIndex]: 'dayFirst' })}
                  className={`p-2 rounded-lg text-center text-xs cursor-pointer transition-colors border ${
                    resolutions[entry.rowIndex] === 'dayFirst'
                      ? 'bg-brand/20 border-brand text-brand'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {String(entry.day).padStart(2, '0')}-{MONTH_NAMES_SHORT[entry.month - 1]}-{entry.year}
                  <span className="block text-[8px] text-slate-500 mt-0.5">Day {entry.day}, {MONTH_NAMES_FULL[entry.month - 1]}</span>
                </button>
                <button
                  onClick={() => setResolutions({ ...resolutions, [entry.rowIndex]: 'monthFirst' })}
                  className={`p-2 rounded-lg text-center text-xs cursor-pointer transition-colors border ${
                    resolutions[entry.rowIndex] === 'monthFirst'
                      ? 'bg-sky-500/20 border-sky-500 text-sky-400'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {String(entry.month).padStart(2, '0')}-{MONTH_NAMES_SHORT[entry.day - 1]}-{entry.year}
                  <span className="block text-[8px] text-slate-500 mt-0.5">Day {entry.month}, {MONTH_NAMES_FULL[entry.day - 1]}</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleResolve}
            className="flex-1 bg-brand hover:bg-brand/80 text-[#050a15] py-2.5 rounded-lg text-sm font-bold cursor-pointer flex items-center justify-center gap-2"
          >
            <CheckCircle className="h-4 w-4" />
            Confirm All ({entries.length})
          </button>
          <button
            onClick={onCancel}
            className="px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-lg text-sm font-bold cursor-pointer"
          >
            Cancel Upload
          </button>
        </div>
      </div>
    </div>,
    typeof document !== 'undefined' ? document.body : <div />
  );
}
