import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { PaymentRepository } from '@/lib/db/repositories/payment-repository';
import { SupplierRepository } from '@/lib/db/repositories/supplier-repository';
import { PurchaseRepository } from '@/lib/db/repositories/purchase-repository';
import { createSupplierPaymentAction } from '@/app/actions/construction-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency, formatDate } from '@/lib/utils';
import { CreditCard, Plus, ArrowDownRight } from 'lucide-react';

export default async function PaymentsPage() {
  const [paymentsList, suppliersList, invoicesList] = await Promise.all([
    PaymentRepository.findAll(50),
    SupplierRepository.findAll(),
    PurchaseRepository.findAllInvoices(),
  ]);

  const unpaidInvoices = (invoicesList as any[]).filter((inv: any) => inv.invoice.status !== 'paid');

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Payment Disbursements & Settlements
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Partial payment allocation, cheque management, and bank reconciliations
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payments Registry (2 cols) */}
        <Card className="lg:col-span-2 border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div className="flex items-center space-x-2">
              <CreditCard className="h-5 w-5 text-teal-600" />
              <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
                Disbursement Transactions
              </CardTitle>
            </div>
            <span className="text-xs text-slate-500 font-medium">{paymentsList.length} Disbursements</span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">Payment #</TableHead>
                  <TableHead className="w-24">Date</TableHead>
                  <TableHead>Payee</TableHead>
                  <TableHead>From Account</TableHead>
                  <TableHead className="w-24">Method</TableHead>
                  <TableHead className="text-right w-28">Amount (BDT)</TableHead>
                  <TableHead className="w-28">Reference</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentsList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-slate-400 py-8">
                      No supplier payments recorded yet. Use the disbursement form on the right.
                    </TableCell>
                  </TableRow>
                ) : (
                  (paymentsList as any[]).map((row: any) => (
                    <TableRow key={row.payment.id}>
                      <TableCell className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {row.payment.paymentNumber}
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(row.payment.paymentDate)}
                      </TableCell>
                      <TableCell className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        {row.payment.payeeName}
                      </TableCell>
                      <TableCell className="text-xs text-slate-600 dark:text-slate-400">
                        {row.fromAccount.name}
                      </TableCell>
                      <TableCell className="text-xs capitalize">
                        {row.payment.paymentMethod.replace('_', ' ')}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-teal-700 dark:text-teal-400">
                        {formatCurrency(row.payment.totalAmount)}
                      </TableCell>
                      <TableCell className="text-xs font-mono text-slate-500">
                        {row.payment.referenceNumber || '-'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Disburse Payment Form (1 col) */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Disburse Supplier Payment
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Dr. Accounts Payable (2010), Cr. Bank/Cash (1020/1010)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createSupplierPaymentAction} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Select Supplier Payee
                </label>
                <select
                  name="supplierId"
                  required
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {suppliersList.map((sup) => (
                    <option key={sup.id} value={sup.id}>
                      {sup.name} (Balance: {formatCurrency(sup.outstandingBalance)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Allocate to Invoice (Optional)
                </label>
                <select
                  name="invoiceId"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">General Payment / Advance</option>
                  {(unpaidInvoices as any[]).map((inv: any) => (
                    <option key={inv.invoice.id} value={inv.invoice.id}>
                      {inv.invoice.invoiceNumber} - Due: {formatCurrency(inv.invoice.outstandingBalance)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Disbursed Amount (৳)
                </label>
                <Input
                  name="amount"
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 150000"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Payment Method
                </label>
                <select
                  name="paymentMethod"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="bank_transfer">Bank Wire / EFT (1020)</option>
                  <option value="cheque">Account Payee Cheque (1020)</option>
                  <option value="cash">Site Cash (1010)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Cheque / Transaction Ref #
                </label>
                <Input
                  name="referenceNumber"
                  placeholder="e.g. CQ-982341 / BRAC-WIRE-019"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Notes
                </label>
                <Input
                  name="notes"
                  placeholder="e.g. Partial settlement for steel reinforcement consignment"
                  className="text-xs"
                />
              </div>

              <Button type="submit" className="w-full bg-teal-700 hover:bg-teal-800 text-xs py-2">
                <ArrowDownRight className="mr-1.5 h-4 w-4" />
                <span>Execute Disbursement</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
