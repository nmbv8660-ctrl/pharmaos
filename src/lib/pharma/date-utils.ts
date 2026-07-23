/**
 * PharmaOS Date Handling System
 * ===============================
 * Standardizes date input, storage, and display across the entire app.
 *
 * STORAGE STANDARD: ISO 8601 (YYYY-MM-DD) — e.g., "2029-08-06"
 * DISPLAY FORMAT: DD-MMM-YYYY — e.g., "06-Aug-2029"
 *
 * AMBIGUITY DETECTION:
 *   When both day and month are ≤ 12 (e.g., 06/08/2029), the date is
 *   ambiguous — could be DD/MM or MM/DD. The system triggers a
 *   confirmation dialog before saving.
 */

'use client';

// Month names for display (short form)
export const MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

// Month names for display (full form)
export const MONTH_NAMES_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export interface ParsedDateResult {
  iso: string | null;          // ISO format (YYYY-MM-DD) for storage, or null if invalid
  display: string | null;      // DD-MMM-YYYY format for display, or null if invalid
  ambiguous: boolean;          // true if day/month both ≤ 12 (e.g., 06/08)
  reason?: string;             // explanation if ambiguous or invalid
  day?: number;
  month?: number;              // 1-12
  year?: number;
}

/**
 * Parse ANY date string input into ISO format.
 * Handles: YYYY-MM-DD, DD/MM/YYYY, MM/DD/YYYY, DD-MM-YYYY, MM-YYYY, etc.
 *
 * Returns ambiguous=true if both day and month are ≤ 12.
 */
