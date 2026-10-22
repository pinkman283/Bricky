import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { PurchaseRepository } from '@/lib/db/repositories/purchase-repository';
import { SupplierRepository } from '@/lib/db/repositories/supplier-repository';
import { createSupplierInvoiceAction } from '@/app/actions/construction-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  ShoppingCart,
  Plus,
  Receipt,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  ArrowUpRight,
} from 'lucide-react';
import Link from 'next/link';
import { Money } from '@/lib/accounting/decimal-math';
import { getActiveProject } from '@/lib/project/active-project';
import { DeleteInvoiceButton } from '@/components/purchases/delete-invoice-button';

export const dynamic = 'force-dynamic';

export default async function PurchasesPage() {
  const [invoicesList, suppliersList, projectData, nextInvoiceCode] = await Promise.all([
    PurchaseRepository.findAllInvoices(),
    SupplierRepository.findAll(),
    getActiveProject(),
    PurchaseRepository.generateNextInvoiceNumber(),
  ]);

  const activeProject = projectData.activeProject;

  // Calculate executive KPI metrics
  let totalInvoicedMoney = Money.from(0);
  let totalPaidMoney = Money.from(0);
  let totalOutstandingMoney = Money.from(0);
  let unpaidCount = 0;

  for (const row of invoicesList as any[]) {
    totalInvoicedMoney = totalInvoicedMoney.add(row.invoice.totalAmount);
    totalPaidMoney = totalPaidMoney.add(row.invoice.paidAmount);
    totalOutstandingMoney = totalOutstandingMoney.add(row.invoice.outstandingBalance);
    if (row.invoice.status !== 'paid') {
      unpaidCount++;
    }
  }

  return (
    <AppShell>
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Purchases & Invoices
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {invoicesList.length} Invoices
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track material vendor billings, invoice liabilities, and payables reconciliation.
          </p>
        </div>
      </div>

      {/* Financial Executive Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white/95 dark:bg-[#11131b]/95 border border-slate-200/70 dark:border-slate-800/80 shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Billed</span>
            <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
              <Receipt className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 tracking-tight">
              {formatCurrency(totalInvoicedMoney.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Cumulative vendor bills</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/95 dark:bg-[#11131b]/95 border border-slate-200/70 dark:border-slate-800/80 shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Settled / Paid</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tracking-tight">
              {formatCurrency(totalPaidMoney.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Cleared vendor disbursements</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/95 dark:bg-[#11131b]/95 border border-rose-200/60 dark:border-rose-900/40 shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Outstanding Payables
            </span>
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-rose-600 dark:text-rose-400 tracking-tight">
              {formatCurrency(totalOutstandingMoney.toFixed(2))}
            </div>
            <p className="text-[10px] text-rose-500/80 mt-0.5">Pending supplier liability</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/95 dark:bg-[#11131b]/95 border border-slate-200/70 dark:border-slate-800/80 shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Active Invoices</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <ShoppingCart className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 tracking-tight">
              {unpaidCount}{' '}
              <span className="text-xs font-normal text-slate-400">/ {invoicesList.length}</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Awaiting partial or full clearance</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoices List (2 cols) */}
        <Card className="lg:col-span-2 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <ShoppingCart className="h-4 w-4 text-emerald-500" />
                <span>Supplier Invoices</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Track supplier bills and payment status</p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              BDT (৳)
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">Invoice #</TableHead>
                  <TableHead className="w-24">Date</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead className="text-right w-28">Total</TableHead>
                  <TableHead className="text-right w-24">Paid</TableHead>
                  <TableHead className="text-right w-24">Balance</TableHead>
                  <TableHead className="w-24 text-center">Status</TableHead>
                  <TableHead className="w-20 text-right pr-4">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoicesList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-slate-400 py-8">
                      No supplier invoices recorded yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  (invoicesList as any[]).map((row: any) => {
                    const isFullyPaid = row.invoice.status === 'paid';
                    return (
                      <TableRow key={row.invoice.id} className="group">
                        <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                          <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]">
                            {row.invoice.invoiceNumber}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs text-slate-500">
                          {formatDate(row.invoice.invoiceDate)}
                        </TableCell>
                        <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {row.supplier.name}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-slate-700 dark:text-slate-300">
                          {formatCurrency(row.invoice.totalAmount)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(row.invoice.paidAmount)}
                        </TableCell>
                        <TableCell
                          className={`text-right font-mono text-xs font-bold ${
                            !isFullyPaid ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'
                          }`}
                        >
                          {formatCurrency(row.invoice.outstandingBalance)}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant={
                              row.invoice.status === 'paid'
                                ? 'success'
                                : row.invoice.status === 'partially_paid'
                                ? 'warning'
                                : 'destructive'
                            }
                            dot
                            className="text-[10px] uppercase tracking-wider"
                          >
                            {row.invoice.status.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right pr-4">
                          <div className="flex items-center justify-end space-x-1">
                            {!isFullyPaid && (
                              <Link
                                href={`/payments?supplierId=${row.supplier.id}&invoiceId=${row.invoice.id}`}
                                title="Pay this bill"
                                className="flex h-7 px-2 items-center space-x-1 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-[11px] font-semibold transition-colors"
                              >
                                <CreditCard className="h-3 w-3" />
                                <span>Pay</span>
                              </Link>
                            )}
                            <DeleteInvoiceButton
                              invoiceId={row.invoice.id}
                              invoiceNumber={row.invoice.invoiceNumber}
                              supplierName={row.supplier.name}
                              totalAmount={row.invoice.totalAmount}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Record New Supplier Invoice Form (1 col) */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <Plus className="h-4 w-4 text-emerald-500" />
              <span>Add Supplier Bill</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Enter supplier bill and invoice details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createSupplierInvoiceAction} className="space-y-3.5">
              <input type="hidden" name="projectId" value={activeProject?.id || ''} />

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Supplier
                </label>
                <Select
                  name="supplierId"
                  required
                  placeholder="Select Vendor / Supplier"
                  options={suppliersList.map((sup) => ({
                    value: sup.id,
                    label: `${sup.name} (${sup.category})`,
                  }))}
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Invoice Number
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Auto: <span className="font-mono text-emerald-600">{nextInvoiceCode}</span>
                  </span>
                </div>
                <Input
                  name="invoiceNumber"
                  placeholder={`e.g. ${nextInvoiceCode} (leave blank to auto-generate)`}
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Invoice Amount (৳)
                </label>
                <Input
                  name="totalAmount"
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 275000"
                  className="text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Invoice Date
                  </label>
                  <Input name="invoiceDate" type="date" className="text-xs" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Due Date
                  </label>
                  <Input name="dueDate" type="date" className="text-xs" />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs mt-2"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                <span>Save Invoice</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
