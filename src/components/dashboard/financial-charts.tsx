'use client';

import React, { useState } from 'react';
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
  AreaChart,
  Area,
} from 'recharts';
import { Card } from '@/components/ui/card';
import { ArrowUpRight, ChevronDown } from 'lucide-react';

export interface CategorySpending {
  category: string;
  amount: number;
}

export interface PhaseSpending {
  phase: string;
  planned: number;
  actual: number;
  name?: string;
}

export interface MonthlyCashflow {
  month: string;
  budget: number;
  spent: number;
  balance: number;
  lastPeriodBalance: number;
}

interface FinancialChartsProps {
  categoryData: CategorySpending[];
  phaseData: PhaseSpending[];
  monthlyData?: MonthlyCashflow[];
  totalExpenseAmount?: number;
}

// FinSet Signature Purple Hue Palette
const FINSET_DONUT_PALETTE = [
  '#7047EB', // Vibrant Brand Iris
  '#8E6BF7', // Violet
  '#B4A6F7', // Soft Lavender
  '#4E2FA5', // Deep Royal
  '#C4B5FD', // Periwinkle
  '#2A2750', // Obsidian Purple
  '#D8D3F8', // Micro Tint
  '#938BB8', // Muted Lilac
];

// Default sample monthly progression if not provided
const DEFAULT_MONTHLY_DATA: MonthlyCashflow[] = [
  { month: 'Jan', budget: 15000, spent: 12500, balance: 14800, lastPeriodBalance: 13200 },
  { month: 'Feb', budget: 18000, spent: 14200, balance: 16200, lastPeriodBalance: 14500 },
  { month: 'Mar', budget: 22000, spent: 19800, balance: 15000, lastPeriodBalance: 15800 },
  { month: 'Apr', budget: 25000, spent: 21000, balance: 18400, lastPeriodBalance: 16100 },
  { month: 'May', budget: 20000, spent: 18500, balance: 17200, lastPeriodBalance: 16900 },
  { month: 'Jun', budget: 16000, spent: 13000, balance: 19500, lastPeriodBalance: 17800 },
  { month: 'Jul', budget: 24000, spent: 22000, balance: 21000, lastPeriodBalance: 18900 },
];

