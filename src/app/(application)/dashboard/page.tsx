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
import { Button } from '@/components/ui/button';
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
  BookOpen,
  Plus,
  ShieldCheck,
  ArrowRight,
  Layers,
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
      {/* Modern Page Header with Gradient Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Financial Intelligence Hub
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Live Ledger
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Authoritative general ledger, budget variance, and liquidity across all 12 residential construction phases
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <Link
            href="/expenses"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-600/20 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98] transition-all duration-200"
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Record Expense
          </Link>
          <Link
            href="/accounting/journals"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200/90 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-200 active:scale-[0.98] transition-all duration-200"
          >
            <BookOpen className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
            General Ledger
          </Link>
        </div>
      </div>

      {/* 6 Luxury KPI Cards Grid */}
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
          subtitle="Outstanding AP"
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
          subtitle="Uncommitted Balance"
          icon={CheckCircle2}
          variant={remainingBudget.isNegative() ? 'destructive' : 'success'}
        />
      </div>

      {/* Visual Analytics Charts */}
      <FinancialCharts categoryData={categoryChartData} phaseData={phaseChartData} />

      {/* Dual Grid: Recent Postings & Payables Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Journal Entries (2 cols) */}
        <Card className="lg:col-span-2 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <FileCheck className="h-4 w-4 text-emerald-500" />
                <span>Recent General Ledger Postings</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Double-entry verified journal vouchers</p>
            </div>
            <Link
              href="/accounting/journals"
              className="inline-flex items-center text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 group"
            >
              <span>View All</span>
              <ArrowRight className="ml-1 h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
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
                  <TableHead className="text-right w-32">Debit / Credit</TableHead>
                  <TableHead className="w-20 text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {journalEntriesList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-slate-400 py-8">
                      No posted journal entries found
                    </TableCell>
                  </TableRow>
                ) : (
                  journalEntriesList.map((je) => (
                    <TableRow key={je.id} className="group">
                      <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] dark:bg-slate-800">
                          {je.entryNumber}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(je.entryDate)}
                      </TableCell>
                      <TableCell className="text-xs font-medium truncate max-w-xs text-slate-700 dark:text-slate-300">
                        {je.description}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                          {je.referenceType || 'manual'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(je.totalDebit)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={je.status === 'posted' ? 'success' : je.status === 'reversed' ? 'destructive' : 'secondary'}
                          dot
                          className="text-[10px] uppercase tracking-wider"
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
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-rose-500" />
                <span>Outstanding Payables</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Pending liabilities by vendor</p>
            </div>
            <Link
              href="/suppliers"
              className="inline-flex items-center text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 group"
            >
              <span>Manage</span>
              <ArrowRight className="ml-1 h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-4 pt-1">
            {/* Suppliers Section */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <span>Material Suppliers</span>
                <span className="text-[10px] font-medium text-slate-500 font-mono">AP</span>
              </div>
              {suppliersList.slice(0, 3).map((sup) => (
                <div
                  key={sup.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-slate-50/60 p-3 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {sup.name}
                    </p>
                    <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                      {sup.category}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                    {formatCurrency(sup.outstandingBalance)}
                  </span>
                </div>
              ))}
            </div>

            {/* Contractors Section */}
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <span>Trade Contractors</span>
                <span className="text-[10px] font-medium text-slate-500 font-mono">CERTIFIED</span>
              </div>
              {contractorsList.slice(0, 2).map((con) => (
                <div
                  key={con.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/60 bg-slate-50/60 p-3 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {con.name}
                    </p>
                    <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                      {con.trade} trade
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                    {formatCurrency(con.outstandingBalance)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
