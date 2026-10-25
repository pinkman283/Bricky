import { describe, it, expect } from 'vitest';
import { sanitizeCell, toCsvRow, generateCsv } from '../sanitize-csv';

describe('CSV Sanitization & Formula Injection Defense (CWE-1236)', () => {
  it('neutralizes dangerous formula execution prefixes with single quote', () => {
    // Tests for formula prefixes =, +, -, @, \t, \r, %
    expect(sanitizeCell('=1+1')).toBe("'=1+1");
    expect(sanitizeCell('=cmd|\' /C calc\'!A0')).toBe("'=cmd|' /C calc'!A0");
    expect(sanitizeCell('=SUM(A1, B1)')).toBe('"\'=SUM(A1, B1)"');
    expect(sanitizeCell('+2+3')).toBe("'+2+3");
    expect(sanitizeCell('-100')).toBe("'-100");
    expect(sanitizeCell('@SUM(A1:A10)')).toBe("'@SUM(A1:A10)");
    expect(sanitizeCell('\tmalicious')).toBe("'\tmalicious");
    expect(sanitizeCell('%TOTAL%')).toBe("'%TOTAL%");
  });

  it('escapes cells containing commas, quotes, and newlines per RFC 4180', () => {
    expect(sanitizeCell('Pinecrest, Phase 1')).toBe('"Pinecrest, Phase 1"');
    expect(sanitizeCell('He said "Approved"')).toBe('"He said ""Approved"""');
    expect(sanitizeCell('Line 1\nLine 2')).toBe('"Line 1\nLine 2"');
  });

  it('passes safe numbers, booleans, and text unchanged', () => {
    expect(sanitizeCell('Bricky Construction')).toBe('Bricky Construction');
    expect(sanitizeCell(50000)).toBe('50000');
    expect(sanitizeCell(true)).toBe('true');
    expect(sanitizeCell(null)).toBe('');
    expect(sanitizeCell(undefined)).toBe('');
  });

  it('generates a full formula-safe CSV with UTF-8 BOM', () => {
    const headers = ['Account Code', 'Account Name', 'Debit Amount'];
    const rows = [
      ['1010', 'Cash on Hand', 50000],
      ['=SUM(1,2)', 'Corrupt "Title"', '+1234'],
    ];

    const csv = generateCsv(headers, rows);
    expect(csv.startsWith('\uFEFF')).toBe(true); // UTF-8 BOM
    expect(csv).toContain("Account Code,Account Name,Debit Amount");
    expect(csv).toContain("1010,Cash on Hand,50000");
    expect(csv).toContain('"\'=SUM(1,2)","Corrupt ""Title""",\'+1234');
  });
});
