'use client';

import React from 'react';
import { FileText, ExternalLink } from 'lucide-react';

export interface ReceiptBadgeProps {
  receiptUrl?: string | null;
  className?: string;
}

export function ReceiptBadge({ receiptUrl, className = '' }: ReceiptBadgeProps) {
  if (!receiptUrl) {
    return <span className="text-slate-300 dark:text-slate-600 font-mono text-xs">-</span>;
  }

  // Normalize storage path
  const targetUrl = receiptUrl.startsWith('http') || receiptUrl.startsWith('/api/storage')
    ? receiptUrl
    : `/api/storage?path=${encodeURIComponent(receiptUrl)}`;

  return (
    <a
      href={targetUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center space-x-1 rounded px-2 py-0.5 text-[11px] font-semibold text-[#7047EB] dark:text-purple-300 bg-[#7047EB]/10 dark:bg-[#7047EB]/20 border border-[#EDE9FE] dark:border-[#262442] hover:bg-[#7047EB]/20 transition-colors ${className}`}
      title="View attached receipt / document"
    >
      <FileText className="h-3 w-3" />
      <span>Receipt</span>
      <ExternalLink className="h-2.5 w-2.5 opacity-60 ml-0.5" />
    </a>
  );
}
