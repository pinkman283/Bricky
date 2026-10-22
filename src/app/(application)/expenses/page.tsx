import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ExpenseRepository } from '@/lib/db/repositories/expense-repository';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { createExpenseAction } from '@/app/actions/construction-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Receipt, Plus, FileText, ArrowRight, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default async function ExpensesPage() {
  const [expensesList, projectsList] = await Promise.all([
    ExpenseRepository.findAll(),
    ProjectRepository.findAll(),
  ]);

  const activeProject = projectsList[0];
  const phases = activeProject ? await ProjectRepository.findPhases(activeProject.id) : [];

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Construction Expense Vouchers
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {expensesList.length} Vouchers
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Direct site disbursements automatically posted to General Ledger accounts
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expenses Ledger Table (2 cols) */}
        <Card className="lg:col-span-2 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <Receipt className="h-4 w-4 text-emerald-500" />
                <span>Disbursement Voucher Register</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Live general ledger linked expenses</p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              BDT (৳)
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">Voucher #</TableHead>
                  <TableHead className="w-24">Date</TableHead>
                  <TableHead>Payee / Description</TableHead>
                  <TableHead className="w-28">Category</TableHead>
                  <TableHead className="w-24">Method</TableHead>
                  <TableHead className="text-right w-28">Total (BDT)</TableHead>
                  <TableHead className="w-20 text-center">GL</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expensesList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-slate-400 py-8">
                      No expense disbursements recorded yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  expensesList.map((exp) => (
                    <TableRow key={exp.id} className="group">
                      <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]">
                          {exp.expenseNumber}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(exp.expenseDate)}
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {exp.payeeName}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate max-w-xs">
                          {exp.description}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                          {exp.category.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs capitalize text-slate-600 dark:text-slate-400">
                        {exp.paymentMethod.replace('_', ' ')}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(exp.totalAmount)}
                      </TableCell>
                      <TableCell className="text-center">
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
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Record New Expense Form (1 col) */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <Plus className="h-4 w-4 text-emerald-500" />
              <span>Record Expense</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Generates Dr. Expense, Cr. Cash/Bank in General Ledger
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createExpenseAction} className="space-y-3.5">
              <input type="hidden" name="projectId" value={activeProject?.id || ''} />

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Construction Phase
                </label>
                <select
                  name="phaseId"
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                >
                  <option value="">Select Phase (Optional)</option>
                  {phases.map((ph) => (
                    <option key={ph.id} value={ph.id}>
                      {ph.code} - {ph.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Expense Category
                </label>
                <select
                  name="category"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                >
                  <option value="material">Material (Small Local Buy)</option>
                  <option value="labor">Daily Labor Wages</option>
                  <option value="equipment_rental">Equipment & Machinery Rental</option>
                  <option value="transport">Site Logistics & Freight</option>
                  <option value="permits_fees">Permits, Approvals & Government Fees</option>
                  <option value="utilities">Site Electricity & Water</option>
                  <option value="site_supplies">General Site Overhead & Security</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Payee / Vendor Name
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
                  Description / Purpose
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
                    Net Amount (৳)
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
                  <select
                    name="paymentMethod"
                    className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                  >
                    <option value="cash">Site Cash (10100)</option>
                    <option value="bank_transfer">Bank Wire (10200)</option>
                    <option value="cheque">Cheque (10200)</option>
                    <option value="mobile_banking">bKash / Nagad</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Disbursement Date
                  </label>
                  <Input name="expenseDate" type="date" className="text-xs" />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs mt-2"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                <span>Post Expense to Ledger</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
