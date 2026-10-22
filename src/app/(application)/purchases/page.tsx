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
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Material Purchases & Accounts Payable
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Supplier bills, partial payment tracking, and purchase lifecycle
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoices List (2 cols) */}
        <Card className="lg:col-span-2 border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-5 w-5 text-teal-600" />
              <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
                Supplier Invoices Register
              </CardTitle>
            </div>
            <span className="text-xs text-slate-500 font-medium">{invoicesList.length} Invoices</span>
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
                    <TableRow key={row.invoice.id}>
                      <TableCell className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {row.invoice.invoiceNumber}
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(row.invoice.invoiceDate)}
                      </TableCell>
                      <TableCell className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        {row.supplier.name}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs">
                        {formatCurrency(row.invoice.totalAmount)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(row.invoice.paidAmount)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-red-600 dark:text-red-400">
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
                          className="text-[10px] uppercase"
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
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Record Supplier Invoice
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Dr. Inventory (1030), Cr. Supplier Payables (2010)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createSupplierInvoiceAction} className="space-y-4">
              <input type="hidden" name="projectId" value={activeProject?.id || ''} />

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Select Supplier
                </label>
                <select
                  name="supplierId"
                  required
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {suppliersList.map((sup) => (
                    <option key={sup.id} value={sup.id}>
                      {sup.name} ({sup.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Invoice Number
                </label>
                <Input
                  name="invoiceNumber"
                  required
                  placeholder="e.g. INV-SHAH-2026-089"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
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
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Invoice Date
                  </label>
                  <Input name="invoiceDate" type="date" className="text-xs" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Due Date
                  </label>
                  <Input name="dueDate" type="date" className="text-xs" />
                </div>
              </div>

              <Button type="submit" className="w-full bg-teal-700 hover:bg-teal-800 text-xs py-2">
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
