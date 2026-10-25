/**
 * CSV / Formula Injection Sanitizer (OWASP CWE-1236 Defense)
 *
 * Prevents Dynamic Data Exchange (DDE) and formula injection attacks when financial
 * reports and records are opened in spreadsheet applications like Microsoft Excel,
 * LibreOffice Calc, or Google Sheets.
 */

const FORMULA_PREFIXES = ['=', '+', '-', '@', '\t', '\r', '%'];

/**
 * Sanitizes an individual cell value to neutralize spreadsheet formula execution.
 */
export function sanitizeCell(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }

  let str = String(value);

  // If string starts with any formula execution prefix, prepend single quote
  if (FORMULA_PREFIXES.some((prefix) => str.startsWith(prefix))) {
    str = `'${str}`;
  }

  // RFC 4180: If the string contains comma, quote, or newline, escape internal quotes and wrap in quotes
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    str = `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

/**
 * Formats an array of cell values into an RFC 4180 compliant CSV line.
 */
export function toCsvRow(cells: unknown[]): string {
  return cells.map(sanitizeCell).join(',');
}

/**
 * Generates complete sanitized CSV content from headers and data rows.
 */
export function generateCsv(headers: string[], rows: unknown[][]): string {
  const headerRow = headers.map(sanitizeCell).join(',');
  const dataRows = rows.map((row) => toCsvRow(row));
  // Include UTF-8 BOM so Excel opens international currency symbols (BDT ৳, EUR €, GBP £) correctly
  return `\uFEFF${[headerRow, ...dataRows].join('\r\n')}`;
}

/**
 * Convenient object-based wrapper for generating sanitized CSV.
 */
export function generateSanitizedCsv({ headers, rows }: { headers: string[]; rows: unknown[][] }): string {
  return generateCsv(headers, rows);
}

