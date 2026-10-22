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

const COLORS = ['#0f766e', '#0284c7', '#ea580c', '#eab308', '#8b5cf6', '#ec4899', '#14b8a6', '#64748b'];

export function FinancialCharts({ categoryData, phaseData }: FinancialChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Category Spending Breakdown */}
      <Card className="border border-slate-200 dark:border-slate-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Expenditure by Category (BDT)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            {categoryData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No expense transactions recorded yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="amount"
                    nameKey="category"
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => [`৳ ${Number(value).toLocaleString()}`, 'Amount']}
                    contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Budget vs Actual by Phase */}
      <Card className="border border-slate-200 dark:border-slate-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
            Phase Budget vs Actual Spend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={phaseData} margin={{ top: 10, right: 10, left: 10, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                <XAxis
                  dataKey="phase"
                  tick={{ fontSize: 10 }}
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis
                  tick={{ fontSize: 10 }}
                  tickFormatter={(val) => `৳${(val / 100000).toFixed(0)}L`}
                />
                <Tooltip
                  formatter={(value: any) => [`৳ ${Number(value).toLocaleString()}`, '']}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="planned" fill="#94a3b8" name="Planned Budget" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" fill="#0f766e" name="Actual Cost" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
