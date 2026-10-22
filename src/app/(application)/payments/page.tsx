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
import { CreditCard, Plus, ArrowDownRight, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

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
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Disbursements & Settlements
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {paymentsList.length} Disbursements
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Invoice payment allocations, bank transfers, and Accounts Payable liquidations
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payments Registry (2 cols) */}
        <Card className="lg:col-span-2 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <CreditCard className="h-4 w-4 text-emerald-500" />
                <span>Disbursement Transactions</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Chronological vendor settlement history</p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              BDT (৳)
            </span>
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
                    <TableRow key={row.payment.id} className="group">
                      <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]">
                          {row.payment.paymentNumber}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(row.payment.paymentDate)}
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {row.payment.payeeName}
                      </TableCell>
                      <TableCell className="text-xs text-slate-600 dark:text-slate-400">
                        {row.fromAccount.name}
                      </TableCell>
                      <TableCell className="text-xs capitalize text-slate-600 dark:text-slate-400">
                        {row.payment.paymentMethod.replace('_', ' ')}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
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
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <ArrowDownRight className="h-4 w-4 text-emerald-500" />
              <span>Execute Payment</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Dr. Accounts Payable (20100), Cr. Bank/Cash (10200/10100)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createSupplierPaymentAction} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Supplier Payee
                </label>
                <select
                  name="supplierId"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                >
                  {suppliersList.map((sup) => (
                    <option key={sup.id} value={sup.id}>
                      {sup.name} (Balance: {formatCurrency(sup.outstandingBalance)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Allocate to Invoice (Optional)
                </label>
                <select
                  name="invoiceId"
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                >
                  <option value="">General Payment / Advance</option>
                  {(unpaidInvoices as any[]).map((inv: any) => (
                    <option key={inv.invoice.id} value={inv.invoice.id}>
                      {inv.invoice.invoiceNumber} - Due: {formatCurrency(inv.invoice.outstandingBalance)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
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

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Payment Method
                </label>
                <select
                  name="paymentMethod"
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                >
                  <option value="bank_transfer">Bank Wire / EFT (10200)</option>
                  <option value="cheque">Account Payee Cheque (10200)</option>
                  <option value="cash">Site Cash (10100)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Cheque / Transaction Ref #
                </label>
                <Input
                  name="referenceNumber"
                  placeholder="e.g. CQ-982341 / BRAC-WIRE-019"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Notes
                </label>
                <Input
                  name="notes"
                  placeholder="e.g. Partial settlement for steel consignment"
                  className="text-xs"
                />
              </div>

              <Button
                type="submit"
                className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs mt-2"
              >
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
