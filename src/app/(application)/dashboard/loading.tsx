import React from 'react';

export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-md bg-slate-200 dark:bg-[#1F1D36] animate-pulse" />
          <div className="h-3.5 w-72 rounded-md bg-slate-100 dark:bg-[#16152B] animate-pulse" />
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-8 w-24 rounded-md bg-slate-200 dark:bg-[#1F1D36] animate-pulse" />
          <div className="h-8 w-32 rounded-md bg-[#7047EB]/30 animate-pulse" />
        </div>
      </div>

      {/* 4 Primary KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] p-5 shadow-xs space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded bg-slate-200 dark:bg-[#1F1D36] animate-pulse" />
              <div className="h-7 w-7 rounded-md bg-slate-100 dark:bg-[#1A182E] animate-pulse" />
            </div>
            <div className="h-7 w-36 rounded bg-slate-200 dark:bg-[#201E3A] animate-pulse" />
            <div className="h-3 w-28 rounded bg-slate-100 dark:bg-[#16152B] animate-pulse" />
          </div>
        ))}
      </div>

      {/* 3 Secondary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] p-4 shadow-xs space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-20 rounded bg-slate-200 dark:bg-[#1F1D36] animate-pulse" />
              <div className="h-4 w-16 rounded bg-slate-100 dark:bg-[#1A182E] animate-pulse" />
            </div>
            <div className="h-6 w-32 rounded bg-slate-200 dark:bg-[#201E3A] animate-pulse" />
            <div className="h-3 w-40 rounded bg-slate-100 dark:bg-[#16152B] animate-pulse" />
          </div>
        ))}
      </div>

      {/* Chart Skeleton */}
      <div className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-4 w-40 rounded bg-slate-200 dark:bg-[#1F1D36] animate-pulse" />
          <div className="h-6 w-32 rounded bg-slate-100 dark:bg-[#1A182E] animate-pulse" />
        </div>
        <div className="h-64 w-full rounded-md bg-slate-50 dark:bg-[#0E0D1B] animate-pulse flex items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-[#7047EB] border-t-transparent animate-spin" />
        </div>
      </div>

      {/* Bottom Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] p-5 shadow-xs space-y-3">
          <div className="h-4 w-36 rounded bg-slate-200 dark:bg-[#1F1D36] animate-pulse" />
          <div className="space-y-2 pt-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 w-full rounded bg-slate-100 dark:bg-[#16152B] animate-pulse" />
            ))}
          </div>
        </div>
        <div className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] p-5 shadow-xs space-y-3">
          <div className="h-4 w-28 rounded bg-slate-200 dark:bg-[#1F1D36] animate-pulse" />
          <div className="space-y-2.5 pt-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-12 w-full rounded bg-slate-100 dark:bg-[#16152B] animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