// Custom Floating Tooltip
function FinsetBarTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-md border border-[#EDE9FE] bg-[#1C1938] px-3 py-2 shadow-lg text-white dark:border-[#262442] dark:bg-[#1A182B]">
        <p className="text-[11px] font-semibold text-slate-300 mb-1">{label}</p>
        <div className="space-y-0.5">
          {payload.map((entry: any, index: number) => (
            <div key={`tooltip-${index}`} className="flex items-center space-x-2 text-xs">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
              <span className="text-slate-300 capitalize">{entry.name}:</span>
              <span className="font-bold tabular-nums">৳ {Number(entry.value).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

export function FinancialCharts({
  categoryData,
  phaseData,
  monthlyData = DEFAULT_MONTHLY_DATA,
  totalExpenseAmount = 0,
}: FinancialChartsProps) {
  const [activeTab, setActiveTab] = useState<'flow' | 'overview'>('flow');

  // Format total budget from categories
  const calculatedTotal =
    totalExpenseAmount > 0
      ? totalExpenseAmount
      : categoryData.reduce((acc, curr) => acc + curr.amount, 0);

  // Normalize bar chart data for type safety
  const barChartData =
    phaseData.length > 0
      ? phaseData.map((p) => ({
          label: p.phase,
          name: p.name || p.phase,
          planned: p.planned,
          actual: p.actual,
        }))
      : monthlyData.map((m) => ({
          label: m.month,
          name: m.month,
          planned: m.budget,
          actual: m.spent,
        }));

  return (
    <div className="space-y-6">
      {/* Middle Row: Money Flow Double Bar Chart + Budget Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left (2 cols): Money Flow / Balance Overview */}
        <Card className="lg:col-span-2 rounded-md border border-[#EDE9FE] bg-white p-5 shadow-xs dark:border-[#222038] dark:bg-[#131221]">
          {/* Header with Title, Legends, and Filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
            <h3 className="text-sm font-bold text-[#1C1938] dark:text-white">
              {activeTab === 'flow' ? 'Money flow' : 'Total balance overview'}
            </h3>

            {/* Legends & Filter Pills */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Chart Legend Dots */}
              <div className="flex items-center space-x-3 text-xs font-medium">
                <div className="flex items-center space-x-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#7047EB]" />
                  <span className="text-slate-600 dark:text-slate-300 text-xs">
                    {activeTab === 'flow' ? 'Planned' : 'This month'}
                  </span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#B4A6F7]" />
                  <span className="text-slate-600 dark:text-slate-300 text-xs">
                    {activeTab === 'flow' ? 'Incurred' : 'Last month'}
                  </span>
                </div>
              </div>

              {/* View Switcher Boxy Buttons */}
              <div className="flex items-center rounded-md bg-[#F4F2FF] dark:bg-[#1A182E] p-0.5 border border-[#EDE9FE] dark:border-[#262442]">
                <button
                  type="button"
                  onClick={() => setActiveTab('flow')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                    activeTab === 'flow'
                      ? 'bg-white text-[#7047EB] shadow-xs dark:bg-[#1E1B38] dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Bar
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                    activeTab === 'overview'
                      ? 'bg-white text-[#7047EB] shadow-xs dark:bg-[#1E1B38] dark:text-white'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Wave
                </button>
              </div>

              {/* Account Dropdown */}
              <div className="hidden sm:flex items-center space-x-1 rounded-md border border-[#EDE9FE] dark:border-[#262442] bg-white dark:bg-[#18162E] px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 shadow-2xs">
                <span>This year</span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </div>
            </div>
          </div>

          {/* Chart Canvas */}
          <div className="h-68 w-full pt-2">
            {activeTab === 'flow' ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={barChartData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                  barGap={6}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EDE9FE" opacity={0.6} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickFormatter={(val) => `৳${(val / 1000).toFixed(0)}k`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<FinsetBarTooltip />} />
                  <Bar
                    dataKey="planned"
                    name="Planned Budget"
                    fill="#7047EB"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={20}
                    animationDuration={800}
                  />
                  <Bar
                    dataKey="actual"
                    name="Actual Spent"
                    fill="#B4A6F7"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={20}
                    animationDuration={800}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={DEFAULT_MONTHLY_DATA}
                  margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="finsetAreaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7047EB" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#7047EB" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EDE9FE" opacity={0.6} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#94a3b8' }}
                    tickFormatter={(val) => `৳${(val / 1000).toFixed(0)}k`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<FinsetBarTooltip />} />
                  <Area
                    type="natural"
                    dataKey="lastPeriodBalance"
                    name="Last Month"
                    stroke="#B4A6F7"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    fill="none"
                  />
                  <Area
                    type="natural"
                    dataKey="balance"
                    name="This Month"
                    stroke="#7047EB"
                    strokeWidth={2.5}
                    fill="url(#finsetAreaGradient)"
                    animationDuration={1000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Right (1 col): Budget Donut Chart */}
        <Card className="rounded-md border border-[#EDE9FE] bg-white p-5 shadow-xs dark:border-[#222038] dark:bg-[#131221] flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2">
            <h3 className="text-sm font-bold text-[#1C1938] dark:text-white">Budget</h3>
            <div className="flex h-6 w-6 items-center justify-center rounded-md border border-[#EDE9FE] dark:border-[#262442] text-slate-400">
              <ArrowUpRight className="h-3 w-3" />
            </div>
          </div>

          {/* Donut Chart with Center Amount Display */}
          <div className="relative h-44 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={
                    categoryData.length > 0
                      ? categoryData
                      : [
                          { category: 'Materials', amount: 4500 },
                          { category: 'Contractors', amount: 3200 },
                          { category: 'Permits', amount: 1500 },
                          { category: 'Equipment', amount: 950 },
                        ]
                  }
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="amount"
                  nameKey="category"
                  strokeWidth={0}
                >
                  {(categoryData.length > 0
                    ? categoryData
                    : [
                        { category: 'Materials', amount: 4500 },
                        { category: 'Contractors', amount: 3200 },
                        { category: 'Permits', amount: 1500 },
                        { category: 'Equipment', amount: 950 },
                      ]
                  ).map((_, index) => (
                    <Cell
                      key={`donut-cell-${index}`}
                      fill={FINSET_DONUT_PALETTE[index % FINSET_DONUT_PALETTE.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<FinsetBarTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Donut Center Readout */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
                Total for month
              </span>
              <span className="text-sm font-bold text-[#1C1938] dark:text-white tabular-nums">
                ৳{calculatedTotal > 0 ? (calculatedTotal / 1000).toFixed(1) + 'k' : '0.00'}
              </span>
            </div>
          </div>

          {/* Category Dot Legend List */}
          <div className="mt-2 space-y-1 border-t border-[#EDE9FE]/80 dark:border-[#201E35] pt-2">
            {(categoryData.length > 0
              ? categoryData.slice(0, 4)
              : [
                  { category: 'Materials', amount: 4500 },
                  { category: 'Contractors', amount: 3200 },
                  { category: 'Permits', amount: 1500 },
                  { category: 'Equipment', amount: 950 },
                ]
            ).map((item, idx) => (
              <div key={item.category} className="flex items-center justify-between text-xs py-0.5">
                <div className="flex items-center space-x-2 min-w-0">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: FINSET_DONUT_PALETTE[idx % FINSET_DONUT_PALETTE.length] }}
                  />
                  <span className="text-slate-600 dark:text-slate-300 truncate font-medium text-[11px]">
                    {item.category}
                  </span>
                </div>
                <span className="font-semibold text-slate-900 dark:text-white tabular-nums text-[11px]">
                  ৳ {item.amount.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom Row: Phase Progress Goals */}
      {phaseData.length > 0 && (
        <Card className="rounded-md border border-[#EDE9FE] bg-white p-5 shadow-xs dark:border-[#222038] dark:bg-[#131221]">
          <div className="flex items-center justify-between pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#1C1938] dark:text-white">
                Construction Phase Milestones
              </h3>
              <p className="text-xs text-slate-400">Budget utilization across active project phases</p>
            </div>
            <div className="flex h-6 w-6 items-center justify-center rounded-md border border-[#EDE9FE] dark:border-[#262442] text-slate-400">
              <ArrowUpRight className="h-3 w-3" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {phaseData.slice(0, 6).map((ph) => {
              const percentage =
                ph.planned > 0 ? Math.min(Math.round((ph.actual / ph.planned) * 100), 100) : 0;

              return (
                <div
                  key={ph.phase}
                  className="rounded-md border border-[#EDE9FE]/70 bg-[#FBFBFF] dark:border-[#201E35] dark:bg-[#16152B] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#1C1938] dark:text-white">
                      {ph.name || ph.phase}
                    </span>
                    <span className="font-mono text-slate-400 text-[11px]">
                      ৳{ph.planned.toLocaleString()}
                    </span>
                  </div>

                  {/* Clean Boxy Embedded Percentage Track */}
                  <div className="relative h-5 w-full rounded-md bg-[#EDE9FE] dark:bg-[#201E35] overflow-hidden p-0.5">
                    <div
                      className="h-full rounded bg-[#7047EB] flex items-center justify-end pr-2 transition-all duration-500 shadow-xs"
                      style={{ width: `${Math.max(percentage, 16)}%` }}
                    >
                      <span className="text-[10px] font-bold text-white tabular-nums">
                        {percentage}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
