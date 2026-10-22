'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { PieChart as PieIcon, BarChart3, TrendingUp } from 'lucide-react';

interface CategorySpending {
  category: string;
  amount: number;
}

interface PhaseSpending {
  phase: string;
  planned: number;
  actual: number;
}

interface FinancialChartsProps {
  categoryData: CategorySpending[];
  phaseData: PhaseSpending[];
}

const MODERN_PALETTE = [
  '#10b981', // Emerald
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#8b5cf6', // Violet
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#64748b', // Slate
  '#14b8a6', // Teal
];

// Custom Minimal Glass Tooltip
function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-slate-800 bg-[#0c0e14]/95 p-3 shadow-xl backdrop-blur-md text-xs text-slate-200">
        <p className="font-semibold text-white mb-1.5">{label}</p>
        <div className="space-y-1">
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center justify-between space-x-3">
              <span className="flex items-center space-x-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
                <span className="text-slate-400 capitalize">{entry.name}:</span>
              </span>
              <span className="font-mono font-semibold text-white tabular-nums">
                ৳ {Number(entry.value).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

export function FinancialCharts({ categoryData, phaseData }: FinancialChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Category Spending Breakdown */}
      <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <PieIcon className="h-4 w-4 text-emerald-500" />
              <span>Expenses by Category</span>
            </CardTitle>
            <p className="text-[11px] text-slate-500">Breakdown of project expenses</p>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            BDT (৳)
          </span>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full pt-2">
            {categoryData.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center space-y-2 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center dark:border-slate-800 dark:bg-slate-900/30">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                  <PieIcon className="h-5 w-5" />
                </div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  No expenses recorded yet
                </p>
                <p className="text-[11px] text-slate-400 max-w-[220px]">
                  Record an expense to see the category breakdown
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="amount"
                    nameKey="category"
                    animationDuration={1000}
                  >
                    {categoryData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={MODERN_PALETTE[index % MODERN_PALETTE.length]}
                        stroke="#090a0f"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                    formatter={(value) => <span className="text-slate-600 dark:text-slate-300 text-xs">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Budget vs Actual by Phase */}
      <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <BarChart3 className="h-4 w-4 text-emerald-500" />
              <span>Budget vs Actual by Phase</span>
            </CardTitle>
            <p className="text-[11px] text-slate-500">Compare planned budget and actual costs</p>
          </div>
          {phaseData.length > 0 && (
            <span className="flex items-center space-x-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>{phaseData.length} Phases</span>
            </span>
          )}
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={phaseData} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                <defs>
                  <linearGradient id="plannedBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#94a3b8" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#64748b" stopOpacity={0.6} />
                  </linearGradient>
                  <linearGradient id="actualBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.8} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.3} />
                <XAxis
                  dataKey="phase"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                  axisLine={{ stroke: '#cbd5e1', opacity: 0.4 }}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  tickFormatter={(val) => `৳${(val / 100000).toFixed(0)}L`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                  formatter={(value) => <span className="text-slate-600 dark:text-slate-300 text-xs">{value}</span>}
                />
                <Bar
                  dataKey="planned"
                  fill="url(#plannedBar)"
                  name="Planned Budget"
                  radius={[5, 5, 0, 0]}
                  animationDuration={1200}
                />
                <Bar
                  dataKey="actual"
                  fill="url(#actualBar)"
                  name="Actual Incurred"
                  radius={[5, 5, 0, 0]}
                  animationDuration={1200}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
