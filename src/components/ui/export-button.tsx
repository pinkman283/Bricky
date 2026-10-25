'use client';

import React, { useState } from 'react';
import { Download, Printer, ChevronDown, FileSpreadsheet } from 'lucide-react';
import { generateSanitizedCsv } from '@/lib/export/sanitize-csv';

export interface ExportButtonProps {
  filename: string;
  headers: string[];
  rows: (string | number | boolean | null | undefined)[][];
  label?: string;
  showPrint?: boolean;
  className?: string;
}

export function ExportButton({
  filename,
  headers,
  rows,
  label = 'Export',
  showPrint = true,
  className = '',
}: ExportButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const handleExportCsv = () => {
    setIsOpen(false);
    const csvString = generateSanitizedCsv({ headers, rows });
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    setIsOpen(false);
    window.print();
  };

  return (
    <div className={`relative inline-block text-left no-print ${className}`} ref={containerRef}>
      <div className="inline-flex rounded-md shadow-2xs">
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center space-x-1.5 rounded-l-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-[#F5F3FF] hover:text-[#7047EB] dark:hover:bg-[#1A182E] transition-colors"
          title="Download sanitized CSV"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-[#7047EB]" />
          <span>{label}</span>
        </button>

        {showPrint && (
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="inline-flex items-center rounded-r-md border-y border-r border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] px-1.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-[#F5F3FF] hover:text-[#7047EB] dark:hover:bg-[#1A182E] transition-colors"
            aria-label="Export options"
          >
            <ChevronDown className="h-3 w-3 text-slate-400" />
          </button>
        )}
      </div>

      {showPrint && isOpen && (
        <div className="absolute right-0 z-40 mt-1.5 w-44 rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] p-1 shadow-lg ring-1 ring-black/5 animate-fade-in">
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex w-full items-center space-x-2 rounded px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-[#F5F3FF] hover:text-[#7047EB] dark:hover:bg-[#1E1B38]"
          >
            <Download className="h-3.5 w-3.5 text-slate-400" />
            <span>Download CSV</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex w-full items-center space-x-2 rounded px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-[#F5F3FF] hover:text-[#7047EB] dark:hover:bg-[#1E1B38]"
          >
            <Printer className="h-3.5 w-3.5 text-slate-400" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      )}
    </div>
  );
}
