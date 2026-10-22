import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ContractorRepository } from '@/lib/db/repositories/contractor-repository';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { createContractorBillAction } from '@/app/actions/construction-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency, formatDate } from '@/lib/utils';
import { HardHat, Plus, ShieldAlert, FileText, CheckCircle } from 'lucide-react';

export default async function ContractorsPage() {
  const [contractorsList, contractsList, billsList, projectsList] = await Promise.all([
    ContractorRepository.findAll(),
    ContractorRepository.findContracts(),
    ContractorRepository.findBills(),
    ProjectRepository.findAll(),
  ]);

  const activeProject = projectsList[0];

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Trade Contractors, Milestones & Labor
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Subcontract agreements, certified milestone bills, retention money, and advance recovery
          </p>
        </div>
      </div>

      {/* Contracts & Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {contractorsList.map((con) => (
          <Card key={con.id} className="border border-slate-200 dark:border-slate-800">
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="font-mono text-[10px]">
                  {con.code}
                </Badge>
                <Badge variant="default" className="text-[10px] uppercase bg-teal-700">
                  {con.trade} trade
                </Badge>
              </div>
              <CardTitle className="text-sm font-bold pt-1 text-slate-900 dark:text-slate-100">
                {con.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-1 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Contractor:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">{con.contactPerson}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Retention Held:</span>
                <span className="font-mono font-medium text-amber-600">{formatCurrency(con.totalRetentionWithheld)}</span>
              </div>
              <div className="flex justify-between text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
                <span className="font-semibold">Balance Due:</span>
                <span className="font-mono font-bold text-red-600">{formatCurrency(con.outstandingBalance)}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Certified Bills Registry (2 cols) */}
        <Card className="lg:col-span-2 border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div className="flex items-center space-x-2">
              <HardHat className="h-5 w-5 text-teal-600" />
              <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
                Certified Contractor Bills
              </CardTitle>
            </div>
            <span className="text-xs text-slate-500 font-medium">{billsList.length} Bills</span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">Bill #</TableHead>
                  <TableHead className="w-24">Date</TableHead>
                  <TableHead>Contractor</TableHead>
                  <TableHead className="text-right w-24">Gross</TableHead>
                  <TableHead className="text-right w-20 text-amber-600">Retention</TableHead>
                  <TableHead className="text-right w-20 text-blue-600">Advance</TableHead>
                  <TableHead className="text-right w-24 font-bold">Net Due</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {billsList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-slate-400 py-8">
                      No contractor milestone bills certified yet. Use the form on the right.
                    </TableCell>
                  </TableRow>
                ) : (
                  (billsList as any[]).map((row: any) => (
                    <TableRow key={row.bill.id}>
                      <TableCell className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {row.bill.billNumber}
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(row.bill.billDate)}
                      </TableCell>
                      <TableCell className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        {row.contractor.name}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs">
                        {formatCurrency(row.bill.grossAmount)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-amber-600">
                        -{formatCurrency(row.bill.retentionDeduction)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-blue-600">
                        -{formatCurrency(row.bill.advanceDeduction)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(row.bill.netPayable)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Certify Contractor Bill Form (1 col) */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Certify Milestone Bill
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Dr. Subcontract Work, Cr. Payables, Cr. Retention & Advance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createContractorBillAction} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Select Subcontract Agreement
                </label>
                <select
                  name="contractId"
                  required
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {(contractsList as any[]).map((c: any) => (
                    <option key={c.contract.id} value={c.contract.id}>
                      {c.contract.contractNumber} - {c.contractor.name} ({formatCurrency(c.contract.agreedAmount)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Bill / RA Certificate #
                </label>
                <Input
                  name="billNumber"
                  required
                  placeholder="e.g. RA-BILL-01"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Gross Work Certified (৳)
                </label>
                <Input
                  name="grossAmount"
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 500000"
                  className="text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Retention Withheld (5%) (৳)
                  </label>
                  <Input
                    name="retentionAmount"
                    type="number"
                    step="0.01"
                    defaultValue="25000"
                    className="text-xs font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Advance Recovery (৳)
                  </label>
                  <Input
                    name="advanceDeduction"
                    type="number"
                    step="0.01"
                    defaultValue="50000"
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              <Button type="submit" className="w-full bg-teal-700 hover:bg-teal-800 text-xs py-2">
                <Plus className="mr-1.5 h-4 w-4" />
                <span>Certify Bill & Post Ledger</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
