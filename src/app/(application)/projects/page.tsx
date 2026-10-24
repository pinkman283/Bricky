import React from 'react';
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
 
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export default async function ProjectsPage() {
  const [{ activeProject }, projectsWithStats] = await Promise.all([
    getActiveProject(),
    ProjectRepository.findAllWithStats().catch(() => []),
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
      return { label: 'Single Building / Villa', style: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/40' };
    }
    if (lower.includes('renovation') || lower.includes('interior') || lower.includes('fit-out')) {
      return { label: 'Renovation / Fit-Out', style: 'bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-800/40' };
    }
    const budgetNum = Number(budgetStr || 0);
    if (budgetNum > 20000000) {
      return { label: 'Commercial Complex', style: 'bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 border-purple-200/80 dark:border-purple-800/40' };
    }
    return { label: 'Residential Construction', style: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/40' };
  };

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white">
              Projects
            </h1>
            <span className="inline-flex items-center rounded-full bg-[#7047EB]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 border border-[#EDE9FE] dark:border-[#262442]">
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
            className="inline-flex items-center justify-center rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-slate-900 dark:border-[#222038] dark:bg-[#131221] dark:text-slate-200 transition-colors"
          >
            <Layers className="mr-1.5 h-3.5 w-3.5 text-[#7047EB] dark:text-[#7C55F8]" />
            <span>Phases</span>
          </Link>
          <NewProjectModal />
        </div>
      </div>

      {/* 4 Metric Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Projects */}
        <div className="rounded-xl border border-slate-200/80 dark:border-[#222038] bg-white dark:bg-[#131221] p-4.5 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Total Projects
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7047EB]/10 text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300">
              <FolderGit2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
            {projectsWithStats.length}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Registered projects
          </p>
        </div>

        {/* Combined Budget */}
        <div className="rounded-xl border border-slate-200/80 dark:border-[#222038] bg-white dark:bg-[#131221] p-4.5 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Total Budget
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums truncate">
            {formatCurrency(cumulativeBudget.toFixed(2))}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Combined budget across all projects
          </p>
        </div>

        {/* Total Milestones */}
        <div className="rounded-xl border border-slate-200/80 dark:border-[#222038] bg-white dark:bg-[#131221] p-4.5 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Total Phases
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
            {totalMilestonesCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Across all project pipelines
          </p>
        </div>

        {/* Active Workspace */}
        <div className="rounded-xl border border-[#7047EB]/30 bg-gradient-to-b from-[#7047EB]/[0.06] to-transparent dark:from-[#7C55F8]/[0.08] p-4.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7047EB] dark:text-purple-300">
              Current Project
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7047EB]/15 text-[#7047EB] dark:bg-[#7047EB]/25 dark:text-purple-300">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
            {activeProject ? activeProject.name : 'None Selected'}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
            {activeProject ? activeProject.code : '---'}
          </p>
        </div>
      </div>

      {/* ALL PROJECTS WORKSPACE CARDS GRID */}
      <div>
        <div className="flex items-center justify-between pb-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[#1C1938] dark:text-white flex items-center space-x-2">
              <Building2 className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
              <span>All Projects ({projectsWithStats.length})</span>
            </h3>
            <p className="text-xs text-slate-500">
              Select a project to view its details, budget, and expenses
            </p>
          </div>
        </div>

        {/* Cards Grid: Minimal, Premium & Production-Grade */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projectsWithStats.map((proj) => {
            const isActive = proj.id === activeProject?.id;
            const scale = getProjectScale(proj.name, proj.totalBudget);
            const progress = proj.phaseCount > 0 ? Math.round((proj.completedPhases / proj.phaseCount) * 100) : 0;
            const budgetNum = Number(proj.totalBudget || 0);

            return (
              <div
                key={proj.id}
                className={`group relative rounded-2xl border transition-all duration-300 flex flex-col justify-between overflow-hidden ${
                  isActive
                    ? 'bg-white dark:bg-[#131221] border-[#7047EB] dark:border-[#7C55F8] shadow-[0_4px_24px_rgba(112,71,235,0.08)] dark:shadow-[0_4px_28px_rgba(124,85,248,0.12)] ring-1 ring-[#7047EB]/20 dark:ring-[#7C55F8]/30'
                    : 'bg-white dark:bg-[#131221] border-slate-200/80 dark:border-[#222038] shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-lg hover:shadow-slate-900/5 dark:hover:shadow-black/20 hover:-translate-y-0.5'
                }`}
              >
                {/* Active Indicator Top Stripe */}
                {isActive && (
                  <div className="h-1 w-full bg-gradient-to-r from-[#7047EB] via-[#9A75F8] to-[#38BDF8]" />
                )}

                <div className="p-5 space-y-4">
                  {/* Top Badges Row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-2 min-w-0">
                      <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-200/70 dark:border-slate-700/50 shrink-0 tracking-tight">
                        {proj.code}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium border truncate ${scale.style}`}>
                        {scale.label}
                      </span>
                    </div>

                    {isActive ? (
                      <span className="inline-flex items-center space-x-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50 shrink-0 shadow-2xs">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                        </span>
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500 shrink-0">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                        <span>{proj.status?.toLowerCase() === 'active' ? 'In Progress' : proj.status.replace(/_/g, ' ')}</span>
                      </span>
                    )}
                  </div>

                  {/* Project Title & Metadata */}
                  <div className="space-y-1.5 pt-0.5">
                    <h4 className="text-[15px] font-semibold text-slate-900 dark:text-white leading-snug tracking-tight group-hover:text-[#7047EB] dark:group-hover:text-purple-300 transition-colors line-clamp-1 capitalize">
                      {proj.name}
                    </h4>
                    <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center space-x-1 min-w-0">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[170px]">{proj.location || 'Site Location'}</span>
                      </span>
                      {proj.startDate && (
                        <>
                          <span className="text-slate-300 dark:text-slate-700 text-[10px]">•</span>
                          <span className="flex items-center space-x-1 shrink-0">
                            <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span>{formatDate(proj.startDate)}</span>
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Financial & Milestones Inset Panel */}
                  <div className="rounded-xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-100 dark:border-white/[0.05] p-3.5 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Total Budget
                      </span>
                      <div className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums tracking-tight flex items-baseline">
                        <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 mr-1">৳</span>
                        <span>
                          {budgetNum.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar & Phase Count */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-slate-400 font-medium">
                          Phases Progress
                        </span>
                        <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {proj.completedPhases} / {proj.phaseCount}{' '}
                          <span className="text-slate-400 dark:text-slate-500 font-normal">({progress}%)</span>
                        </span>
                      </div>

                      {/* Visual Progress Bar */}
                      <div className="h-1.5 w-full rounded-full bg-slate-200/70 dark:bg-slate-800/80 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            progress === 100
                              ? 'bg-emerald-500'
                              : 'bg-gradient-to-r from-[#7047EB] to-[#9A75F8]'
                          }`}
                          style={{ width: `${Math.max(progress, 2)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-5 py-3 border-t border-slate-100 dark:border-white/[0.06] bg-slate-50/50 dark:bg-white/[0.015] flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-1.5 shrink-0">
                    <Link
                      href={`/phases?projectId=${proj.id}`}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-[#F5F3FF] hover:border-[#D6CCFE] hover:text-[#7047EB] dark:hover:bg-[#1E1B38] dark:hover:text-purple-300 transition-all cursor-pointer whitespace-nowrap"
                      title="View Phases & Milestones"
                    >
                      <Layers className="h-3.5 w-3.5 mr-1.5 text-[#7047EB] dark:text-[#7C55F8] shrink-0" />
                      <span>Phases</span>
                    </Link>

                    <Link
                      href={`/expenses?projectId=${proj.id}`}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 shadow-2xs hover:bg-[#F5F3FF] hover:border-[#D6CCFE] hover:text-[#7047EB] dark:hover:bg-[#1E1B38] dark:hover:text-purple-300 transition-all cursor-pointer whitespace-nowrap"
                      title="View Expenses"
                    >
                      <Receipt className="h-3.5 w-3.5 mr-1.5 text-slate-400 group-hover:text-[#7047EB] shrink-0" />
                      <span>Expenses</span>
                    </Link>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    {!isActive ? (
                      <form action={setActiveProjectAction}>
                        <input type="hidden" name="projectId" value={proj.id} />
                        <button
                          type="submit"
                          className="inline-flex items-center space-x-1.5 rounded-lg bg-slate-900 hover:bg-[#7047EB] dark:bg-white dark:text-slate-950 dark:hover:bg-[#7047EB] dark:hover:text-white px-3 py-1.5 text-xs font-semibold text-white shadow-2xs hover:shadow transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                        >
                          <span>Set Active</span>
                          <ArrowRight className="h-3 w-3 shrink-0" />
                        </button>
                      </form>
                    ) : (
                      <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 rounded-lg border border-emerald-200/80 dark:border-emerald-800/50 whitespace-nowrap">
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>Current</span>
                      </span>
                    )}

                    {/* Delete Project Action */}
                    {projectsWithStats.length > 1 && (
                      <form action={deleteProjectAction}>
                        <input type="hidden" name="projectId" value={proj.id} />
                        <button
                          type="submit"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer shrink-0"
                          title="Delete Project"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ALL PROJECTS TABLE */}
      <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221] overflow-hidden">
        <CardHeader className="pb-4 border-b border-[#EDE9FE] dark:border-[#201E35]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white flex items-center space-x-2">
                <FolderGit2 className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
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
                <TableRow className="border-b border-[#EDE9FE] dark:border-[#201E35] bg-slate-50/50 dark:bg-slate-900/30">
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
                      className="border-b border-[#EDE9FE] dark:border-[#201E35] hover:bg-[#FBFBFF] dark:bg-[#161426] dark:hover:bg-slate-900/40 transition-colors"
                    >
                      <TableCell className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] border border-slate-200 dark:border-slate-700">
                          {proj.code}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-xs text-[#1C1938] dark:text-white">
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
                              className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 hover:text-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-emerald-400 transition-colors cursor-pointer"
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
    </>
  );
}