export function parseDateInput(dateStr: string): ParsedDateResult {
  if (!dateStr || !dateStr.trim()) {
    return { iso: null, display: null, ambiguous: false, reason: 'Empty date' };
  }

  const cleaned = dateStr.trim().replace(/['"]/g, '');

  // === ISO format (YYYY-MM-DD) ===
  const isoMatch = cleaned.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1]);
    const month = parseInt(isoMatch[2]);
    const day = parseInt(isoMatch[3]);
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    // ISO format is unambiguous — year is always first
    return {
      iso,
      display: formatDisplay(iso),
      ambiguous: false,
      day, month, year,
    };
  }

  // === DD/MM/YYYY or MM/DD/YYYY (slash separator) ===
  const slashMatch = cleaned.match(/^(\d{1,2})[/](\d{1,2})[/](\d{2,4})$/);
  if (slashMatch) {
    const first = parseInt(slashMatch[1]);
    const second = parseInt(slashMatch[2]);
    let year = parseInt(slashMatch[3]);
    if (year < 100) year += 2000;

    // If first > 12, it MUST be DD/MM
    if (first > 12 && second <= 12) {
      const iso = `${year}-${String(second).padStart(2, '0')}-${String(first).padStart(2, '0')}`;
      return { iso, display: formatDisplay(iso), ambiguous: false, day: first, month: second, year };
    }
    // If second > 12, it MUST be MM/DD
    if (second > 12 && first <= 12) {
      const iso = `${year}-${String(first).padStart(2, '0')}-${String(second).padStart(2, '0')}`;
      return { iso, display: formatDisplay(iso), ambiguous: false, day: second, month: first, year };
    }
    // Both ≤ 12 — AMBIGUOUS!
    return {
      iso: null,
      display: null,
      ambiguous: true,
      reason: `Date "${dateStr}" is ambiguous — could be ${first}/${second} (day ${first}, month ${MONTH_NAMES_SHORT[second - 1]}) or ${second}/${first} (month ${MONTH_NAMES_SHORT[first - 1]}, day ${second})`,
      day: first,
      month: second,
      year,
    };
  }

  // === DD-MM-YYYY or MM-DD-YYYY (dash separator, NOT ISO) ===
  const dashMatch = cleaned.match(/^(\d{1,2})-(\d{1,2})-(\d{2,4})$/);
  if (dashMatch) {
    const first = parseInt(dashMatch[1]);
    const second = parseInt(dashMatch[2]);
    let year = parseInt(dashMatch[3]);
    if (year < 100) year += 2000;

    if (first > 12 && second <= 12) {
      const iso = `${year}-${String(second).padStart(2, '0')}-${String(first).padStart(2, '0')}`;
      return { iso, display: formatDisplay(iso), ambiguous: false, day: first, month: second, year };
    }
    if (second > 12 && first <= 12) {
      const iso = `${year}-${String(first).padStart(2, '0')}-${String(second).padStart(2, '0')}`;
      return { iso, display: formatDisplay(iso), ambiguous: false, day: second, month: first, year };
    }
    // Both ≤ 12 — AMBIGUOUS!
    return {
      iso: null,
      display: null,
      ambiguous: true,
      reason: `Date "${dateStr}" is ambiguous — could be ${first}-${second} or ${second}-${first}`,
      day: first,
      month: second,
      year,
    };
  }

  // === MM/YYYY format (month/year, no day) ===
  const monthYearMatch = cleaned.match(/^(\d{1,2})[/](\d{4})$/);
  if (monthYearMatch) {
    const month = parseInt(monthYearMatch[1]);
    const year = parseInt(monthYearMatch[2]);
    if (month >= 1 && month <= 12) {
      // Use last day of month
      const lastDay = new Date(year, month, 0).getDate();
      const iso = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
      return { iso, display: formatDisplay(iso), ambiguous: false, day: lastDay, month, year };
    }
  }

  // === MMM YYYY / MMMM YYYY (e.g., "Apr 2027", "April 2027") ===
  // Default to LAST day of that month (expiry safety)
  const MONTH_MAP: Record<string, number> = {
    jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3,
    apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
    aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10,
    nov: 11, november: 11, dec: 12, december: 12,
  };
  const monthNameYearMatch = cleaned.match(/^([a-zA-Z]{3,9})\s+(\d{4})$/);
  if (monthNameYearMatch) {
    const monthName = monthNameYearMatch[1].toLowerCase();
    const year = parseInt(monthNameYearMatch[2]);
    const month = MONTH_MAP[monthName];
    if (month) {
      const lastDay = new Date(year, month, 0).getDate();
      const iso = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
      return { iso, display: formatDisplay(iso), ambiguous: false, day: lastDay, month, year };
    }
  }

  // === YYYY-MM (e.g., "2027-04") ===
  const yearMonthIsoMatch = cleaned.match(/^(\d{4})-(\d{1,2})$/);
  if (yearMonthIsoMatch) {
    const year = parseInt(yearMonthIsoMatch[1]);
    const month = parseInt(yearMonthIsoMatch[2]);
    if (month >= 1 && month <= 12) {
      const lastDay = new Date(year, month, 0).getDate();
      const iso = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
      return { iso, display: formatDisplay(iso), ambiguous: false, day: lastDay, month, year };
    }
  }

  // === M-YYYY (e.g., "4-2027") ===
  const monthYearDashMatch = cleaned.match(/^(\d{1,2})-(\d{4})$/);
  if (monthYearDashMatch) {
    const month = parseInt(monthYearDashMatch[1]);
    const year = parseInt(monthYearDashMatch[2]);
    if (month >= 1 && month <= 12) {
      const lastDay = new Date(year, month, 0).getDate();
      const iso = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
      return { iso, display: formatDisplay(iso), ambiguous: false, day: lastDay, month, year };
    }
  }

  // === DD-MMM-YYYY or DD MMM YYYY (e.g., "15 Apr 2027") ===
  const dayMonthNameYearMatch = cleaned.match(/^(\d{1,2})[-\s]([a-zA-Z]{3,9})[-\s](\d{4})$/);
  if (dayMonthNameYearMatch) {
    const day = parseInt(dayMonthNameYearMatch[1]);
    const monthName = dayMonthNameYearMatch[2].toLowerCase();
    const year = parseInt(dayMonthNameYearMatch[3]);
    const month = MONTH_MAP[monthName];
    if (month) {
      const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return { iso, display: formatDisplay(iso), ambiguous: false, day, month, year };
    }
  }

  // === MMM-DD-YYYY (e.g., "Apr 15 2027") ===
  const monthNameDayYearMatch = cleaned.match(/^([a-zA-Z]{3,9})[-\s](\d{1,2})[-\s](\d{4})$/);
  if (monthNameDayYearMatch) {
    const monthName = monthNameDayYearMatch[1].toLowerCase();
    const day = parseInt(monthNameDayYearMatch[2]);
    const year = parseInt(monthNameDayYearMatch[3]);
    const month = MONTH_MAP[monthName];
    if (month) {
      const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return { iso, display: formatDisplay(iso), ambiguous: false, day, month, year };
    }
  }

  // === Unrecognized format ===
  return {
    iso: null,
    display: null,
    ambiguous: true,
    reason: `Unrecognized date format: "${dateStr}". Use DD/MM/YYYY or YYYY-MM-DD.`,
  };
}

