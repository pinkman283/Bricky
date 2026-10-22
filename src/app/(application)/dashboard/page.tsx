import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { ExpenseRepository } from '@/lib/db/repositories/expense-repository';
import { SupplierRepository } from '@/lib/db/repositories/supplier-repository';
import { ContractorRepository } from '@/lib/db/repositories/contractor-repository';
import { PurchaseRepository } from '@/lib/db/repositories/purchase-repository';
import { PaymentRepository } from '@/lib/db/repositories/payment-repository';
import { AccountingRepository } from '@/lib/db/repositories/accounting-repository';
import { StatCard } from '@/components/ui/stat-card';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FinancialCharts } from '@/components/dashboard/financial-charts';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Money } from '@/lib/accounting/decimal-math';
import {
  Wallet,
  TrendingDown,
  Building,
  AlertCircle,
  FileCheck,
  CheckCircle2,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import Link from 'next/link';

export default async function DashboardPage() {
  const [projectsList, expensesList, suppliersList, contractorsList, purchaseOrdersList, recentPayments, journalEntriesList] =
    await Promise.all([
      ProjectRepository.findAll(),
      ExpenseRepository.findAll(),
      SupplierRepository.findAll(),
      ContractorRepository.findAll(),
      PurchaseRepository.findAllPOs(),
      PaymentRepository.findAll(5),
      AccountingRepository.findJournalEntries(8),
    ]);

  const activeProject = projectsList[0];
  const phases = activeProject ? await ProjectRepository.findPhases(activeProject.id) : [];

  // Exact Financial Metric Calculations
  const totalBudget = activeProject ? Money.from(activeProject.totalBudget) : Money.from(0);

  let costsIncurred = Money.from(0);
  const categoryTotals: Record<string, number> = {};

  for (const exp of expensesList) {
    const amt = Money.from(exp.totalAmount);
    costsIncurred = costsIncurred.add(amt);
    categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + amt.toNumber();
  }

  // Cash Paid: sum of all disbursements
  let totalCashPaid = Money.from(0);
  for (const exp of expensesList) {
    if (exp.paymentStatus === 'paid') {
      totalCashPaid = totalCashPaid.add(exp.totalAmount);
    }
  }

  // Outstanding Liabilities
  let totalLiabilities = Money.from(0);
  for (const sup of suppliersList) {
    totalLiabilities = totalLiabilities.add(sup.outstandingBalance);
  }
  for (const con of contractorsList) {
    totalLiabilities = totalLiabilities.add(con.outstandingBalance);
  }

  // Open Purchase Commitments
  let openCommitments = Money.from(0);
  for (const poRow of purchaseOrdersList) {
    if (poRow.po.status === 'ordered' || poRow.po.status === 'partially_received') {
      openCommitments = openCommitments.add(poRow.po.totalAmount);
    }
  }

  // Remaining Budget
  const remainingBudget = totalBudget.sub(costsIncurred);

  // Forecast Cost to Complete
  const forecastToComplete = remainingBudget.isPositive() ? remainingBudget : Money.from(0);

  // Chart data
  const categoryChartData = Object.entries(categoryTotals).map(([cat, amt]) => ({
    category: cat.replace('_', ' ').toUpperCase(),
    amount: amt,
  }));

  const phaseChartData = phases.slice(0, 8).map((ph) => ({
    phase: ph.code,
    planned: Number(ph.plannedBudget),
    actual: Number(ph.actualCost),
  }));

  return (
    <AppShell>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Project Financial Intelligence
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Authoritative general ledger, budget variance, and liquidity overview
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Link
            href="/expenses"
            className="inline-flex items-center rounded-md bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-teal-800"
          >
            <ArrowUpRight className="mr-1 h-3.5 w-3.5" />
            Record Expense
          </Link>
          <Link
            href="/accounting/journals"
            className="inline-flex items-center rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            View Ledger
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Budget"
          value={formatCurrency(totalBudget.toFixed(2))}
          subtitle="Sanctioned Project Cap"
          icon={Building}
          variant="default"
        />
        <StatCard
          title="Costs Incurred"
          value={formatCurrency(costsIncurred.toFixed(2))}
          subtitle="Billed & Certified"
          icon={TrendingDown}
          variant="warning"
        />
        <StatCard
          title="Cash Paid"
          value={formatCurrency(totalCashPaid.toFixed(2))}
          subtitle="Disbursed Funds"
          icon={Wallet}
          variant="info"
        />
        <StatCard
          title="Payables"
          value={formatCurrency(totalLiabilities.toFixed(2))}
          subtitle="Outstanding Debt"
          icon={AlertCircle}
          variant="destructive"
        />
        <StatCard
          title="Commitments"
          value={formatCurrency(openCommitments.toFixed(2))}
          subtitle="Open Purchase Orders"
          icon={Clock}
          variant="default"
        />
        <StatCard
          title="Remaining Budget"
          value={formatCurrency(remainingBudget.toFixed(2))}
          subtitle="Uncommitted Funds"
          icon={CheckCircle2}
          variant={remainingBudget.isNegative() ? 'destructive' : 'success'}
        />
      </div>

      {/* Visual Analytics Charts */}
      <FinancialCharts categoryData={categoryChartData} phaseData={phaseChartData} />

      {/* Dual Grid: Recent Transactions & Payables Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Journal Entries (2 cols) */}
        <Card className="lg:col-span-2 border border-slate-200 dark:border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Recent General Ledger Postings
            </CardTitle>
            <Link
              href="/accounting/journals"
              className="text-xs font-medium text-teal-600 hover:text-teal-700 dark:text-teal-400"
            >
              All Entries →
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">Entry #</TableHead>
                  <TableHead className="w-24">Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="w-24">Type</TableHead>
                  <TableHead className="text-right w-28">Debit / Credit</TableHead>
                  <TableHead className="w-20 text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {journalEntriesList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-slate-400 py-6">
                      No posted journal entries found
                    </TableCell>
                  </TableRow>
                ) : (
                  journalEntriesList.map((je) => (
                    <TableRow key={je.id}>
                      <TableCell className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200">
                        {je.entryNumber}
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(je.entryDate)}
                      </TableCell>
                      <TableCell className="text-xs font-medium truncate max-w-xs text-slate-700 dark:text-slate-300">
                        {je.description}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] uppercase font-mono">
                          {je.referenceType || 'manual'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold">
                        {formatCurrency(je.totalDebit)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={je.status === 'posted' ? 'success' : je.status === 'reversed' ? 'destructive' : 'secondary'}
                          className="text-[10px] uppercase"
                        >
                          {je.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Supplier & Contractor Balances (1 col) */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Outstanding Payables
            </CardTitle>
            <Link
              href="/suppliers"
              className="text-xs font-medium text-teal-600 hover:text-teal-700 dark:text-teal-400"
            >
              Suppliers →
            </Link>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Material Suppliers
              </h4>
              {suppliersList.slice(0, 3).map((sup) => (
                <div
                  key={sup.id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {sup.name}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase">{sup.category}</p>
                  </div>
                  <p className="text-xs font-mono font-bold text-red-600 dark:text-red-400">
                    {formatCurrency(sup.outstandingBalance)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Trade Contractors
              </h4>
              {contractorsList.slice(0, 2).map((con) => (
                <div
                  key={con.id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {con.name}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase">{con.trade} trade</p>
                  </div>
                  <p className="text-xs font-mono font-bold text-red-600 dark:text-red-400">
                    {formatCurrency(con.outstandingBalance)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
