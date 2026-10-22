import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { Calculator, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Money } from '@/lib/accounting/decimal-math';

export const dynamic = 'force-dynamic';

export default async function BudgetsPage() {
  const projects = await ProjectRepository.findAll();
  const activeProject = projects[0];
  const phases = activeProject ? await ProjectRepository.findPhases(activeProject.id) : [];

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Phase Budgets & Cost Variances
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              12 Phases
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Planned expenditure benchmarks vs actual certified costs across 12 lifecycle phases
          </p>
        </div>
      </div>

      <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
        <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <Calculator className="h-4 w-4 text-emerald-500" />
              <span>{activeProject?.name || 'Project'} - Budget Variance Schedule</span>
            </CardTitle>
            <p className="text-[11px] text-slate-500">Benchmark monitoring across all structural phases</p>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            BDT (৳)
          </span>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14 text-center">#</TableHead>
                <TableHead className="w-24">Phase Code</TableHead>
                <TableHead>Phase Name</TableHead>
                <TableHead className="text-right w-36">Planned Budget</TableHead>
                <TableHead className="text-right w-36">Actual Incurred</TableHead>
                <TableHead className="text-right w-36">Net Variance</TableHead>
                <TableHead className="w-28 text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {phases.map((ph) => {
                const planned = Money.from(ph.plannedBudget);
                const actual = Money.from(ph.actualCost);
                const variance = planned.sub(actual);
                const isOverBudget = variance.isNegative();

                return (
                  <TableRow key={ph.id} className="group">
                    <TableCell className="text-center font-mono text-xs text-slate-400">
                      {ph.sequenceOrder}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px]">
                        {ph.code}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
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
                        isOverBudget ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {isOverBudget ? `-${formatCurrency(variance.mul(-1).toFixed(2))}` : `+${formatCurrency(variance.toFixed(2))}`}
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
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
