import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { PurchaseRepository } from '@/lib/db/repositories/purchase-repository';
import { SupplierRepository } from '@/lib/db/repositories/supplier-repository';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { createSupplierInvoiceAction } from '@/app/actions/construction-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ShoppingCart, Plus, FileText, CheckCircle, Clock } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function PurchasesPage() {
  const [invoicesList, suppliersList, projectsList] = await Promise.all([
    PurchaseRepository.findAllInvoices(),
    SupplierRepository.findAll(),
    ProjectRepository.findAll(),
  ]);

  const activeProject = projectsList[0];

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Purchases & Accounts Payable
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {invoicesList.length} Invoices
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Supplier bills, partial payment allocations, and accounts payable balances
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoices List (2 cols) */}
        <Card className="lg:col-span-2 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <ShoppingCart className="h-4 w-4 text-emerald-500" />
                <span>Supplier Invoice Register</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Track liabilities and liquidation progress</p>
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
                  <TableHead className="text-right w-28">Total Billed</TableHead>
                  <TableHead className="text-right w-28">Paid</TableHead>
                  <TableHead className="text-right w-28">Balance Due</TableHead>
                  <TableHead className="w-24 text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoicesList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-slate-400 py-8">
                      No supplier invoices recorded yet. Use the form on the right to bill materials.
                    </TableCell>
                  </TableRow>
                ) : (
                  (invoicesList as any[]).map((row: any) => (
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
                      <TableCell className="text-right font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(row.invoice.paidAmount)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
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
                    </TableRow>
                  ))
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
              <span>Record Supplier Bill</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Dr. Inventory (10300), Cr. Supplier Payables (20100)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createSupplierInvoiceAction} className="space-y-3.5">
              <input type="hidden" name="projectId" value={activeProject?.id || ''} />

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Supplier
                </label>
                <select
                  name="supplierId"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                >
                  {suppliersList.map((sup) => (
                    <option key={sup.id} value={sup.id}>
                      {sup.name} ({sup.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Invoice Number
                </label>
                <Input
                  name="invoiceNumber"
                  required
                  placeholder="e.g. INV-SHAH-2026-089"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Total Invoiced Amount (৳)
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
                <span>Post Invoice to Payables</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