/**
 * Convert ISO date (YYYY-MM-DD) to display format (DD-MMM-YYYY).
 * Example: "2029-08-06" → "06-Aug-2029"
 *
 * If input is null/empty/invalid, returns '-'.
 */
export function formatDisplay(isoDate: string | null | undefined): string {
  if (!isoDate || typeof isoDate !== 'string') return '-';
  const match = isoDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!match) return isoDate; // Already some format, return as-is
  const year = match[1];
  const month = parseInt(match[2]);
  const day = parseInt(match[3]);
  if (month < 1 || month > 12) return isoDate;
  const monthName = MONTH_NAMES_SHORT[month - 1];
  return `${String(day).padStart(2, '0')}-${monthName}-${year}`;
}

/**
 * Convert ISO date to a longer display format with full month name.
 * Example: "2029-08-06" → "06 August 2029"
 */
export function formatDisplayLong(isoDate: string | null | undefined): string {
  if (!isoDate || typeof isoDate !== 'string') return '-';
  const match = isoDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!match) return isoDate;
  const year = match[1];
  const month = parseInt(match[2]);
  const day = parseInt(match[3]);
  if (month < 1 || month > 12) return isoDate;
  const monthName = MONTH_NAMES_FULL[month - 1];
  return `${String(day).padStart(2, '0')} ${monthName} ${year}`;
}

/**
 * Check if a date string is ambiguous (both day and month ≤ 12).
 * Used for real-time validation warnings.
 */
export function isDateAmbiguous(dateStr: string): boolean {
  const result = parseDateInput(dateStr);
  return result.ambiguous;
}

/**
 * Get today's date in ISO format (YYYY-MM-DD).
 */
export function todayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Calculate days until expiry from an ISO date.
 * Returns negative number if already expired.
 */
export function daysUntilExpiry(isoDate: string | null | undefined): number {
  if (!isoDate) return Infinity;
  const match = isoDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!match) return Infinity;
  const expiry = new Date(parseInt(match[1]), parseInt(match[2]) - 1, parseInt(match[3]));
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diff = expiry.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Build ISO date from separate day, month, year values.
 * Used by the DatePicker dropdown mode.
 */
export function buildISODate(day: number, month: number, year: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Get day, month, year from ISO date string.
 * Returns { day: 0, month: 0, year: 0 } if invalid.
 */
export function parseISOToDateParts(isoDate: string | null | undefined): { day: number; month: number; year: number } {
  if (!isoDate) return { day: 0, month: 0, year: 0 };
  const match = isoDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (!match) return { day: 0, month: 0, year: 0 };
  return {
    year: parseInt(match[1]),
    month: parseInt(match[2]),
    day: parseInt(match[3]),
  };
}

/**
 * Generate days in a month for a given year/month.
 * Returns array of day numbers (1-31).
 */
export function getDaysInMonth(year: number, month: number): number[] {
  const lastDay = new Date(year, month, 0).getDate();
  return Array.from({ length: lastDay }, (_, i) => i + 1);
}
