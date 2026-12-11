/**
 * Formats a date string (YYYY-MM-DD, ISO, or other) to DD/MM/YYYY format.
 * If the input is invalid or empty, it returns the fallback or original string.
 */
export function formatDate(dateStr: string | number | null | undefined, fallback: string = '-'): string {
  if (!dateStr) return fallback;
  const trimmed = String(dateStr).trim();
  if (!trimmed || trimmed === '-' || trimmed === 'N/A' || trimmed === 'null' || trimmed === 'undefined') return fallback;

  // If already in DD/MM/YYYY format, return as is
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    return trimmed;
  }

  // Handle DD-MM-YYYY or DD.MM.YYYY
  const dmyMatch = trimmed.match(/^(\d{1,2})[-.](\d{1,2})[-.](\d{4})$/);
  if (dmyMatch) {
    const day = dmyMatch[1].padStart(2, '0');
    const month = dmyMatch[2].padStart(2, '0');
    const year = dmyMatch[3];
    return `${day}/${month}/${year}`;
  }

  // Handle raw 8-digit DDMMYYYY
  const rawDmy = trimmed.match(/^(\d{2})(\d{2})(\d{4})$/);
  if (rawDmy && Number(rawDmy[2]) >= 1 && Number(rawDmy[2]) <= 12 && Number(rawDmy[1]) >= 1 && Number(rawDmy[1]) <= 31) {
    return `${rawDmy[1]}/${rawDmy[2]}/${rawDmy[3]}`;
  }

  // Handle YYYY-MM-DD or YYYY/MM/DD or YYYY.MM.DD
  const ymdMatch = trimmed.match(/^(\d{4})[-/. ](\d{1,2})[-/. ](\d{1,2})/);
  if (ymdMatch) {
    const day = ymdMatch[3].padStart(2, '0');
    const month = ymdMatch[2].padStart(2, '0');
    const year = ymdMatch[1];
    return `${day}/${month}/${year}`;
  }

  // Fallback: try standard Javascript date parsing
  try {
    const d = new Date(trimmed);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    }
  } catch (e) {
    // Ignore error and fall back
  }

  return trimmed;
}

export const formatDateDDMMYYYY = formatDate;
export const formatDateToDDMMYYYY = formatDate;

/**
 * Normalizes an input value from a date input (YYYY-MM-DD) or other formats
 * to make sure we parse or display correctly.
 */
export function toInputDateFormat(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  const trimmed = dateStr.trim();
  if (!trimmed) return '';

  // If already in YYYY-MM-DD format, return it
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  // If in DD/MM/YYYY format, convert to YYYY-MM-DD for input fields
  const dmyMatch = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`;
  }

  // Standard date parsing fallback
  try {
    const d = new Date(trimmed);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${year}-${month}-${day}`;
    }
  } catch (e) {
    // Ignore
  }

  return trimmed;
}

/**
 * Formats a YYYY-MM month string into a human-readable month-wise format (e.g. July 2026)
 */
export function formatMonth(monthStr: string | null | undefined): string {
  if (!monthStr) return '-';
  const trimmed = monthStr.trim();
  const match = trimmed.match(/^(\d{4})-(\d{2})$/);
  if (match) {
    const year = match[1];
    const monthIndex = parseInt(match[2], 10) - 1;
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    if (monthIndex >= 0 && monthIndex < 12) {
      return `${months[monthIndex]} ${year}`;
    }
  }
  return trimmed;
}

/**
 * Returns today's date in YYYY-MM-DD format using local time.
 */
export function getTodayDateString(): string {
  const d = new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${year}-${month}-${day}`;
}

/**
 * Returns current month in YYYY-MM format using local time.
 */
export function getCurrentMonthString(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${year}-${month}`;
}
