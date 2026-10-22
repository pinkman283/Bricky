import React from 'react';
import { Card, CardContent } from './card';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'info';
  trend?: string;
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
      iconBg: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 border-emerald-500/20',
      borderGlow: 'hover:border-emerald-500/30',
      badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    },
    success: {
      iconBg: 'bg-teal-500/10 text-teal-600 dark:bg-teal-500/20 dark:text-teal-400 border-teal-500/20',
      borderGlow: 'hover:border-teal-500/30',
      badge: 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300',
    },
    warning: {
      iconBg: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 border-amber-500/20',
      borderGlow: 'hover:border-amber-500/30',
      badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    },
    destructive: {
      iconBg: 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 border-rose-500/20',
      borderGlow: 'hover:border-rose-500/30',
      badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
    },
    info: {
      iconBg: 'bg-sky-500/10 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400 border-sky-500/20',
      borderGlow: 'hover:border-sky-500/30',
      badge: 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300',
    },
  };

  const style = variantStyles[variant];

  // Parse currency symbol if present for elegant typographic hierarchy
  const hasCurrency = value.startsWith('৳');
  const displayValue = hasCurrency ? value.slice(1).trim() : value;

  return (
    <Card
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/95 p-5 shadow-xs backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800/80 dark:bg-[#11131b]/95',
        style.borderGlow,
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <div className="flex items-baseline space-x-1">
            {hasCurrency && (
              <span className="text-base font-semibold text-slate-400 dark:text-slate-500">
                ৳
              </span>
            )}
            <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums font-mono">
              {displayValue}
            </span>
          </div>

          {subtitle && (
            <p className="flex items-center text-xs text-slate-500 dark:text-slate-400 font-medium pt-0.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-700 mr-2" />
              {subtitle}
            </p>
          )}
        </div>

        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-110 shadow-xs',
            style.iconBg
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}
