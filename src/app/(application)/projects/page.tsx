import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ProjectRepository, type ProjectWithStats } from '@/lib/db/repositories/project-repository';
import { getActiveProject } from '@/lib/project/active-project';
import { setActiveProjectAction } from '@/app/actions/project-actions';
import { deleteProjectAction } from '@/app/actions/construction-actions';
import { NewProjectModal } from '@/components/projects/new-project-modal';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Money } from '@/lib/accounting/decimal-math';
import {
  Building2,
  Calendar,
  MapPin,
  Layers,
  CheckCircle2,
  ArrowRight,
  Home,
  SlidersHorizontal,
  Check,
  TrendingUp,
  Receipt,
  Trash2,
  FolderGit2,
} from 'lucide-react';
import Link from 'next/link';

export default async function ProjectsPage() {
  const [{ activeProject }, projectsWithStats] = await Promise.all([
    getActiveProject(),
    ProjectRepository.findAllWithStats(),
  ]);

  // Aggregate stats across all projects
  let cumulativeBudget = Money.from(0);
  let cumulativeSpend = Money.from(0);
  let totalMilestonesCount = 0;

  for (const p of projectsWithStats) {
    cumulativeBudget = cumulativeBudget.add(Money.from(p.totalBudget));
    cumulativeSpend = cumulativeSpend.add(Money.from(p.actualCost));
    totalMilestonesCount += p.phaseCount;
  }

  const getProjectScale = (name: string, budgetStr?: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('villa') || lower.includes('residence') || lower.includes('house') || lower.includes('home') || lower.includes('bari')) {
      return { label: 'Single Building / Villa', style: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' };
    }
    if (lower.includes('renovation') || lower.includes('interior') || lower.includes('fit-out')) {
      return { label: 'Renovation / Fit-Out', style: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20' };
    }
    const budgetNum = Number(budgetStr || 0);
    if (budgetNum > 20000000) {
      return { label: 'Commercial Complex', style: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' };
    }
    return { label: 'Residential Construction', style: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' };
  };

  return (
    <AppShell>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Projects
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {projectsWithStats.length} Projects Total
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage and switch between your construction projects.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <Link
            href="/phases"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-200 transition-colors"
          >
            <Layers className="mr-1.5 h-3.5 w-3.5 text-emerald-500" />
            <span>Phases</span>
          </Link>
          <NewProjectModal />
        </div>
      </div>

      {/* 4 Metric Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Projects */}
        <Card className="rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-xs backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0e111a]/95">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Projects
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <FolderGit2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums">
            {projectsWithStats.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            All registered projects
          </p>
        </Card>

        {/* Combined Budget */}
        <Card className="rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-xs backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0e111a]/95">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Budget
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums truncate">
            {formatCurrency(cumulativeBudget.toFixed(2))}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Combined budget across all projects
          </p>
        </Card>

        {/* Total Milestones */}
        <Card className="rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-xs backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0e111a]/95">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Phases
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 tabular-nums">
            {totalMilestonesCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Across all active projects
          </p>
        </Card>

        {/* Active Workspace */}
        <Card className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.03] p-5 shadow-xs backdrop-blur-md dark:border-emerald-500/20 dark:bg-emerald-950/10">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Current Project
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate">
            {activeProject ? activeProject.name : 'None Selected'}
          </p>
          <p className="mt-1 text-[11px] text-emerald-600/90 dark:text-emerald-400/90 font-mono">
            {activeProject ? activeProject.code : '---'}
          </p>
        </Card>
      </div>

      {/* ALL PROJECTS WORKSPACE CARDS GRID */}
      <div>
        <div className="flex items-center justify-between pb-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <Building2 className="h-4 w-4 text-emerald-500" />
              <span>All Projects ({projectsWithStats.length})</span>
            </h3>
            <p className="text-xs text-slate-500">
              Select a project to view its details, budget, and expenses
            </p>
          </div>
        </div>

        {/* Cards Grid: Every project gets its own full card */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projectsWithStats.map((proj) => {
            const isActive = proj.id === activeProject?.id;
            const scale = getProjectScale(proj.name, proj.totalBudget);

            return (
              <Card
                key={proj.id}
                className={`relative rounded-3xl border transition-all duration-200 overflow-hidden flex flex-col justify-between ${
                  isActive
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-white/95 dark:bg-[#0e111a]/95 shadow-md shadow-emerald-500/10'
                    : 'border-slate-200/80 bg-white/80 hover:border-slate-300 dark:border-white/10 dark:bg-[#0e111a]/80 shadow-xs'
                }`}
              >
                {/* Active Indicator Top Bar */}
                {isActive && (
                  <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                )}

                <div className="p-5 space-y-4">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-2 min-w-0">
                      <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-200/80 dark:border-slate-700 shrink-0">
                        {proj.code}
                      </span>
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold border truncate ${scale.style}`}>
                        {scale.label}
                      </span>
                    </div>

                    {isActive ? (
                      <span className="inline-flex items-center space-x-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                        <Check className="h-3 w-3 stroke-[3]" />
                        <span>Active</span>
                      </span>
                    ) : (
                      <Badge variant="secondary" className="text-[10px] uppercase shrink-0">
                        {proj.status.replace('_', ' ')}
                      </Badge>
                    )}
                  </div>

                  {/* Project Name & Location */}
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {proj.name}
                    </h4>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                      <span className="flex items-center space-x-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span className="truncate max-w-[180px]">{proj.location || 'Site Location'}</span>
                      </span>
                      {proj.startDate && (
                        <span className="flex items-center space-x-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>{formatDate(proj.startDate)}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Financials & Milestones Snapshot */}
                  <div className="rounded-2xl bg-slate-50/80 dark:bg-slate-900/60 p-3.5 border border-slate-200/60 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        Total Budget
                      </span>
                      <span className="font-mono text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {formatCurrency(proj.totalBudget)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/60 dark:border-slate-800">
                      <span className="text-slate-500 text-[11px]">Phases:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 text-xs">
                        {proj.phaseCount} Phases
                        {proj.completedPhases > 0 && ` (${proj.completedPhases} done)`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-4 pt-0 border-t border-slate-100 dark:border-white/[0.04] bg-slate-50/40 dark:bg-slate-900/20 flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <Link
                      href={`/phases?projectId=${proj.id}`}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition-colors"
                      title="View Milestones"
                    >
                      <Layers className="h-3.5 w-3.5 mr-1 text-emerald-500" />
                      <span>Phases</span>
                    </Link>

                    <Link
                      href={`/expenses?projectId=${proj.id}`}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition-colors"
                      title="View Expenses"
                    >
                      <Receipt className="h-3.5 w-3.5 mr-1 text-slate-400" />
                      <span>Expenses</span>
                    </Link>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    {!isActive ? (
                      <form action={setActiveProjectAction}>
                        <input type="hidden" name="projectId" value={proj.id} />
                        <button
                          type="submit"
                          className="inline-flex items-center space-x-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer"
                        >
                          <span>Set Active</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </form>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 px-2 py-1">
                        Current
                      </span>
                    )}

                    {/* Delete project button (for extra projects) */}
                    {projectsWithStats.length > 1 && (
                      <form action={deleteProjectAction}>
                        <input type="hidden" name="projectId" value={proj.id} />
                        <button
                          type="submit"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* ALL PROJECTS TABLE */}
      <Card className="rounded-3xl border border-slate-200/80 bg-white/95 shadow-xs backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0e111a]/95 overflow-hidden">
        <CardHeader className="pb-4 border-b border-slate-100 dark:border-white/[0.04]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <FolderGit2 className="h-4 w-4 text-emerald-500" />
                <span>All Projects</span>
              </CardTitle>
              <p className="text-xs text-slate-500">
                Complete list of projects and budgets.
              </p>
            </div>
            <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {projectsWithStats.length} Total
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-slate-100 dark:border-white/[0.04] bg-slate-50/50 dark:bg-slate-900/30">
                  <TableHead className="w-24 font-semibold text-xs text-slate-500">Code</TableHead>
                  <TableHead className="font-semibold text-xs text-slate-500">Project Name & Location</TableHead>
                  <TableHead className="w-44 font-semibold text-xs text-slate-500">Type</TableHead>
                  <TableHead className="text-right font-semibold text-xs text-slate-500">Budget</TableHead>
                  <TableHead className="text-center font-semibold text-xs text-slate-500">Phases</TableHead>
                  <TableHead className="w-24 text-center font-semibold text-xs text-slate-500">Status</TableHead>
                  <TableHead className="w-32 text-center font-semibold text-xs text-slate-500">Current</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projectsWithStats.map((proj) => {
                  const isCurrent = proj.id === activeProject?.id;
                  const scale = getProjectScale(proj.name, proj.totalBudget);

                  return (
                    <TableRow
                      key={proj.id}
                      className="border-b border-slate-100 dark:border-white/[0.04] hover:bg-slate-50/80 dark:hover:bg-slate-900/40 transition-colors"
                    >
                      <TableCell className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] border border-slate-200 dark:border-slate-700">
                          {proj.code}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                          {proj.name}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3 text-slate-400" />
                          <span>{proj.location || 'Site Location'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold border ${scale.style}`}>
                          {scale.label}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-medium text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                        {formatCurrency(proj.totalBudget)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Link
                          href={`/phases?projectId=${proj.id}`}
                          className="font-mono text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                          {proj.phaseCount} Phases
                        </Link>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={proj.status === 'active' ? 'success' : 'secondary'}
                          dot
                          className="text-[10px] uppercase tracking-wider"
                        >
                          {proj.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        {isCurrent ? (
                          <span className="inline-flex items-center space-x-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            <Check className="h-3.5 w-3.5" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <form action={setActiveProjectAction} className="inline-block">
                            <input type="hidden" name="projectId" value={proj.id} />
                            <button
                              type="submit"
                              className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 hover:text-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                            >
                              Set Active
                            </button>
                          </form>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
