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
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'default',
  className,
}: StatCardProps) {
  const iconColors = {
    default: 'bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300',
    success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    destructive: 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
    info: 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
  };

  return (
    <Card className={cn('relative overflow-hidden border border-slate-200 dark:border-slate-800', className)}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between space-x-4">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {title}
            </p>
            <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 font-mono">
              {value}
            </p>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
            )}
          </div>
          <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-lg', iconColors[variant])}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
