'use client';

import React, { useTransition } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Calendar, ChevronDown, Check } from 'lucide-react';

export type DateRangePreset = 'all' | 'today' | 'week' | 'month' | 'quarter' | 'year';

interface DateRangeOption {
  id: DateRangePreset;
  label: string;
}

const RANGE_OPTIONS: DateRangeOption[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'quarter', label: 'This quarter' },
  { id: 'year', label: 'This year (YTD)' },
  { id: 'all', label: 'All time' },
];

export function DateRangeFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentRange = (searchParams.get('range') as DateRangePreset) || 'month';
  const currentLabel = RANGE_OPTIONS.find((opt) => opt.id === currentRange)?.label || 'This month';

  const [isOpen, setIsOpen] = React.useState(false);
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

  const selectRange = (range: DateRangePreset) => {
    setIsOpen(false);
    const params = new URLSearchParams(searchParams.toString());
    if (range === 'month') {
      params.delete('range');
    } else {
      params.set('range', range);
    }

    startTransition(() => {
      const queryString = params.toString();
      router.push(queryString ? `${pathname}?${queryString}` : pathname);
    });
  };

  return (
    <div className="relative inline-block text-left" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        disabled={isPending}
        className="inline-flex items-center space-x-1.5 rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs hover:bg-[#F5F3FF] hover:text-[#7047EB] dark:hover:bg-[#1A182E] transition-colors disabled:opacity-50"
      >
        <Calendar className="h-3.5 w-3.5 text-[#7047EB]" />
        <span>{currentLabel}</span>
        <ChevronDown className="h-3 w-3 text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-40 mt-1.5 w-44 rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] p-1 shadow-lg ring-1 ring-black/5 animate-fade-in">
          <div className="space-y-0.5">
            {RANGE_OPTIONS.map((opt) => {
              const isSelected = opt.id === currentRange;
              return (
                <button
                  key={opt.id}
                  onClick={() => selectRange(opt.id)}
                  className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-[#F4F2FF] dark:bg-[#1E1B38] text-[#7047EB] dark:text-[#8E6BF7] font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#1A182E] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>{opt.label}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 text-[#7047EB]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
