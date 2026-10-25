import React from 'react';
import Link from 'next/link';
import { LucideIcon } from 'lucide-react';
import { Button } from './button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  className?: string;
  children?: React.ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  className = '',
  children,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-md border border-dashed border-[#EDE9FE] dark:border-[#222038] bg-[#FBFBFF]/60 dark:bg-[#121124]/40 p-8 sm:p-12 text-center animate-fade-in ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-md bg-[#F4F2FF] dark:bg-[#1C1A36] text-[#7047EB] dark:text-[#8E6BF7] shadow-xs mb-3.5 ring-1 ring-[#7047EB]/20">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-sm sm:text-base font-bold text-[#1C1938] dark:text-white">
        {title}
      </h3>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm">
        {description}
      </p>

      {actionLabel && (
        <div className="mt-4">
          {actionHref ? (
            <Link
              href={actionHref}
              className="inline-flex items-center justify-center rounded-md bg-[#7047EB] hover:bg-[#5E35DC] px-3.5 py-2 text-xs font-semibold text-white shadow-xs active:scale-[0.98] transition-all"
            >
              {actionLabel}
            </Link>
          ) : (
            <Button
              onClick={onAction}
              size="sm"
              className="bg-[#7047EB] hover:bg-[#5E35DC] text-white"
            >
              {actionLabel}
            </Button>
          )}
        </div>
      )}

      {children}
    </div>
  );
}
