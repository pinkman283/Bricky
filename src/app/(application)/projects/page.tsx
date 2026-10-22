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
import { Building2, Plus, Calendar, MapPin, Layers } from 'lucide-react';

export default async function ProjectsPage() {
  const projects = await ProjectRepository.findAll();
  const activeProject = projects[0];
  const phases = activeProject ? await ProjectRepository.findPhases(activeProject.id) : [];

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Construction Projects & Lifecycle Phases
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Multi-project financial controls and structural phase milestones
          </p>
        </div>
      </div>

      {/* Active Project Highlight Banner */}
      {activeProject && (
        <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Badge variant="default" className="bg-teal-700 text-xs font-mono">
                    {activeProject.code}
                  </Badge>
                  <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {activeProject.name}
                  </CardTitle>
                </div>
                <CardDescription className="flex items-center space-x-4 text-xs pt-1">
                  <span className="flex items-center space-x-1 text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{activeProject.location || 'Dhaka, Bangladesh'}</span>
                  </span>
                  <span className="flex items-center space-x-1 text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Start: {formatDate(activeProject.startDate)}</span>
                  </span>
                </CardDescription>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Total Sanctioned Budget</p>
                <p className="text-2xl font-bold font-mono text-teal-700 dark:text-teal-400">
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
        <Card className="lg:col-span-2 border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div className="flex items-center space-x-2">
              <Layers className="h-5 w-5 text-teal-600" />
              <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
                Residential Construction Phases
              </CardTitle>
            </div>
            <span className="text-xs text-slate-500 font-medium">12 Standard Phases</span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16 text-center">Seq</TableHead>
                  <TableHead className="w-24">Phase Code</TableHead>
                  <TableHead>Phase Name</TableHead>
                  <TableHead className="text-right w-32">Planned Budget</TableHead>
                  <TableHead className="text-right w-32">Actual Spend</TableHead>
                  <TableHead className="w-24 text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {phases.map((ph) => (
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
                    <TableCell className="text-right font-mono text-xs text-slate-600 dark:text-slate-400">
                      {formatCurrency(ph.plannedBudget)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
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
                        className="text-[10px] uppercase"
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
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Create New Project
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Initializes project with 12 standard residential phases
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createProjectAction} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Project Name
                </label>
                <Input
                  name="name"
                  required
                  placeholder="e.g. Banani Heights Tower"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Project Code
                </label>
                <Input
                  name="code"
                  required
                  placeholder="e.g. PRJ-BANANI-02"
                  className="text-xs font-mono uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Site Location
                </label>
                <Input
                  name="location"
                  placeholder="e.g. Road 11, Banani, Dhaka"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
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
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Start Date
                  </label>
                  <Input name="startDate" type="date" className="text-xs" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Target End Date
                  </label>
                  <Input name="plannedCompletionDate" type="date" className="text-xs" />
                </div>
              </div>

              <Button type="submit" className="w-full bg-teal-700 hover:bg-teal-800 text-xs py-2">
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
