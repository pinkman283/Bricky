import React from 'react';
import { ExpenseRepository } from '@/lib/db/repositories/expense-repository';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { createExpenseAction } from '@/app/actions/construction-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Receipt, Plus, CheckCircle2, DollarSign, Wallet, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { Money } from '@/lib/accounting/decimal-math';
import { getActiveProject } from '@/lib/project/active-project';
import { DeleteExpenseButton } from '@/components/expenses/delete-expense-button';
import { ExportButton } from '@/components/ui/export-button';
import { ReceiptBadge } from '@/components/ui/receipt-badge';
import { FileUploadDropzone } from '@/components/ui/file-upload-dropzone';

export const dynamic = 'force-dynamic';

export default async function ExpensesPage() {
  const [expensesList, projectData, nextExpenseCode] = await Promise.all([
    ExpenseRepository.findAll(),
    getActiveProject(),
    ExpenseRepository.generateNextCode(),
  ]);

  const activeProject = projectData.activeProject;
  const phases = activeProject ? await ProjectRepository.findPhases(activeProject.id) : [];
  const phaseMap = new Map(phases.map((p) => [p.id, p]));

  // Calculate executive KPI metrics
  let totalSpent = Money.from(0);
  let cashSpent = Money.from(0);
  let bankSpent = Money.from(0);
  let postedCount = 0;

  for (const exp of expensesList) {
    const amt = Money.from(exp.totalAmount || 0);
    totalSpent = totalSpent.add(amt);
    if (exp.paymentMethod === 'cash') {
      cashSpent = cashSpent.add(amt);
    } else {
      bankSpent = bankSpent.add(amt);
    }
    if (exp.journalEntryId) {
      postedCount++;
    }
  }

  const exportHeaders = ['Expense #', 'Date', 'Payee / Contractor', 'Category', 'Description', 'Method', 'Total (BDT)', 'Status', 'Has Receipt'];
  const exportRows = expensesList.map((exp) => [
    exp.expenseNumber,
    formatDate(exp.expenseDate),
    exp.payeeName,
    exp.category,
    exp.description,
    exp.paymentMethod,
    exp.totalAmount,
    exp.journalEntryId ? 'Posted' : 'Draft',
    exp.receiptUrl ? 'Yes' : 'No',
  ]);

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white">
              Expenses
            </h1>
            <span className="inline-flex items-center rounded bg-[#7047EB]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 border border-[#EDE9FE] dark:border-[#262442]">
              {expensesList.length} Expenses
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Record, track, and reconcile on-site construction expenditures and petty cash disbursements.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <ExportButton
            filename={`expenses-ledger-${new Date().toISOString().split('T')[0]}`}
            headers={exportHeaders}
            rows={exportRows}
            label="Export Expenses"
          />
        </div>
      </div>

      {/* 4 Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Expenses */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Expenses
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#7047EB]/10 text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 border border-[#EDE9FE] dark:border-[#262442]">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white tabular-nums">
            {formatCurrency(totalSpent.toFixed(2))}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">All recorded site disbursements</p>
        </Card>

        {/* Cash Disbursements */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cash Payments
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white tabular-nums">
            {formatCurrency(cashSpent.toFixed(2))}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Petty cash & on-site vouchers</p>
        </Card>

        {/* Bank & Digital Transfers */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Bank & Digital
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white tabular-nums">
            {formatCurrency(bankSpent.toFixed(2))}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Transfers, cheques & bKash</p>
        </Card>

        {/* Accounting Ledger Status */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Ledger Health
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white tabular-nums">
            {postedCount}/{expensesList.length} Posted
          </p>
          <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
            Double-entry balanced
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expenses Ledger Table (2 cols) */}
        <Card className="lg:col-span-2 rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white flex items-center space-x-2">
                <Receipt className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
                <span>Expense Register</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Chronological ledger of site expenditures</p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              BDT (৳)
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Expense #</TableHead>
                  <TableHead className="w-20">Date</TableHead>
                  <TableHead>Payee / Purpose</TableHead>
                  <TableHead className="w-20">Phase</TableHead>
                  <TableHead className="w-24">Category</TableHead>
                  <TableHead className="w-20">Method</TableHead>
                  <TableHead className="text-right w-28">Amount (৳)</TableHead>
                  <TableHead className="w-20 text-center">Receipt</TableHead>
                  <TableHead className="w-16 text-center">Status</TableHead>
                  <TableHead className="w-14 text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expensesList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-12 text-slate-400 text-xs">
                      No expenses recorded yet. Use the form on the right to log a site expense.
                    </TableCell>
                  </TableRow>
                ) : (
                  expensesList.map((exp) => {
                    const phase = exp.phaseId ? phaseMap.get(exp.phaseId) : null;

                    return (
                      <TableRow
                        key={exp.id}
                        className="group hover:bg-[#FBFBFF] dark:bg-[#161426] dark:hover:bg-white/[0.02] transition-colors"
                      >
                        <TableCell className="font-mono text-xs font-semibold text-[#1C1938] dark:text-white whitespace-nowrap">
                          <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] border border-[#EDE9FE] dark:border-[#222038] dark:border-slate-700/70">
                            {exp.expenseNumber}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                          {formatDate(exp.expenseDate)}
                        </TableCell>
                        <TableCell>
                          <div className="text-xs font-semibold text-[#1C1938] dark:text-white">
                            {exp.payeeName}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate max-w-xs">
                            {exp.description}
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {phase ? (
                            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-700 dark:text-slate-300 border border-[#EDE9FE] dark:border-[#222038] dark:border-slate-700/70">
                              {phase.code}
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider whitespace-nowrap">
                            {exp.category.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs capitalize text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {exp.paymentMethod.replace('_', ' ')}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-bold text-[#1C1938] dark:text-white tabular-nums whitespace-nowrap">
                          {formatCurrency(exp.totalAmount)}
                        </TableCell>
                        <TableCell className="text-center whitespace-nowrap">
                          <ReceiptBadge receiptUrl={exp.receiptUrl} />
                        </TableCell>
                        <TableCell className="text-center whitespace-nowrap">
                          {exp.journalEntryId ? (
                            <Link href="/accounting/journals" title="View posted Journal Entry">
                              <Badge variant="success" dot className="text-[10px] uppercase cursor-pointer">
                                Posted
                              </Badge>
                            </Link>
                          ) : (
                            <Badge variant="secondary" className="text-[10px] uppercase">
                              Draft
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-center w-14 whitespace-nowrap">
                          <div className="flex items-center justify-center">
                            <DeleteExpenseButton
                              expenseId={exp.id}
                              expenseNumber={exp.expenseNumber}
                              payeeName={exp.payeeName}
                              amount={exp.totalAmount}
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

        {/* Record New Expense Form (1 col) */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white flex items-center space-x-2">
              <Plus className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
              <span>Record Expense</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Log an on-site material, labor, or utility cost
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createExpenseAction} className="space-y-3.5">
              <input type="hidden" name="projectId" value={activeProject?.id || ''} />

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Expense Voucher #
                  </label>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-medium">
                    Auto: {nextExpenseCode}
                  </span>
                </div>
                <Input
                  name="expenseNumber"
                  placeholder={`Auto-assigned: ${nextExpenseCode}`}
                  className="text-xs font-mono uppercase"
                  disabled
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Construction Phase
                </label>
                <Select
                  name="phaseId"
                  placeholder="Select Phase (Optional)"
                  options={[
                    { value: '', label: 'General / Overheads (No Phase)' },
                    ...phases.map((ph) => ({
                      value: ph.id,
                      label: `${ph.code} - ${ph.name}`,
                    })),
                  ]}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Expense Category
                </label>
                <Select
                  name="category"
                  defaultValue="material"
                  required
                  options={[
                    { value: 'material', label: 'Material (Small Local Buy)' },
                    { value: 'labor', label: 'Daily Labor Wages' },
                    { value: 'equipment_rental', label: 'Equipment & Machinery Rental' },
                    { value: 'transport', label: 'Site Logistics & Freight' },
                    { value: 'permits_fees', label: 'Permits, Approvals & Government Fees' },
                    { value: 'utilities', label: 'Site Electricity & Water' },
                    { value: 'site_supplies', label: 'General Site Overhead & Security' },
                  ]}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Payee / Vendor Name *
                </label>
                <Input
                  name="payeeName"
                  required
                  placeholder="e.g. Dhaka Hardware & Tools"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Description / Purpose *
                </label>
                <Input
                  name="description"
                  required
                  placeholder="e.g. Binding wire and shuttering nails for 2nd floor"
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Net Amount (৳) *
                  </label>
                  <Input
                    name="amount"
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 15000"
                    className="text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Tax / VAT (৳)
                  </label>
                  <Input
                    name="taxAmount"
                    type="number"
                    step="0.01"
                    defaultValue="0"
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Payment Method
                  </label>
                  <Select
                    name="paymentMethod"
                    defaultValue="cash"
                    options={[
                      { value: 'cash', label: 'Cash' },
                      { value: 'bank_transfer', label: 'Bank Transfer' },
                      { value: 'cheque', label: 'Cheque' },
                      { value: 'mobile_banking', label: 'bKash / Nagad' },
                    ]}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Expense Date
                  </label>
                  <Input name="expenseDate" type="date" className="text-xs" />
                </div>
              </div>

              {/* Receipt / Invoice Voucher Attachment */}
              <FileUploadDropzone name="receiptUrl" folder="receipts" />

              <Button
                type="submit"
                className="w-full h-10 rounded-md bg-[#7047EB] hover:bg-[#5E35DC] text-white font-semibold shadow-md shadow-xs text-xs mt-2 cursor-pointer"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                <span>Save Expense</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
