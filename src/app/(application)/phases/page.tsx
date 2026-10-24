import React from 'react';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { getActiveProject } from '@/lib/project/active-project';
import { createPhaseAction, updatePhaseStatusAction } from '@/app/actions/construction-actions';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn, formatCurrency } from '@/lib/utils';
import { Money } from '@/lib/accounting/decimal-math';
import {
  Layers,
  Building2,
  CheckCircle2,
  Clock,
  TrendingDown,
  AlertCircle,
  ArrowRight,
  Plus,
  PlayCircle,
  Check,
  RotateCcw,
} from 'lucide-react';
import Link from 'next/link';
import { DeletePhaseButton } from '@/components/phases/delete-phase-button';

export const dynamic = 'force-dynamic';

interface PhasesPageProps {
  searchParams?: Promise<{ projectId?: string }>;
}

export default async function PhasesPage({ searchParams }: PhasesPageProps) {
  const resolvedParams = searchParams ? await searchParams : undefined;
  const { activeProject: defaultActive, allProjects } = await getActiveProject();

  const activeProject = resolvedParams?.projectId
    ? allProjects.find((p) => p.id === resolvedParams.projectId) || defaultActive
    : defaultActive;

  const phases = activeProject ? await ProjectRepository.findPhases(activeProject.id) : [];

  // Financial aggregates across all phases
  let totalPlannedBudget = Money.from(0);
  let totalActualSpend = Money.from(0);
  let inProgressCount = 0;
  let completedCount = 0;
  let pendingCount = 0;

  for (const phase of phases) {
    const planned = Money.from(phase.plannedBudget || 0);
    const actual = Money.from(phase.actualCost || 0);
    totalPlannedBudget = totalPlannedBudget.add(planned);
    totalActualSpend = totalActualSpend.add(actual);

    if (phase.status === 'completed') completedCount++;
    else if (phase.status === 'in_progress') inProgressCount++;
    else pendingCount++;
  }

  // If phases have 0 planned budget in sample data, fall back to active project's budget
  if (totalPlannedBudget.isZero() && activeProject) {
    totalPlannedBudget = Money.from(activeProject.totalBudget);
  }

  const remainingBudget = totalPlannedBudget.sub(totalActualSpend);
  const completionPercentage = phases.length > 0
    ? Math.round(((completedCount + inProgressCount * 0.5) / phases.length) * 100)
    : 0;

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white">
              Phases
            </h1>
            <span className="inline-flex items-center rounded bg-[#7047EB]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 border border-[#EDE9FE] dark:border-[#262442]">
              {phases.length} Phases
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track project phases, budgets, and actual costs.
          </p>
        </div>

        {/* Project Context & Switcher Link */}
        {activeProject && (
          <div className="flex items-center space-x-2">
            <Link
              href="/projects"
              className="inline-flex items-center space-x-2 rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-slate-900 dark:border-[#222038] dark:bg-[#131221] dark:text-slate-200 transition-colors"
            >
              <Building2 className="h-3.5 w-3.5 text-[#7047EB] dark:text-[#7C55F8]" />
              <span>{activeProject.name}</span>
              <ArrowRight className="h-3 w-3 text-slate-400" />
            </Link>
          </div>
        )}
      </div>

      {/* 4 Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Planned Phased Budget */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 p-5 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Budget
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#7047EB]/10 text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 border border-[#EDE9FE] dark:border-[#262442]">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white tabular-nums">
            {formatCurrency(totalPlannedBudget.toFixed(2))}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Planned budget
          </p>
        </Card>

        {/* Actual Spend */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 p-5 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Spent
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <TrendingDown className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white tabular-nums">
            {formatCurrency(totalActualSpend.toFixed(2))}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Actual expenses to date
          </p>
        </Card>

        {/* Remaining Phase Budget */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 p-5 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Remaining
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white tabular-nums">
            {formatCurrency(remainingBudget.toFixed(2))}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Remaining balance
          </p>
        </Card>

        {/* Milestone Execution Status */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 p-5 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Progress ({completionPercentage}%)
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white tabular-nums">
              {completedCount}
            </span>
            <span className="text-xs font-medium text-emerald-600">Done</span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-lg font-semibold text-amber-600 tabular-nums">
              {inProgressCount}
            </span>
            <span className="text-xs text-amber-600">Active</span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-sm font-semibold text-slate-500 tabular-nums">
              {pendingCount}
            </span>
            <span className="text-xs text-slate-500">Pending</span>
          </div>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
              style={{
                width: `${completionPercentage}%`,
              }}
            />
          </div>
        </Card>
      </div>

      {/* Main Grid: Phase Table (2 cols) & Add Milestone (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Phases Table */}
        <Card className="lg:col-span-2 rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221] overflow-hidden">
          <CardHeader className="pb-4 border-b border-[#EDE9FE] dark:border-[#201E35]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <CardTitle className="text-base font-bold text-[#1C1938] dark:text-white flex items-center space-x-2">
                  <Layers className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
                  <span>{activeProject?.name || 'Project'} Phases</span>
                </CardTitle>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Track and update the status of each project phase
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 border border-[#7047EB]/20 whitespace-nowrap">
                  {completedCount} / {phases.length} Completed
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-mono font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-[#EDE9FE] dark:border-[#222038] dark:border-slate-700/80 whitespace-nowrap">
                  {activeProject?.code || 'PRJ'}
                </span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-[#EDE9FE] dark:border-[#222038] bg-slate-50/70 dark:bg-slate-900/40 hover:bg-transparent">
                    <TableHead className="w-10 text-center font-bold text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">#</TableHead>
                    <TableHead className="w-24 font-bold text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Code</TableHead>
                    <TableHead className="font-bold text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Phase Name</TableHead>
                    <TableHead className="w-32 text-right font-bold text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Budget</TableHead>
                    <TableHead className="w-32 text-right font-bold text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Spent</TableHead>
                    <TableHead className="w-32 text-center font-bold text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</TableHead>
                    <TableHead className="w-36 text-center font-bold text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {phases.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12 text-slate-400 text-xs">
                        No phases created yet. Add a phase using the form on the right.
                      </TableCell>
                    </TableRow>
                  ) : (
                    phases.map((phase) => {
                      const actual = Money.from(phase.actualCost || 0);

                      return (
                        <TableRow
                          key={phase.id}
                          className="border-b border-[#EDE9FE] dark:border-[#201E35] hover:bg-[#FBFBFF] dark:bg-[#161426] dark:hover:bg-white/[0.02] transition-colors"
                        >
                          {/* Sequence Number */}
                          <TableCell className="text-center font-mono text-xs font-semibold text-slate-400 w-10">
                            {phase.sequenceOrder}
                          </TableCell>

                          {/* Phase Code: Non-breaking */}
                          <TableCell className="w-24 whitespace-nowrap">
                            <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-mono font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-[#EDE9FE] dark:border-[#222038] dark:border-slate-700/70 whitespace-nowrap">
                              {phase.code}
                            </span>
                          </TableCell>

                          {/* Phase Name */}
                          <TableCell>
                            <span className="font-semibold text-xs text-[#1C1938] dark:text-white">
                              {phase.name}
                            </span>
                          </TableCell>

                          {/* Planned Budget: Non-breaking currency */}
                          <TableCell className="w-32 text-right font-mono font-semibold text-xs text-[#1C1938] dark:text-white tabular-nums whitespace-nowrap">
                            {formatCurrency(phase.plannedBudget)}
                          </TableCell>

                          {/* Actual Spend: Muted if 0, emerald if > 0 */}
                          <TableCell className="w-32 text-right whitespace-nowrap font-mono font-semibold text-xs tabular-nums">
                            {Number(phase.actualCost || 0) > 0 ? (
                              <span className="text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(phase.actualCost)}
                              </span>
                            ) : (
                              <span className="text-slate-400 dark:text-slate-500">
                                {formatCurrency(0)}
                              </span>
                            )}
                          </TableCell>

                          {/* Status: Sleek badge with non-wrapping pill */}
                          <TableCell className="w-32 text-center whitespace-nowrap">
                            <span
                              className={cn(
                                'inline-flex items-center rounded px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0 border',
                                phase.status === 'completed' && 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-[#7047EB]/20',
                                phase.status === 'in_progress' && 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
                                phase.status === 'pending' && 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-[#EDE9FE] dark:border-[#222038] dark:border-slate-700/80'
                              )}
                            >
                              <span
                                className={cn(
                                  'h-1.5 w-1.5 rounded-full mr-1.5 shrink-0',
                                  phase.status === 'completed' && 'bg-emerald-500',
                                  phase.status === 'in_progress' && 'bg-amber-500 animate-pulse',
                                  phase.status === 'pending' && 'bg-slate-400'
                                )}
                              />
                              <span>{phase.status === 'in_progress' ? 'In Progress' : phase.status.replace('_', ' ')}</span>
                            </span>
                          </TableCell>

                          {/* Actions: Clean tactile controls with labels and Delete button */}
                          <TableCell className="w-36 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center space-x-1.5">
                              {phase.status === 'pending' && (
                                <form action={updatePhaseStatusAction}>
                                  <input type="hidden" name="phaseId" value={phase.id} />
                                  <input type="hidden" name="status" value="in_progress" />
                                  <button
                                    type="submit"
                                    title="Start Phase"
                                    className="inline-flex items-center space-x-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 active:scale-95 transition-all cursor-pointer"
                                  >
                                    <PlayCircle className="h-3 w-3" />
                                    <span>Start</span>
                                  </button>
                                </form>
                              )}

                              {phase.status === 'in_progress' && (
                                <>
                                  <form action={updatePhaseStatusAction}>
                                    <input type="hidden" name="phaseId" value={phase.id} />
                                    <input type="hidden" name="status" value="completed" />
                                    <button
                                      type="submit"
                                      title="Mark Complete"
                                      className="inline-flex items-center space-x-1 rounded-md border border-[#7047EB]/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 active:scale-95 transition-all cursor-pointer"
                                    >
                                      <Check className="h-3 w-3 stroke-[2.5]" />
                                      <span>Done</span>
                                    </button>
                                  </form>
                                  <form action={updatePhaseStatusAction}>
                                    <input type="hidden" name="phaseId" value={phase.id} />
                                    <input type="hidden" name="status" value="pending" />
                                    <button
                                      type="submit"
                                      title="Reset to Pending"
                                      className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                                    >
                                      <RotateCcw className="h-3 w-3" />
                                    </button>
                                  </form>
                                </>
                              )}

                              {phase.status === 'completed' && (
                                <div className="flex items-center justify-center space-x-2">
                                  <span className="inline-flex items-center space-x-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                    <span>Done</span>
                                  </span>
                                  <form action={updatePhaseStatusAction}>
                                    <input type="hidden" name="phaseId" value={phase.id} />
                                    <input type="hidden" name="status" value="in_progress" />
                                    <button
                                      type="submit"
                                      title="Reopen Phase"
                                      className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                                    >
                                      <RotateCcw className="h-3 w-3" />
                                    </button>
                                  </form>
                                </div>
                              )}

                              {/* Delete Phase Button */}
                              <div className="border-l border-[#EDE9FE] dark:border-[#222038] pl-1.5 ml-0.5">
                                <DeletePhaseButton phaseId={phase.id} phaseName={phase.name} />
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Add Phase Form */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221] h-fit">
          <CardHeader className="pb-3 border-b border-[#EDE9FE] dark:border-[#201E35]">
            <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white flex items-center space-x-2">
              <Plus className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
              <span>Add Phase</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Add a new phase to this project
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {activeProject ? (
              <form action={createPhaseAction} className="space-y-3.5">
                <input type="hidden" name="projectId" value={activeProject.id} />

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Phase Name
                  </label>
                  <Input
                    name="name"
                    required
                    placeholder="e.g. Boundary Wall, Landscaping, Finishing"
                    className="text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Code
                    </label>
                    <Input
                      name="code"
                      placeholder={`PH-${String(phases.length + 1).padStart(2, '0')}`}
                      className="text-xs font-mono uppercase"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Sequence #
                    </label>
                    <Input
                      name="sequenceOrder"
                      type="number"
                      defaultValue={phases.length + 1}
                      className="text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Planned Budget (৳)
                  </label>
                  <Input
                    name="plannedBudget"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="text-xs font-mono"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full h-10 rounded-md bg-[#7047EB] hover:bg-[#5E35DC] text-white font-semibold shadow-md shadow-xs text-xs mt-2"
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  <span>Add Phase</span>
                </Button>
              </form>
            ) : (
              <div className="py-6 text-center text-xs text-slate-400">
                Please select or create an active project first.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
