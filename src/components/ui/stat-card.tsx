import React from 'react';
import { Card } from './card';
import { cn } from '@/lib/utils';
import { LucideIcon, ArrowUpRight, ArrowDownRight, Layers, Receipt } from 'lucide-react';
import { AnimatedCounter } from './animated-counter';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'info' | 'purple';
  trend?: {
    value: string;
    isPositive?: boolean;
    label?: string;
  } | string;
  transactionsCount?: number;
  categoriesCount?: number;
  currencyBadge?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'default',
  trend,
  transactionsCount,
  categoriesCount,
  currencyBadge,
  className,
}: StatCardProps) {
  // Split currency value into bold integer and lighter decimal cents
  const formatFinsetValue = (rawVal: string | number) => {
    const str = String(rawVal);
    const dotIndex = str.lastIndexOf('.');
    if (dotIndex !== -1 && dotIndex >= str.length - 3) {
      return {
        integerPart: str.substring(0, dotIndex),
        centsPart: str.substring(dotIndex),
      };
    }
    return { integerPart: str, centsPart: '' };
  };

  const { integerPart, centsPart } = formatFinsetValue(value);

  // Normalize trend
  const trendObj =
    typeof trend === 'string'
      ? { value: trend, isPositive: !trend.startsWith('-') && !trend.includes('down'), label: 'vs last month' }
      : trend;

  const isPositive = trendObj ? (trendObj.isPositive ?? true) : true;

  return (
    <Card
      className={cn(
        'group relative overflow-hidden rounded-md border border-[#EDE9FE] bg-white p-4 sm:p-5 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#7047EB]/5 dark:border-[#201E35] dark:bg-[#131224] dark:hover:shadow-black/40',
        className
      )}
    >
      {/* Top Row: Title + Action Arrow / Currency Badge */}
      <div className="flex items-center justify-between">
        <span className="text-xs sm:text-sm font-semibold text-[#1C1938] dark:text-[#F4F2FF] truncate">
          {title}
        </span>

        {currencyBadge ? (
          <span className="rounded border border-[#EDE9FE] dark:border-[#262442] bg-[#FBFBFF] dark:bg-[#1A182E] px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-300">
            {currencyBadge}
          </span>
        ) : (
          <div className="flex h-6 w-6 items-center justify-center rounded border border-[#EDE9FE] dark:border-[#262442] bg-white dark:bg-[#18162E] text-slate-400 group-hover:border-[#7047EB] group-hover:text-[#7047EB] transition-colors">
            <ArrowUpRight className="h-3 w-3" />
          </div>
        )}
      </div>

      {/* Main Metric Value: Bold Integer + Subdued Cents */}
      <div className="mt-2.5 flex items-baseline">
        <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-[#1C1938] dark:text-[#F4F2FF] tabular-nums">
          {integerPart}
        </span>
        {centsPart && (
          <span className="text-base sm:text-lg font-medium text-slate-300 dark:text-slate-600 tabular-nums">
            {centsPart}
          </span>
        )}
      </div>

      {/* Bottom Row: Trend Badge + Micro Stats */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center space-x-1.5">
          {trendObj ? (
            <span
              className={cn(
                'inline-flex items-center space-x-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold',
                isPositive
                  ? 'bg-[#ECFDF5] text-[#059669] border border-[#D1FAE5] dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/40'
                  : 'bg-[#FFF1F2] text-[#E11D48] border border-[#FFE4E6] dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/40'
              )}
            >
              {isPositive ? (
                <ArrowUpRight className="h-2.5 w-2.5" />
              ) : (
                <ArrowDownRight className="h-2.5 w-2.5" />
              )}
              <span>{trendObj.value}</span>
            </span>
          ) : (
            <span className="inline-flex items-center space-x-0.5 rounded-md bg-[#ECFDF5] text-[#059669] border border-[#D1FAE5] px-1.5 py-0.5 text-[10px] font-semibold dark:bg-emerald-950/40 dark:text-emerald-300">
              <ArrowUpRight className="h-2.5 w-2.5" />
              <span>↑ 6.3%</span>
            </span>
          )}

          <span className="text-[10px] text-slate-400 dark:text-slate-500">
            {trendObj?.label || subtitle || 'vs last month'}
          </span>
        </div>

        {/* Micro Sub-stat Chips */}
        {(transactionsCount !== undefined || categoriesCount !== undefined) && (
          <div className="flex items-center space-x-1">
            {transactionsCount !== undefined && (
              <span className="inline-flex items-center space-x-1 rounded-md bg-[#F5F3FF] dark:bg-[#1E1B38] px-1.5 py-0.5 text-[9px] font-medium text-slate-600 dark:text-slate-300">
                <Receipt className="h-2.5 w-2.5 text-[#7047EB]" />
                <span>{transactionsCount}</span>
              </span>
            )}
            {categoriesCount !== undefined && (
              <span className="inline-flex items-center space-x-1 rounded-md bg-[#F5F3FF] dark:bg-[#1E1B38] px-1.5 py-0.5 text-[9px] font-medium text-slate-600 dark:text-slate-300">
                <Layers className="h-2.5 w-2.5 text-[#7047EB]" />
                <span>{categoriesCount}</span>
              </span>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
