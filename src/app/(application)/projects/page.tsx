import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { createProjectAction } from '@/app/actions/construction-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Building2, Plus, Calendar, MapPin, Layers, CheckCircle2, ArrowRight } from 'lucide-react';

export default async function ProjectsPage() {
  const projects = await ProjectRepository.findAll();
  const activeProject = projects[0];
  const phases = activeProject ? await ProjectRepository.findPhases(activeProject.id) : [];

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Construction Projects & Phases
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {projects.length} Active
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Multi-project financial controls and 12 residential construction lifecycle phases
          </p>
        </div>
      </div>

      {/* Active Project Highlight Banner */}
      {activeProject && (
        <Card className="rounded-2xl border border-slate-200/70 bg-gradient-to-r from-white via-white to-emerald-50/20 dark:from-[#11131b] dark:via-[#11131b] dark:to-emerald-950/10 shadow-xs backdrop-blur-md">
          <CardHeader className="pb-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-2.5">
                  <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    {activeProject.code}
                  </span>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {activeProject.name}
                  </CardTitle>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 font-medium pt-1">
                  <span className="flex items-center space-x-1.5">
                    <MapPin className="h-3.5 w-3.5 text-emerald-500" />
                    <span>{activeProject.location || 'Dhaka, Bangladesh'}</span>
                  </span>
                  <span className="flex items-center space-x-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>Commenced: {formatDate(activeProject.startDate)}</span>
                  </span>
                  <span className="flex items-center space-x-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-teal-500" />
                    <span className="capitalize">{activeProject.status.replace('_', ' ')}</span>
                  </span>
                </div>
              </div>
              <div className="lg:text-right rounded-xl bg-slate-50/80 dark:bg-slate-900/60 p-3.5 border border-slate-200/60 dark:border-slate-800">
                <p className="text-[11px] text-slate-500 uppercase tracking-wider font-bold">
                  Sanctioned Project Budget
                </p>
                <p className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatCurrency(activeProject.totalBudget)}
                </p>
              </div>
            </div>
          </CardHeader>
        </Card>
      )}

      {/* Grid: 12 Phases Breakdown (2 cols) and Create Project Form (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="phases">
        {/* Construction Phases Table (2 cols) */}
        <Card className="lg:col-span-2 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <Layers className="h-4 w-4 text-emerald-500" />
                <span>Residential Construction Phases</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Milestone schedule and cost variances</p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              12 Phases
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-14 text-center">#</TableHead>
                  <TableHead className="w-24">Code</TableHead>
                  <TableHead>Phase Description</TableHead>
                  <TableHead className="text-right w-32">Planned Budget</TableHead>
                  <TableHead className="text-right w-32">Actual Spend</TableHead>
                  <TableHead className="w-28 text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {phases.map((ph) => (
                  <TableRow key={ph.id} className="group">
                    <TableCell className="text-center font-mono text-xs text-slate-400">
                      {ph.sequenceOrder}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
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
                    <TableCell className="text-right font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(ph.actualCost)}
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
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Create New Project Form */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <Plus className="h-4 w-4 text-emerald-500" />
              <span>Initialize Project</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Spawns full project with 12 residential phases
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createProjectAction} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Project Name
                </label>
                <Input
                  name="name"
                  required
                  placeholder="e.g. Banani Heights Tower"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Project Code
                </label>
                <Input
                  name="code"
                  required
                  placeholder="e.g. PRJ-BANANI-02"
                  className="text-xs font-mono uppercase"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Site Location
                </label>
                <Input
                  name="location"
                  placeholder="e.g. Road 11, Banani, Dhaka"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Total Budget (BDT / ৳)
                </label>
                <Input
                  name="totalBudget"
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 35000000"
                  className="text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Start Date
                  </label>
                  <Input name="startDate" type="date" className="text-xs" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Target End Date
                  </label>
                  <Input name="plannedCompletionDate" type="date" className="text-xs" />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs mt-2"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                <span>Initialize Project</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
