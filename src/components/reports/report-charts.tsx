'use client';

import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { TrendingUp, PieChart as PieIcon, Landmark, AlertCircle } from 'lucide-react';

interface TimelinePoint {
  date: string;
  amount: number;
  label: string;
}

interface CategorySlice {
  name: string;
  amount: number;
  count: number;
}

interface DueCreditor {
  name: string;
  type: string;
  balanceDue: number;
}

interface ReportChartsProps {
  timelineData: TimelinePoint[];
  categoryData: CategorySlice[];
  duesData: DueCreditor[];
}

const PALETTE = [
  '#10b981', // Emerald
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#8b5cf6', // Violet
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#64748b', // Slate
  '#14b8a6', // Teal
];

// Custom Glass Minimal Tooltip for Timeline & Bars
function CustomChartTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-slate-700/80 bg-[#0c0e14]/95 p-3 shadow-xl backdrop-blur-md text-xs text-slate-200">
        <p className="font-semibold text-white mb-1.5">{label || payload[0]?.payload?.name || payload[0]?.payload?.label}</p>
        <div className="space-y-1">
          {payload.map((entry: any, index: number) => (
            <div key={`tip-${index}`} className="flex items-center justify-between space-x-3">
              <span className="flex items-center space-x-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
                <span className="text-slate-400 capitalize">{entry.name}:</span>
              </span>
              <span className="font-mono font-semibold text-white tabular-nums">
                ৳ {Number(entry.value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

export function ReportCharts({
  timelineData,
  categoryData,
  duesData,
}: ReportChartsProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="h-72 rounded-2xl border border-slate-200/70 bg-white/50 dark:border-slate-800 dark:bg-slate-900/40 animate-pulse" />
        <div className="h-72 rounded-2xl border border-slate-200/70 bg-white/50 dark:border-slate-800 dark:bg-slate-900/40 animate-pulse" />
        <div className="h-72 rounded-2xl border border-slate-200/70 bg-white/50 dark:border-slate-800 dark:bg-slate-900/40 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. Expense Trend Over Time (Area Chart) */}
      <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
        <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800/80">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
              <span>Spending Velocity Trend</span>
            </CardTitle>
            <p className="text-[11px] text-slate-500">Expenditure timeline across dates</p>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            ৳ BDT
          </span>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="h-60 w-full">
            {timelineData.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center space-y-1 text-center text-slate-400 text-xs">
                <p>No historical timeline data yet.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaEmerald" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.15} />
                  <XAxis
                    dataKey="label"
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={{ stroke: '#334155', opacity: 0.2 }}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val)}
                  />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    name="Expense"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#areaEmerald)"
                    dot={{ r: 3, fill: '#10b981', strokeWidth: 1.5, stroke: '#fff' }}
                    activeDot={{ r: 5, fill: '#10b981' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 2. Category Distribution Donut Chart */}
      <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
        <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800/80">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <PieIcon className="h-4 w-4 text-cyan-500" />
              <span>Category Share</span>
            </CardTitle>
            <p className="text-[11px] text-slate-500">Distribution by expense type</p>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            Share
          </span>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="h-60 w-full">
            {categoryData.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center space-y-1 text-center text-slate-400 text-xs">
                <p>No expense categories recorded.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomChartTooltip />} />
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="48%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="amount"
                    nameKey="name"
                  >
                    {categoryData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={PALETTE[index % PALETTE.length]}
                        stroke="transparent"
                      />
                    ))}
                  </Pie>
                  <Legend
                    layout="horizontal"
                    verticalAlign="bottom"
                    align="center"
                    iconSize={7}
                    formatter={(val) => (
                      <span className="text-[10px] capitalize text-slate-600 dark:text-slate-400">
                        {val}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 3. Outstanding Creditors / Dues Bar Chart */}
      <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
        <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800/80">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 text-rose-500" />
              <span>Outstanding Creditor Dues</span>
            </CardTitle>
            <p className="text-[11px] text-slate-500">Unpaid balances by vendor / contractor</p>
          </div>
          <span className="rounded-md bg-rose-500/10 px-2 py-0.5 text-[10px] font-mono font-medium text-rose-600 dark:text-rose-400">
            Payables
          </span>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="h-60 w-full">
            {duesData.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center space-y-1 text-center text-emerald-600 text-xs">
                <p>Zero outstanding dues! All payables cleared.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={duesData.slice(0, 5)} layout="vertical" margin={{ top: 5, right: 15, left: 20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.15} />
                  <XAxis
                    type="number"
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val)}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={{ stroke: '#334155', opacity: 0.2 }}
                    width={80}
                  />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Bar
                    dataKey="balanceDue"
                    name="Balance Due"
                    fill="#f43f5e"
                    radius={[0, 6, 6, 0]}
                    barSize={14}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
