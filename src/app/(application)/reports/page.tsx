import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ExpenseRepository } from '@/lib/db/repositories/expense-repository';
import { PurchaseRepository } from '@/lib/db/repositories/purchase-repository';
import { SupplierRepository } from '@/lib/db/repositories/supplier-repository';
import { ContractorRepository } from '@/lib/db/repositories/contractor-repository';
import { PaymentRepository } from '@/lib/db/repositories/payment-repository';
import { formatCurrency } from '@/lib/utils';
import {
  BarChart3,
  Receipt,
  AlertCircle,
  CreditCard,
  CheckCircle2,
  PieChart,
} from 'lucide-react';
import { Money } from '@/lib/accounting/decimal-math';
import { getActiveProject } from '@/lib/project/active-project';
import { ReportsView, type ExpenseItem, type InvoiceItem, type ContractorItem } from '@/components/reports/reports-view';

export const dynamic = 'force-dynamic';

export default async function ReportsPage() {
  const [projectData, expensesList, invoicesList, suppliersList, contractorsList, paymentsList] =
    await Promise.all([
      getActiveProject(),
      ExpenseRepository.findAll(),
      PurchaseRepository.findAllInvoices(),
      SupplierRepository.findAll(),
      ContractorRepository.findAll(),
      PaymentRepository.findAll(100),
    ]);

  const activeProject = projectData.activeProject;

  // Format data for client view
  const formattedExpenses: ExpenseItem[] = expensesList.map((exp) => ({
    id: exp.id,
    expenseNumber: exp.expenseNumber,
    category: exp.category,
    payeeName: exp.payeeName,
    description: exp.description || '',
    amount: exp.amount,
    totalAmount: exp.totalAmount,
    expenseDate: exp.expenseDate,
    createdAt: exp.createdAt,
    paymentMethod: exp.paymentMethod,
  }));

  const formattedInvoices: InvoiceItem[] = (invoicesList as any[]).map((row) => ({
    id: row.invoice.id,
    invoiceNumber: row.invoice.invoiceNumber,
    supplierId: row.supplier.id,
    supplierName: row.supplier.name,
    totalAmount: row.invoice.totalAmount,
    paidAmount: row.invoice.paidAmount,
    outstandingBalance: row.invoice.outstandingBalance,
    invoiceDate: row.invoice.invoiceDate,
    dueDate: row.invoice.dueDate,
    status: row.invoice.status,
    createdAt: row.invoice.createdAt,
  }));

  const formattedContractors: ContractorItem[] = contractorsList.map((con) => ({
    id: con.id,
    name: con.name,
    outstandingBalance: con.outstandingBalance,
  }));

  // Calculate executive KPI metrics
  let totalExpenses = Money.from(0);
  for (const exp of expensesList) {
    totalExpenses = totalExpenses.add(exp.totalAmount);
  }

  let totalInvoiceDues = Money.from(0);
  let totalInvoicePaid = Money.from(0);
  for (const row of invoicesList as any[]) {
    totalInvoiceDues = totalInvoiceDues.add(row.invoice.outstandingBalance);
    totalInvoicePaid = totalInvoicePaid.add(row.invoice.paidAmount);
  }

  let totalContractorDues = Money.from(0);
  for (const con of contractorsList) {
    totalContractorDues = totalContractorDues.add(con.outstandingBalance);
  }

  const totalOutstandingDues = totalInvoiceDues.add(totalContractorDues);

  let totalDisbursed = Money.from(0);
  for (const pay of paymentsList as any[]) {
    totalDisbursed = totalDisbursed.add(pay.payment.totalAmount);
  }

  const totalBilledPayables = totalInvoicePaid.add(totalInvoiceDues);
  const clearanceRate = totalBilledPayables.isPositive()
    ? Math.round((totalInvoicePaid.toNumber() / totalBilledPayables.toNumber()) * 100)
    : 100;

  return (
    <AppShell>
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Financial Reports & Auditing
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {activeProject?.name || 'All Projects'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Comprehensive audit log of site expenditures, outstanding vendor dues, and visual analytics.
          </p>
        </div>
      </div>

      {/* Executive Financial KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Expenses */}
        <div className="p-4 rounded-2xl bg-white/95 dark:bg-[#11131b]/95 border border-slate-200/70 dark:border-slate-800/80 shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Expenses</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Receipt className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 tracking-tight">
              {formatCurrency(totalExpenses.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {expensesList.length} recorded site vouchers
            </p>
          </div>
        </div>

        {/* Total Outstanding Dues */}
        <div className="p-4 rounded-2xl bg-white/95 dark:bg-[#11131b]/95 border border-rose-200/70 dark:border-rose-900/40 shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Total Outstanding Dues
            </span>
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-rose-600 dark:text-rose-400 tracking-tight">
              {formatCurrency(totalOutstandingDues.toFixed(2))}
            </div>
            <p className="text-[10px] text-rose-500/80 mt-0.5">
              Suppliers & contractor debt
            </p>
          </div>
        </div>

        {/* Total Payments Disbursed */}
        <div className="p-4 rounded-2xl bg-white/95 dark:bg-[#11131b]/95 border border-slate-200/70 dark:border-slate-800/80 shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Disbursed</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tracking-tight">
              {formatCurrency(totalDisbursed.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Cash & bank supplier settlements
            </p>
          </div>
        </div>

        {/* Payables Clearance Rate */}
        <div className="p-4 rounded-2xl bg-white/95 dark:bg-[#11131b]/95 border border-slate-200/70 dark:border-slate-800/80 shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Settlement Rate</span>
            <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline space-x-2">
              <span className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 tracking-tight">
                {clearanceRate}%
              </span>
              <span className="text-[10px] text-slate-400">cleared</span>
            </div>
            <div className="mt-2 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${Math.min(clearanceRate, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Reports Suite */}
      <ReportsView
        expenses={formattedExpenses}
        invoices={formattedInvoices}
        contractors={formattedContractors}
        projectName={activeProject?.name}
      />
    </AppShell>
  );
}
