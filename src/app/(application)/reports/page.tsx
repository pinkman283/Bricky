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
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Executive Financial Statements & Reports
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Comprehensive audit-ready financial summaries reconciled with the general ledger
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Category Report */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              Disbursements by Cost Category
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Aggregated direct expenditures charged to project
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead className="w-20 text-center">Vouchers</TableHead>
                  <TableHead className="text-right w-36">Total Incurred</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.keys(categorySummary).length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-slate-400 py-6">
                      No expense data available
                    </TableCell>
                  </TableRow>
                ) : (
                  Object.entries(categorySummary).map(([cat, info]) => (
                    <TableRow key={cat}>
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
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              Accounts Payable Liability Summary
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Outstanding debt commitments to suppliers and trade contractors
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Creditor</TableHead>
                  <TableHead className="w-24">Type</TableHead>
                  <TableHead className="text-right w-36">Outstanding Due</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suppliersList.map((sup) => (
                  <TableRow key={sup.id}>
                    <TableCell className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {sup.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase font-mono">
                        Supplier
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold text-red-600 dark:text-red-400">
                      {formatCurrency(sup.outstandingBalance)}
                    </TableCell>
                  </TableRow>
                ))}
                {contractorsList.map((con) => (
                  <TableRow key={con.id}>
                    <TableCell className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {con.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-[10px] uppercase font-mono">
                        Contractor
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold text-red-600 dark:text-red-400">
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
