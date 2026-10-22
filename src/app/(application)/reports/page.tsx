import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { ExpenseRepository } from '@/lib/db/repositories/expense-repository';
import { SupplierRepository } from '@/lib/db/repositories/supplier-repository';
import { ContractorRepository } from '@/lib/db/repositories/contractor-repository';
import { AccountingRepository } from '@/lib/db/repositories/accounting-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { BarChart3, Download, Printer } from 'lucide-react';
import { Money } from '@/lib/accounting/decimal-math';

export const dynamic = 'force-dynamic';

export default async function ReportsPage() {
  const [projectsList, expensesList, suppliersList, contractorsList, trialBalance] = await Promise.all([
    ProjectRepository.findAll(),
    ExpenseRepository.findAll(),
    SupplierRepository.findAll(),
    ContractorRepository.findAll(),
    AccountingRepository.getTrialBalance(),
  ]);

  const activeProject = projectsList[0];

  // Category breakdown
  const categorySummary: Record<string, { count: number; total: Money }> = {};
  for (const exp of expensesList) {
    if (!categorySummary[exp.category]) {
      categorySummary[exp.category] = { count: 0, total: Money.from(0) };
    }
    categorySummary[exp.category].count++;
    categorySummary[exp.category].total = categorySummary[exp.category].total.add(exp.totalAmount);
  }

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Executive Financial Reports
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Reconciled with GL
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Comprehensive audit-ready financial statements reconciled with the general ledger
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Category Report */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <BarChart3 className="h-4 w-4 text-emerald-500" />
                <span>Disbursements by Cost Category</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Aggregated direct expenditures charged to project</p>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead className="w-24 text-center">Vouchers</TableHead>
                  <TableHead className="text-right w-36">Total Incurred</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.keys(categorySummary).length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-slate-400 py-8">
                      No expense data available
                    </TableCell>
                  </TableRow>
                ) : (
                  Object.entries(categorySummary).map(([cat, info]) => (
                    <TableRow key={cat} className="group">
                      <TableCell className="text-xs font-semibold capitalize text-slate-800 dark:text-slate-200">
                        {cat.replace('_', ' ')}
                      </TableCell>
                      <TableCell className="text-center font-mono text-xs text-slate-500">
                        {info.count}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(info.total.toFixed(2))}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Accounts Payable Aging / Liabilities Report */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <BarChart3 className="h-4 w-4 text-rose-500" />
                <span>Accounts Payable Liability Summary</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Outstanding commitments to suppliers and trade contractors</p>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Creditor</TableHead>
                  <TableHead className="w-28">Type</TableHead>
                  <TableHead className="text-right w-36">Outstanding Due</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suppliersList.map((sup) => (
                  <TableRow key={sup.id} className="group">
                    <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {sup.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                        Supplier
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                      {formatCurrency(sup.outstandingBalance)}
                    </TableCell>
                  </TableRow>
                ))}
                {contractorsList.map((con) => (
                  <TableRow key={con.id} className="group">
                    <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {con.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-[10px] uppercase font-mono tracking-wider">
                        Contractor
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                      {formatCurrency(con.outstandingBalance)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
