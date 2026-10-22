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
import { Receipt, Plus, FileText, ArrowUpRight } from 'lucide-react';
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
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Construction Expenses & Cost Control
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Direct site disbursements automatically posted to General Ledger
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expenses Ledger Table (2 cols) */}
        <Card className="lg:col-span-2 border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div className="flex items-center space-x-2">
              <Receipt className="h-5 w-5 text-teal-600" />
              <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
                Disbursement Vouchers
              </CardTitle>
            </div>
            <span className="text-xs text-slate-500 font-medium">{expensesList.length} Records</span>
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
                  <TableHead className="w-16 text-center">GL</TableHead>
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
                    <TableRow key={exp.id}>
                      <TableCell className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {exp.expenseNumber}
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(exp.expenseDate)}
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                          {exp.payeeName}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate max-w-xs">
                          {exp.description}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] uppercase font-mono">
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
                            <Badge variant="success" className="text-[9px] uppercase cursor-pointer">
                              Posted
                            </Badge>
                          </Link>
                        ) : (
                          <Badge variant="secondary" className="text-[9px] uppercase">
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
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Record Direct Expense
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Generates Dr. Expense, Cr. Cash/Bank in General Ledger
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createExpenseAction} className="space-y-4">
              <input type="hidden" name="projectId" value={activeProject?.id || ''} />

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Construction Phase
                </label>
                <select
                  name="phaseId"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">Select Phase (Optional)</option>
                  {phases.map((ph) => (
                    <option key={ph.id} value={ph.id}>
                      {ph.code} - {ph.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Expense Category
                </label>
                <select
                  name="category"
                  required
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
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

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Payee / Vendor Name
                </label>
                <Input
                  name="payeeName"
                  required
                  placeholder="e.g. Dhaka Hardware & Tools"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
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
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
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
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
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
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Payment Method
                  </label>
                  <select
                    name="paymentMethod"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="cash">Site Cash (1010)</option>
                    <option value="bank_transfer">Bank Wire (1020)</option>
                    <option value="cheque">Cheque (1020)</option>
                    <option value="mobile_banking">bKash / Nagad</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Disbursement Date
                  </label>
                  <Input name="expenseDate" type="date" className="text-xs" />
                </div>
              </div>

              <Button type="submit" className="w-full bg-teal-700 hover:bg-teal-800 text-xs py-2">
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
