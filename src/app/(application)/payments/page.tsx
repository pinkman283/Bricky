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
import { Select } from '@/components/ui/select';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  CreditCard,
  Plus,
  ArrowDownRight,
  Landmark,
  Wallet,
  Users,
} from 'lucide-react';
import { Money } from '@/lib/accounting/decimal-math';
import { DeletePaymentButton } from '@/components/payments/delete-payment-button';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams?: Promise<{ supplierId?: string; invoiceId?: string }>;
}

export default async function PaymentsPage({ searchParams }: PageProps) {
  const resolvedParams = searchParams ? await searchParams : {};
  const [paymentsList, suppliersList, invoicesList, nextPaymentCode] = await Promise.all([
    PaymentRepository.findAll(50),
    SupplierRepository.findAll(),
    PurchaseRepository.findAllInvoices(),
    PaymentRepository.generateNextPaymentNumber(),
  ]);

  const unpaidInvoices = (invoicesList as any[]).filter((inv: any) => inv.invoice.status !== 'paid');

  // Pre-fill selection if redirected from purchases
  const defaultSupplierId = resolvedParams.supplierId || '';
  const defaultInvoiceId = resolvedParams.invoiceId || '';
  const targetInvoice = unpaidInvoices.find((inv: any) => inv.invoice.id === defaultInvoiceId);
  const defaultAmount = targetInvoice ? targetInvoice.invoice.outstandingBalance : '';

  // Calculate executive KPI metrics
  let totalDisbursedMoney = Money.from(0);
  let bankDisbursedMoney = Money.from(0);
  let cashDisbursedMoney = Money.from(0);
  const payeesSet = new Set<string>();

  for (const row of paymentsList as any[]) {
    const amt = Money.from(row.payment.totalAmount);
    totalDisbursedMoney = totalDisbursedMoney.add(amt);
    if (row.payment.paymentMethod === 'cash') {
      cashDisbursedMoney = cashDisbursedMoney.add(amt);
    } else {
      bankDisbursedMoney = bankDisbursedMoney.add(amt);
    }
    if (row.payment.payeeName) {
      payeesSet.add(row.payment.payeeName);
    }
  }

  return (
    <AppShell>
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Payments & Disbursements
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {paymentsList.length} Disbursements
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track bank disbursements, cash settlements, and accounts payable clearance.
          </p>
        </div>
      </div>

      {/* Financial Executive Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white/95 dark:bg-[#11131b]/95 border border-slate-200/70 dark:border-slate-800/80 shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Disbursed</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tracking-tight">
              {formatCurrency(totalDisbursedMoney.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Total outflows across all channels</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/95 dark:bg-[#11131b]/95 border border-slate-200/70 dark:border-slate-800/80 shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Bank & Cheque</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Landmark className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 tracking-tight">
              {formatCurrency(bankDisbursedMoney.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Cleared via corporate bank accounts</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/95 dark:bg-[#11131b]/95 border border-slate-200/70 dark:border-slate-800/80 shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Petty & Site Cash</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 tracking-tight">
              {formatCurrency(cashDisbursedMoney.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Direct cash disbursements</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white/95 dark:bg-[#11131b]/95 border border-slate-200/70 dark:border-slate-800/80 shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Payees Settled</span>
            <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 tracking-tight">
              {payeesSet.size} Payees
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Distinct suppliers and contractors</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payments Registry (2 cols) */}
        <Card className="lg:col-span-2 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <CreditCard className="h-4 w-4 text-emerald-500" />
                <span>Payment History</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">All disbursements made to suppliers & vendors</p>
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
                  <TableHead className="text-right w-28">Amount (৳)</TableHead>
                  <TableHead className="w-24">Reference</TableHead>
                  <TableHead className="w-16 text-right pr-4">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentsList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-slate-400 py-8">
                      No payments recorded yet.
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
                      <TableCell className="text-right pr-4">
                        <DeletePaymentButton
                          paymentId={row.payment.id}
                          paymentNumber={row.payment.paymentNumber}
                          payeeName={row.payment.payeeName}
                          amount={row.payment.totalAmount}
                        />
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
              <CreditCard className="h-4 w-4 text-emerald-500" />
              <span>Make Payment</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Record a payment disbursement to a supplier
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createSupplierPaymentAction} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Supplier / Vendor
                </label>
                <Select
                  name="supplierId"
                  required
                  defaultValue={defaultSupplierId}
                  placeholder="Select Vendor / Supplier"
                  options={suppliersList.map((sup) => ({
                    value: sup.id,
                    label: `${sup.name} (Balance: ${formatCurrency(sup.outstandingBalance)})`,
                  }))}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Allocate to Invoice (Optional)
                </label>
                <Select
                  name="invoiceId"
                  defaultValue={defaultInvoiceId}
                  placeholder="General Payment / Advance"
                  options={[
                    { value: '', label: 'General Payment / Advance' },
                    ...(unpaidInvoices as any[]).map((inv: any) => ({
                      value: inv.invoice.id,
                      label: `${inv.invoice.invoiceNumber} - Due: ${formatCurrency(inv.invoice.outstandingBalance)}`,
                    })),
                  ]}
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Payment Amount (৳)
                  </label>
                  {defaultAmount && (
                    <span className="text-[10px] text-emerald-600 font-mono">
                      Due: {formatCurrency(defaultAmount)}
                    </span>
                  )}
                </div>
                <Input
                  name="amount"
                  type="number"
                  step="0.01"
                  required
                  defaultValue={defaultAmount || ''}
                  placeholder="e.g. 150000"
                  className="text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Method
                  </label>
                  <Select
                    name="paymentMethod"
                    defaultValue="bank_transfer"
                    options={[
                      { value: 'bank_transfer', label: 'Bank Transfer' },
                      { value: 'cheque', label: 'Cheque' },
                      { value: 'cash', label: 'Cash' },
                    ]}
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Payment #
                    </label>
                  </div>
                  <Input
                    name="paymentNumber"
                    placeholder={`Auto: ${nextPaymentCode}`}
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Reference / Cheque #
                </label>
                <Input
                  name="referenceNumber"
                  placeholder="e.g. TXN-10293 or CQ-4412"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Notes
                </label>
                <Input
                  name="notes"
                  placeholder="e.g. Payment for material delivery"
                  className="text-xs"
                />
              </div>

              <Button
                type="submit"
                className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs mt-2"
              >
                <ArrowDownRight className="mr-1.5 h-4 w-4" />
                <span>Record Payment</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
