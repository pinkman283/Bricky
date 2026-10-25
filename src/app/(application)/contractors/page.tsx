import React from 'react';
import { ContractorRepository } from '@/lib/db/repositories/contractor-repository';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { HardHat, ShieldCheck, Wallet, Calculator } from 'lucide-react';
import { NewContractorModal } from '@/components/contractors/new-contractor-modal';
import { DeleteContractorButton } from '@/components/contractors/delete-contractor-button';
import { ContractorSidePanel } from '@/components/contractors/contractor-side-panel';
import { ExportButton } from '@/components/ui/export-button';
import { Money } from '@/lib/accounting/decimal-math';

export const dynamic = 'force-dynamic';

export default async function ContractorsPage() {
  const [contractorsList, contractsList, billsList, projectsList, nextContractorCode] = await Promise.all([
    ContractorRepository.findAll(),
    ContractorRepository.findContracts(),
    ContractorRepository.findBills(),
    ProjectRepository.findAll(),
    ContractorRepository.generateNextCode(),
  ]);

  let totalRetention = Money.from(0);
  let totalOutstanding = Money.from(0);
  for (const con of contractorsList) {
    totalRetention = totalRetention.add(con.totalRetentionWithheld);
    totalOutstanding = totalOutstanding.add(con.outstandingBalance);
  }

  let totalGross = Money.from(0);
  let totalAdvances = Money.from(0);
  for (const row of billsList as any[]) {
    totalGross = totalGross.add(row.bill.grossAmount);
    totalAdvances = totalAdvances.add(row.bill.advanceDeduction);
  }

  const exportHeaders = ['Bill #', 'Date', 'Contractor', 'Gross Amount (BDT)', 'Retention Deduction (BDT)', 'Advance Deduction (BDT)', 'Net Payable (BDT)'];
  const exportRows = (billsList as any[]).map((row: any) => [
    row.bill.billNumber,
    formatDate(row.bill.billDate),
    row.contractor.name,
    row.bill.grossAmount,
    row.bill.retentionDeduction,
    row.bill.advanceDeduction,
    row.bill.netPayable,
  ]);

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white">
              Contractors
            </h1>
            <span className="inline-flex items-center rounded bg-[#7047EB]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 border border-[#EDE9FE] dark:border-[#262442]">
              {contractorsList.length} Contractors
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage trade contractors, retention funds, progress billing, and subcontractor certifications.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          <ExportButton
            filename={`contractor-bills-retention-${new Date().toISOString().split('T')[0]}`}
            headers={exportHeaders}
            rows={exportRows}
            label="Export Bills"
          />
          <NewContractorModal
            nextCode={nextContractorCode}
            projects={projectsList}
            variant="button"
          />
        </div>
      </div>

      {/* Retention & Subcontractor Executive Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-md bg-white dark:bg-[#131221] border border-[#EDE9FE] dark:border-[#222038] shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Retention Withheld</span>
            <div className="p-1.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-amber-600 dark:text-amber-400 tracking-tight tabular-nums">
              {formatCurrency(totalRetention.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Defect liability safety reserve</p>
          </div>
        </div>

        <div className="p-4 rounded-md bg-white dark:bg-[#131221] border border-[#EDE9FE] dark:border-[#222038] shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Gross Certified</span>
            <div className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
              <Calculator className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-[#1C1938] dark:text-white tracking-tight tabular-nums">
              {formatCurrency(totalGross.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Total trade progress work billed</p>
          </div>
        </div>

        <div className="p-4 rounded-md bg-white dark:bg-[#131221] border border-[#EDE9FE] dark:border-[#222038] shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Advances Recovered</span>
            <div className="p-1.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-sky-600 dark:text-sky-400 tracking-tight tabular-nums">
              {formatCurrency(totalAdvances.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Mobilization advance recoupment</p>
          </div>
        </div>

        <div className="p-4 rounded-md bg-white dark:bg-[#131221] border border-[#EDE9FE] dark:border-[#222038] shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Outstanding Net Due</span>
            <div className="p-1.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <HardHat className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-rose-600 dark:text-rose-400 tracking-tight tabular-nums">
              {formatCurrency(totalOutstanding.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Current subcontractor payables</p>
          </div>
        </div>
      </div>

      {/* Contractor Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {contractorsList.map((con) => (
          <Card
            key={con.id}
            className="group relative rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221] hover:-translate-y-0.5 hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-center justify-between pb-2">
              <Badge variant="outline" className="font-mono text-[10px]">
                {con.code}
              </Badge>
              <div className="flex items-center space-x-1.5">
                <Badge variant="default" dot className="text-[10px] uppercase font-mono tracking-wider">
                  {con.trade} trade
                </Badge>
                <DeleteContractorButton contractorId={con.id} contractorName={con.name} />
              </div>
            </div>

            <h3 className="text-sm font-bold text-[#1C1938] dark:text-white pt-1 line-clamp-1">
              {con.name}
            </h3>

            <div className="pt-2.5 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Contact:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {con.contactPerson || '-'}
                </span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Retention Held:</span>
                <span className="font-mono font-medium text-amber-600 dark:text-amber-400">
                  {formatCurrency(con.totalRetentionWithheld)}
                </span>
              </div>
              <div className="flex justify-between text-slate-500 pt-1.5 border-t border-[#EDE9FE] dark:border-[#222038]">
                <span className="font-semibold text-slate-700 dark:text-slate-200">Balance:</span>
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                  {formatCurrency(con.outstandingBalance)}
                </span>
              </div>
            </div>
          </Card>
        ))}

        {/* Add New Contractor Dashed Card */}
        <NewContractorModal
          nextCode={nextContractorCode}
          projects={projectsList}
          variant="card"
        />
      </div>

      {/* Main Content: Left Bills Table, Right Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contractor Bills Table (2 cols) */}
        <Card className="lg:col-span-2 rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white flex items-center space-x-2">
                <HardHat className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
                <span>Contractor Bills</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">All bills submitted by trade contractors</p>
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
                  <TableHead className="text-right w-24 text-amber-600">Retention</TableHead>
                  <TableHead className="text-right w-24 text-sky-600">Advance</TableHead>
                  <TableHead className="text-right w-28 font-bold">Net Due</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {billsList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-slate-400 py-12 text-xs">
                      No contractor bills recorded yet. Use the panel on the right to record a bill.
                    </TableCell>
                  </TableRow>
                ) : (
                  (billsList as any[]).map((row: any) => (
                    <TableRow key={row.bill.id} className="group hover:bg-[#FBFBFF] dark:bg-[#161426] dark:hover:bg-white/[0.02] transition-colors">
                      <TableCell className="font-mono text-xs font-semibold text-[#1C1938] dark:text-white whitespace-nowrap">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] border border-[#EDE9FE] dark:border-[#222038] dark:border-slate-700/70">
                          {row.bill.billNumber}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(row.bill.billDate)}
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-[#1C1938] dark:text-white">
                        {row.contractor.name}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                        {formatCurrency(row.bill.grossAmount)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums whitespace-nowrap">
                        -{formatCurrency(row.bill.retentionDeduction)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 tabular-nums whitespace-nowrap">
                        -{formatCurrency(row.bill.advanceDeduction)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-[#1C1938] dark:text-white tabular-nums whitespace-nowrap">
                        {formatCurrency(row.bill.netPayable)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Tabbed Side Panel (1 col) */}
        <ContractorSidePanel
          contractsList={contractsList}
          projectsList={projectsList}
          nextContractorCode={nextContractorCode}
        />
      </div>
    </>
  );
}
