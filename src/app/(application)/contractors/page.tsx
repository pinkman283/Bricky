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
import { HardHat, Plus, ShieldAlert, FileText, CheckCircle2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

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
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Contractors & Certified Milestones
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {contractorsList.length} Contractors
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Subcontract agreements, certified milestone bills, retention money, and advance recovery
          </p>
        </div>
      </div>

      {/* Contracts & Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {contractorsList.map((con) => (
          <Card key={con.id} className="rounded-2xl border border-slate-200/70 bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95 hover:-translate-y-0.5 transition-all duration-200">
            <div className="flex items-center justify-between pb-2">
              <Badge variant="outline" className="font-mono text-[10px]">
                {con.code}
              </Badge>
              <Badge variant="default" dot className="text-[10px] uppercase">
                {con.trade} trade
              </Badge>
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 pt-1">
              {con.name}
            </h3>
            <div className="pt-2 space-y-1 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Contractor:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">{con.contactPerson}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Retention Held:</span>
                <span className="font-mono font-medium text-amber-600 dark:text-amber-400">{formatCurrency(con.totalRetentionWithheld)}</span>
              </div>
              <div className="flex justify-between text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
                <span className="font-semibold text-slate-700 dark:text-slate-200">Balance Due:</span>
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400">{formatCurrency(con.outstandingBalance)}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Certified Bills Registry (2 cols) */}
        <Card className="lg:col-span-2 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <HardHat className="h-4 w-4 text-emerald-500" />
                <span>Certified Contractor Bills</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Certified milestone progress certificates</p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              BDT (৳)
            </span>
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
                  <TableHead className="text-right w-20 text-sky-600">Advance</TableHead>
                  <TableHead className="text-right w-28 font-bold">Net Due</TableHead>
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
                    <TableRow key={row.bill.id} className="group">
                      <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]">
                          {row.bill.billNumber}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(row.bill.billDate)}
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {row.contractor.name}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-slate-700 dark:text-slate-300">
                        {formatCurrency(row.bill.grossAmount)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-amber-600 dark:text-amber-400">
                        -{formatCurrency(row.bill.retentionDeduction)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-sky-600 dark:text-sky-400">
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
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <Plus className="h-4 w-4 text-emerald-500" />
              <span>Certify Milestone Bill</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Dr. Subcontract Work, Cr. Payables, Cr. Retention & Advance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createContractorBillAction} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Agreement
                </label>
                <select
                  name="contractId"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                >
                  {(contractsList as any[]).map((c: any) => (
                    <option key={c.contract.id} value={c.contract.id}>
                      {c.contract.contractNumber} - {c.contractor.name} ({formatCurrency(c.contract.agreedAmount)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Bill / RA Certificate #
                </label>
                <Input
                  name="billNumber"
                  required
                  placeholder="e.g. RA-BILL-01"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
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

              <Button
                type="submit"
                className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs mt-2"
              >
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
