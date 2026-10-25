import React from 'react';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import {
  Calculator,
  AlertCircle,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  Percent,
  Layers,
} from 'lucide-react';
import { Money } from '@/lib/accounting/decimal-math';
import { getActiveProject } from '@/lib/project/active-project';
import { EditBudgetModal } from '@/components/budgets/edit-budget-modal';
import { ExportButton } from '@/components/ui/export-button';

export const dynamic = 'force-dynamic';

export default async function BudgetsPage() {
  const { activeProject } = await getActiveProject();
  const phases = activeProject ? await ProjectRepository.findPhases(activeProject.id) : [];

  // Calculate executive KPI metrics
  let totalPlanned = Money.from(0);
  let totalActual = Money.from(0);
  let overBudgetCount = 0;

  for (const ph of phases) {
    const planned = Money.from(ph.plannedBudget);
    const actual = Money.from(ph.actualCost);
    totalPlanned = totalPlanned.add(planned);
    totalActual = totalActual.add(actual);
    if (actual.sub(planned).isPositive()) {
      overBudgetCount++;
    }
  }

  const totalVariance = totalPlanned.sub(totalActual);
  const isNetOverBudget = totalVariance.isNegative();

  const burnRatePercent = totalPlanned.isPositive()
    ? Math.min(Math.round((totalActual.toNumber() / totalPlanned.toNumber()) * 100), 999)
    : 0;

  const exportHeaders = ['Phase Code', 'Phase Name', 'Planned Budget (BDT)', 'Actual Cost (BDT)', 'Variance (BDT)', 'Burn Rate (%)', 'Status'];
  const exportRows = phases.map((ph) => {
    const planned = Money.from(ph.plannedBudget);
    const actual = Money.from(ph.actualCost);
    const variance = planned.sub(actual);
    const pct = planned.isPositive() ? Math.round((actual.toNumber() / planned.toNumber()) * 100) : 0;
    return [
      ph.code,
      ph.name,
      ph.plannedBudget,
      ph.actualCost,
      variance.toDbPrecision(),
      `${pct}%`,
      ph.status,
    ];
  });

  return (
    <>
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white">
              Budgets & Variance
            </h1>
            <span className="inline-flex items-center rounded bg-[#7047EB]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 border border-[#EDE9FE] dark:border-[#262442]">
              {phases.length} Phases
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Compare planned allocations against realized actual expenditures per project phase.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <ExportButton
            filename={`project-budgets-${new Date().toISOString().split('T')[0]}`}
            headers={exportHeaders}
            rows={exportRows}
            label="Export Variance"
          />
        </div>
      </div>

      {/* Financial Executive Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-md bg-white dark:bg-[#131221] border border-[#EDE9FE] dark:border-[#222038] shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Planned Budget</span>
            <div className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
              <Calculator className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-[#1C1938] dark:text-white tracking-tight">
              {formatCurrency(totalPlanned.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Approved phase allocations</p>
          </div>
        </div>

        <div className="p-4 rounded-md bg-white dark:bg-[#131221] border border-[#EDE9FE] dark:border-[#222038] shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Actual Realized Cost</span>
            <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tracking-tight">
              {formatCurrency(totalActual.toFixed(2))}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Direct materials & site expenses</p>
          </div>
        </div>

        <div
          className={`p-4 rounded-md bg-white dark:bg-[#131221] border shadow-xs backdrop-blur-md space-y-2 ${
            isNetOverBudget
              ? 'border-rose-200/70 dark:border-rose-900/40'
              : 'border-[#EDE9FE] dark:border-[#222038]'
          }`}
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span
              className={`text-[11px] font-semibold uppercase tracking-wider ${
                isNetOverBudget ? 'text-rose-600 dark:text-rose-400' : ''
              }`}
            >
              {isNetOverBudget ? 'Net Overrun' : 'Remaining Variance'}
            </span>
            <div
              className={`p-1.5 rounded-md ${
                isNetOverBudget
                  ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {isNetOverBudget ? <AlertCircle className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
            </div>
          </div>
          <div>
            <div
              className={`text-xl font-bold font-mono tracking-tight ${
                isNetOverBudget
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {isNetOverBudget
                ? `-${formatCurrency(totalVariance.mul(-1).toFixed(2))}`
                : `+${formatCurrency(totalVariance.toFixed(2))}`}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {isNetOverBudget ? 'Budget deficit across project' : 'Unspent available buffer'}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-md bg-white dark:bg-[#131221] border border-[#EDE9FE] dark:border-[#222038] shadow-xs backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Burn Rate</span>
            <div className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
              <Percent className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline space-x-2">
              <span className="text-xl font-bold font-mono text-[#1C1938] dark:text-white tracking-tight">
                {burnRatePercent}%
              </span>
              <span className="text-[11px] font-semibold text-slate-400">
                ({phases.length - overBudgetCount} on track)
              </span>
            </div>
            <div className="mt-2 w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  burnRatePercent > 100
                    ? 'bg-rose-500'
                    : burnRatePercent > 80
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(burnRatePercent, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Budget Analysis Card */}
      <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
        <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-[#EDE9FE] dark:border-[#222038]">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white flex items-center space-x-2">
              <Calculator className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
              <span>{activeProject?.name || 'Project'} Budget Overview</span>
            </CardTitle>
            <p className="text-[11px] text-slate-500">
              Phase-by-phase planned vs actual cost comparison and variance utilization
            </p>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            BDT (৳)
          </span>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12 text-center">#</TableHead>
                <TableHead className="w-24">Phase Code</TableHead>
                <TableHead>Phase Name</TableHead>
                <TableHead className="text-right w-32">Planned Budget</TableHead>
                <TableHead className="text-right w-32">Actual Spent</TableHead>
                <TableHead className="text-right w-32">Difference</TableHead>
                <TableHead className="w-36">Utilization</TableHead>
                <TableHead className="w-24 text-center">Status</TableHead>
                <TableHead className="w-20 text-right pr-4">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {phases.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-slate-400 py-10">
                    No construction phases configured for this project.
                  </TableCell>
                </TableRow>
              ) : (
                phases.map((ph) => {
                  const planned = Money.from(ph.plannedBudget);
                  const actual = Money.from(ph.actualCost);
                  const variance = planned.sub(actual);
                  const isOverBudget = variance.isNegative();

                  const percentUsed = planned.isPositive()
                    ? Math.round((actual.toNumber() / planned.toNumber()) * 100)
                    : 0;

                  return (
                    <TableRow key={ph.id} className="group">
                      <TableCell className="text-center font-mono text-xs text-slate-400">
                        {ph.sequenceOrder}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-semibold text-[#1C1938] dark:text-white">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px]">
                          {ph.code}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-[#1C1938] dark:text-white">
                        {ph.name}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-slate-500">
                        {formatCurrency(ph.plannedBudget)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(ph.actualCost)}
                      </TableCell>
                      <TableCell
                        className={`text-right font-mono text-xs font-bold ${
                          isOverBudget
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {isOverBudget
                          ? `-${formatCurrency(variance.mul(-1).toFixed(2))}`
                          : `+${formatCurrency(variance.toFixed(2))}`}
                      </TableCell>
                      <TableCell className="align-middle">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-mono">
                            <span
                              className={`font-semibold ${
                                isOverBudget
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : percentUsed > 80
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {percentUsed}%
                            </span>
                            <span className="text-slate-400">
                              {isOverBudget ? 'Exceeded' : 'Allocated'}
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                isOverBudget
                                  ? 'bg-rose-500'
                                  : percentUsed > 80
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${Math.min(percentUsed, 100)}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={
                            ph.status === 'in_progress'
                              ? 'warning'
                              : ph.status === 'completed'
                              ? 'success'
                              : 'secondary'
                          }
                          dot
                          className="text-[10px] uppercase tracking-wider"
                        >
                          {ph.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-4">
                        <EditBudgetModal
                          phaseId={ph.id}
                          phaseCode={ph.code}
                          phaseName={ph.name}
                          currentBudget={ph.plannedBudget}
                          actualSpent={ph.actualCost}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
