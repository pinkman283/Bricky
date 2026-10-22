import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { Calculator, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Money } from '@/lib/accounting/decimal-math';

export default async function BudgetsPage() {
  const projects = await ProjectRepository.findAll();
  const activeProject = projects[0];
  const phases = activeProject ? await ProjectRepository.findPhases(activeProject.id) : [];

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Phase Budgets & Variance Analysis
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Planned expenditure benchmarks vs actual certified costs across 12 lifecycle phases
          </p>
        </div>
      </div>

      <Card className="border border-slate-200 dark:border-slate-800">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calculator className="h-5 w-5 text-teal-600" />
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              {activeProject?.name || 'Project'} - Budget Variance Schedule
            </CardTitle>
          </div>
          <span className="text-xs text-slate-500 font-medium">12 Structural Phases</span>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 text-center">Seq</TableHead>
                <TableHead className="w-24">Phase Code</TableHead>
                <TableHead>Phase Name</TableHead>
                <TableHead className="text-right w-36">Planned Budget</TableHead>
                <TableHead className="text-right w-36">Actual Cost</TableHead>
                <TableHead className="text-right w-36">Variance</TableHead>
                <TableHead className="w-24 text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {phases.map((ph) => {
                const planned = Money.from(ph.plannedBudget);
                const actual = Money.from(ph.actualCost);
                const variance = planned.sub(actual);
                const isOverBudget = variance.isNegative();

                return (
                  <TableRow key={ph.id}>
                    <TableCell className="text-center font-mono text-xs text-slate-500">
                      {ph.sequenceOrder}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {ph.code}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {ph.name}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs">
                      {formatCurrency(ph.plannedBudget)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                      {formatCurrency(ph.actualCost)}
                    </TableCell>
                    <TableCell
                      className={`text-right font-mono text-xs font-bold ${
                        isOverBudget ? 'text-red-600' : 'text-emerald-600'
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
                        className="text-[10px] uppercase"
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
