import React from 'react';
import { Card } from './card';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';
import { AnimatedCounter } from './animated-counter';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'info' | 'purple';
  trend?: {
    value: string;
    isPositive?: boolean;
    label?: string;
  } | string;
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'default',
  trend,
  className,
}: StatCardProps) {
  const variantStyles = {
    default: {
      accentLine: 'bg-emerald-500',
      iconContainer:
        'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 group-hover:bg-emerald-500/20',
      dot: 'bg-emerald-500',
      glow: 'hover:border-emerald-500/30 dark:hover:border-emerald-500/30',
    },
    success: {
      accentLine: 'bg-teal-500',
      iconContainer:
        'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20 group-hover:bg-teal-500/20',
      dot: 'bg-teal-500',
      glow: 'hover:border-teal-500/30 dark:hover:border-teal-500/30',
    },
    warning: {
      accentLine: 'bg-amber-500',
      iconContainer:
        'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 group-hover:bg-amber-500/20',
      dot: 'bg-amber-500',
      glow: 'hover:border-amber-500/30 dark:hover:border-amber-500/30',
    },
    destructive: {
      accentLine: 'bg-rose-500',
      iconContainer:
        'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 group-hover:bg-rose-500/20',
      dot: 'bg-rose-500',
      glow: 'hover:border-rose-500/30 dark:hover:border-rose-500/30',
    },
    info: {
      accentLine: 'bg-sky-500',
      iconContainer:
        'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20 group-hover:bg-sky-500/20',
      dot: 'bg-sky-500',
      glow: 'hover:border-sky-500/30 dark:hover:border-sky-500/30',
    },
    purple: {
      accentLine: 'bg-indigo-500',
      iconContainer:
        'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20 group-hover:bg-indigo-500/20',
      dot: 'bg-indigo-500',
      glow: 'hover:border-indigo-500/30 dark:hover:border-indigo-500/30',
    },
  };

  const style = variantStyles[variant] || variantStyles.default;

  return (
    <Card
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-4 sm:p-5 shadow-[0_1px_3px_0_rgba(0,0,0,0.04),0_1px_2px_-1px_rgba(0,0,0,0.04)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/[0.08] dark:bg-[#0e111a]/95 dark:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.5)] dark:hover:shadow-[0_8px_30px_-6px_rgba(0,0,0,0.7)]',
        style.glow,
        className
      )}
    >
      {/* Top Refined Accent Hairline */}
      <div
        className={cn(
          'absolute inset-x-0 top-0 h-[2.5px] opacity-80 transition-opacity duration-300 group-hover:opacity-100',
          style.accentLine
        )}
      />

      {/* Card Header: Metric Title and Icon Badge */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400 truncate">
          {title}
        </p>

        <div
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all duration-200 group-hover:scale-105 shadow-2xs',
            style.iconContainer
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>

      {/* Card Body: Dynamic Animated Amount Display */}
      <div className="mt-3.5 mb-2">
        <AnimatedCounter value={value} />
      </div>

      {/* Card Footer: Contextual Subtitle or Trend */}
      {subtitle && (
        <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-white/[0.04]">
          <span
            className={cn('h-1.5 w-1.5 rounded-full shrink-0', style.dot)}
            aria-hidden="true"
          />
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
            {subtitle}
          </span>
        </div>
      )}
    </Card>
  );
}
