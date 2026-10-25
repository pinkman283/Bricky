import React from 'react';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { ExpenseRepository } from '@/lib/db/repositories/expense-repository';
import { SupplierRepository } from '@/lib/db/repositories/supplier-repository';
import { ContractorRepository } from '@/lib/db/repositories/contractor-repository';
import { PurchaseRepository } from '@/lib/db/repositories/purchase-repository';
import { PaymentRepository } from '@/lib/db/repositories/payment-repository';
import { AccountingRepository } from '@/lib/db/repositories/accounting-repository';
import { AuthService } from '@/lib/auth/auth-service';
import { getActiveProject } from '@/lib/project/active-project';
import { StatCard } from '@/components/ui/stat-card';
import { Card } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FinancialCharts } from '@/components/dashboard/financial-charts';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Money } from '@/lib/accounting/decimal-math';
import {
  Plus,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
} from 'lucide-react';
import Link from 'next/link';
import { DateRangeFilter } from '@/components/ui/date-range-filter';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

interface DashboardPageProps {
  searchParams?: Promise<{ range?: string }>;
}

function isWithinRange(date: Date, range: string): boolean {
  if (range === 'all') return true;
  const now = new Date();
  const d = new Date(date);
  switch (range) {
    case 'today':
      return d.toDateString() === now.toDateString();
    case 'week': {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      return d >= startOfWeek;
    }
    case 'month':
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    case 'quarter': {
      const currentQuarter = Math.floor(now.getMonth() / 3);
      const expenseQuarter = Math.floor(d.getMonth() / 3);
      return d.getFullYear() === now.getFullYear() && expenseQuarter === currentQuarter;
    }
    case 'year':
      return d.getFullYear() === now.getFullYear();
    default:
      return true;
  }
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const resolvedParams = searchParams ? await searchParams : undefined;
  const currentRange = resolvedParams?.range;

  const [
    user,
    projectData,
    expensesListRaw,
    suppliersList,
    contractorsList,
    purchaseOrdersList,
    recentPayments,
    journalEntriesList,
  ] = await Promise.all([
    AuthService.getCurrentUser(),
    getActiveProject(),
    ExpenseRepository.findAll().catch(() => []),
    SupplierRepository.findAll().catch(() => []),
    ContractorRepository.findAll().catch(() => []),
    PurchaseRepository.findAllPOs().catch(() => []),
    PaymentRepository.findAll(5).catch(() => []),
    AccountingRepository.findJournalEntries(8).catch(() => []),
  ]);

  const expensesList = currentRange
    ? expensesListRaw.filter((exp) => isWithinRange(exp.expenseDate, currentRange))
    : expensesListRaw;

  const activeProject = projectData.activeProject;
  const phases = activeProject ? await ProjectRepository.findPhases(activeProject.id).catch(() => []) : [];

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
    name: ph.name,
    planned: Number(ph.plannedBudget),
    actual: Number(ph.actualCost),
  }));

  const userName = user?.fullName || 'User';
  const firstName = userName.split(' ')[0];

  return (
    <>
      {/* Clean Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div className="space-y-0.5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white">
            Welcome back, {firstName}
          </h1>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            Financial health and budget performance overview
          </p>
        </div>

        {/* Clean Header Action Controls */}
        <div className="flex items-center space-x-2">
          {/* Date Filter */}
          <DateRangeFilter />

          {/* Secondary Action: Journals */}
          <Link
            href="/accounting/journals"
            className="inline-flex items-center space-x-1.5 rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131224] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-2xs hover:bg-[#F5F3FF] hover:text-[#7047EB] transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5 text-slate-400" />
            <span className="hidden sm:inline">Journals</span>
          </Link>

          {/* Primary Action Button */}
          <Link
            href="/expenses"
            className="inline-flex items-center space-x-1.5 rounded-md bg-[#7047EB] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#5E35DC] active:scale-[0.98] transition-all"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Record Expense</span>
          </Link>
        </div>
      </div>

      {/* 4-Column Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Budget"
          value={formatCurrency(totalBudget.toFixed(2))}
          trend={{ value: '↑ 12.1%', isPositive: true, label: 'allocated' }}
          transactionsCount={expensesList.length}
          categoriesCount={Object.keys(categoryTotals).length}
        />
        <StatCard
          title="Cash Paid"
          value={formatCurrency(totalCashPaid.toFixed(2))}
          trend={{ value: '↑ 6.3%', isPositive: true, label: 'disbursed' }}
          transactionsCount={recentPayments.length}
          categoriesCount={4}
        />
        <StatCard
          title="Costs Incurred"
          value={formatCurrency(costsIncurred.toFixed(2))}
          trend={{ value: '↑ 2.4%', isPositive: false, label: 'spent to date' }}
          transactionsCount={expensesList.length}
          categoriesCount={Object.keys(categoryTotals).length}
        />
        <StatCard
          title="Remaining Budget"
          value={formatCurrency(remainingBudget.toFixed(2))}
          trend={{
            value: remainingBudget.isNegative() ? 'Over budget' : 'On track',
            isPositive: !remainingBudget.isNegative(),
            label: 'balance',
          }}
          transactionsCount={phases.length}
          categoriesCount={3}
        />
      </div>

      {/* Secondary Metrics Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Unpaid Payables"
          value={formatCurrency(totalLiabilities.toFixed(2))}
          subtitle="Owed to suppliers & contractors"
          trend={{ value: 'Pending', isPositive: false, label: 'requires settlement' }}
          currencyBadge="LIABILITIES"
        />
        <StatCard
          title="Open Commitments"
          value={formatCurrency(openCommitments.toFixed(2))}
          subtitle="Active Purchase Orders"
          trend={{ value: `${purchaseOrdersList.length} POs`, isPositive: true, label: 'ordered' }}
          currencyBadge="PURCHASES"
        />
        <StatCard
          title="Active Project"
          value={activeProject?.name || 'Pinecrest Villa'}
          subtitle={`Currency: ${activeProject?.currency || 'BDT'}`}
          trend={{ value: `${phases.length} Phases`, isPositive: true, label: 'in progress' }}
          currencyBadge="PROJECT"
        />
      </div>

      {/* Financial Visual Charts */}
      <FinancialCharts
        categoryData={categoryChartData}
        phaseData={phaseChartData}
        totalExpenseAmount={costsIncurred.toNumber()}
      />

      {/* Bottom Grid: Recent Transactions Table & Unpaid Balances */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Transactions Table (2 cols) */}
        <Card className="lg:col-span-2 rounded-md border border-[#EDE9FE] bg-white p-5 shadow-xs dark:border-[#222038] dark:bg-[#131221]">
          <div className="flex items-center justify-between pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#1C1938] dark:text-white">
                Recent Transactions
              </h3>
              <p className="text-xs text-slate-400">Latest recorded financial entries</p>
            </div>
            <div className="flex items-center space-x-2">
              <Link
                href="/accounting/journals"
                className="text-xs font-semibold text-[#7047EB] hover:text-[#5E35DC] dark:text-purple-400"
              >
                See all &gt;
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ENTRY #</TableHead>
                  <TableHead>DATE</TableHead>
                  <TableHead>DESCRIPTION</TableHead>
                  <TableHead>CATEGORY</TableHead>
                  <TableHead className="text-right">AMOUNT</TableHead>
                  <TableHead className="text-center">STATUS</TableHead>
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
                    <TableRow key={je.id} className="group">
                      <TableCell className="font-mono text-xs font-bold text-[#1C1938] dark:text-white">
                        <span className="rounded-md bg-[#F4F2FF] dark:bg-[#1A182E] px-2 py-0.5 text-[10px] text-[#7047EB] dark:text-purple-300 font-semibold">
                          {je.entryNumber}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500 font-medium">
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
                      <TableCell className="text-right font-mono text-xs font-bold text-[#1C1938] dark:text-white">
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
          </div>
        </Card>

        {/* Unpaid Bills / Balances Card (1 col) */}
        <Card className="rounded-md border border-[#EDE9FE] bg-white p-5 shadow-xs dark:border-[#222038] dark:bg-[#131221] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2.5">
              <div>
                <h3 className="text-sm font-bold text-[#1C1938] dark:text-white">
                  Unpaid Bills
                </h3>
                <p className="text-xs text-slate-400">Supplier & contractor balances</p>
              </div>
              <div className="flex h-6 w-6 items-center justify-center rounded-md border border-[#EDE9FE] dark:border-[#262442] text-slate-400">
                <ArrowUpRight className="h-3 w-3" />
              </div>
            </div>

            {/* List */}
            <div className="space-y-2.5 pt-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Top Payables
              </span>
              {suppliersList.slice(0, 3).map((sup) => (
                <div
                  key={sup.id}
                  className="flex items-center justify-between rounded-md border border-[#EDE9FE]/70 bg-[#FBFBFF] dark:border-[#201E35] dark:bg-[#16152B] p-2.5 transition-all hover:border-[#7047EB]/30"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#1C1938] dark:text-white">
                      {sup.name}
                    </p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                      {sup.category}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#F43F5E] dark:text-rose-400">
                    {formatCurrency(sup.outstandingBalance)}
                  </span>
                </div>
              ))}

              {contractorsList.slice(0, 2).map((con) => (
                <div
                  key={con.id}
                  className="flex items-center justify-between rounded-md border border-[#EDE9FE]/70 bg-[#FBFBFF] dark:border-[#201E35] dark:bg-[#16152B] p-2.5 transition-all hover:border-[#7047EB]/30"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#1C1938] dark:text-white">
                      {con.name}
                    </p>
                    <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                      {con.trade} trade
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#F43F5E] dark:text-rose-400">
                    {formatCurrency(con.outstandingBalance)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/suppliers"
            className="mt-3.5 flex items-center justify-center space-x-1.5 w-full rounded-md border border-[#EDE9FE] dark:border-[#201E35] bg-[#F5F3FF] dark:bg-[#1A182E] py-2 text-xs font-bold text-[#7047EB] dark:text-purple-300 hover:bg-[#EDE9FE] transition-colors"
          >
            <span>Manage All Payables</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </Card>
      </div>
    </>
  );
}
