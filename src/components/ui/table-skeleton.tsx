import React from 'react';

interface TableSkeletonProps {
  title?: string;
  subtitle?: string;
  kpiCardsCount?: number;
  columnsCount?: number;
  rowsCount?: number;
}

export function TableSkeleton({
  title,
  subtitle,
  kpiCardsCount = 3,
  columnsCount = 5,
  rowsCount = 6,
}: TableSkeletonProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div className="space-y-1.5">
          <div className="h-7 w-48 rounded-md bg-slate-200 dark:bg-[#1F1D36] animate-pulse" />
          <div className="h-3.5 w-64 rounded-md bg-slate-100 dark:bg-[#16152B] animate-pulse" />
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-8 w-24 rounded-md bg-slate-200 dark:bg-[#1F1D36] animate-pulse" />
          <div className="h-8 w-28 rounded-md bg-[#7047EB]/30 animate-pulse" />
        </div>
      </div>

      {/* KPI Cards Skeleton (if applicable) */}
      {kpiCardsCount > 0 && (
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(kpiCardsCount, 4)} gap-4`}>
          {[...Array(kpiCardsCount)].map((_, i) => (
            <div
              key={i}
              className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] p-5 shadow-xs space-y-3"
            >
              <div className="h-3 w-24 rounded bg-slate-200 dark:bg-[#1F1D36] animate-pulse" />
              <div className="h-7 w-36 rounded bg-slate-200 dark:bg-[#201E3A] animate-pulse" />
              <div className="h-3 w-28 rounded bg-slate-100 dark:bg-[#16152B] animate-pulse" />
            </div>
          ))}
        </div>
      )}

      {/* Main Table Skeleton */}
      <div className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2">
          <div className="h-4 w-32 rounded bg-slate-200 dark:bg-[#1F1D36] animate-pulse" />
          <div className="h-7 w-48 rounded bg-slate-100 dark:bg-[#1A182E] animate-pulse" />
        </div>

        {/* Table Rows */}
        <div className="space-y-2">
          {/* Table Header Row */}
          <div className="h-9 w-full rounded bg-slate-100 dark:bg-[#1A182E] animate-pulse" />
          {[...Array(rowsCount)].map((_, i) => (
            <div
              key={i}
              className="h-11 w-full rounded bg-slate-50 dark:bg-[#151428] animate-pulse flex items-center px-4 justify-between"
            >
              {[...Array(columnsCount)].map((_, col) => (
                <div
                  key={col}
                  className="h-3 rounded bg-slate-200/60 dark:bg-[#201E3A] animate-pulse"
                  style={{ width: `${Math.max(12, Math.floor(80 / columnsCount))}%` }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
