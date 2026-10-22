import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthService } from '@/lib/auth/auth-service';
import { DatabaseFactory } from '@/lib/db/factory';
import { StorageService } from '@/lib/storage';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { ExpenseRepository } from '@/lib/db/repositories/expense-repository';
import { UserManagementRepository } from '@/lib/db/repositories/user-repository';
import { AuditLogRepository } from '@/lib/db/repositories/audit-repository';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/ui/stat-card';
import { formatCurrency, formatDate } from '@/lib/utils';
import {
  Shield,
  Database,
  HardDrive,
  Users,
  Activity,
  Layers,
  History,
  Lock,
  ArrowRight,
  Cpu,
} from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  await AuthService.requireRole(['super_admin', 'admin']);

  const [dbHealth, storageHealth, projectsList, expensesList, usersList, auditLogsList, branding] =
    await Promise.all([
      DatabaseFactory.getHealth(),
      StorageService.getHealth(),
      ProjectRepository.findAll(),
      ExpenseRepository.findAll(),
      UserManagementRepository.findAll(),
      AuditLogRepository.findAll(6),
      BrandingRepository.getSettings(),
    ]);

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2.5">
              <Shield className="h-6 w-6 text-emerald-500" />
              <span>Enterprise Administration</span>
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Governance & Health
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time infrastructure health, security boundaries, and enterprise application configuration
          </p>
        </div>
      </div>

      {/* Infrastructure Diagnostic Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Database Status Card */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95 hover:-translate-y-0.5 transition-all duration-200">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Database Provider
            </span>
            <Database className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="space-y-1 pt-1">
            <div className="flex items-center space-x-2">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dbHealth.status === 'healthy' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${dbHealth.status === 'healthy' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              </span>
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100 capitalize">
                {dbHealth.provider} PostgreSQL
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate font-mono">
              Latency: {dbHealth.latencyMs}ms | {dbHealth.version?.slice(0, 25)}
            </p>
            <Link
              href="/admin/database"
              className="inline-flex items-center text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 pt-2 group"
            >
              <span>Manage Connection</span>
              <ArrowRight className="ml-1 h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </Card>

        {/* Storage Health Card */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95 hover:-translate-y-0.5 transition-all duration-200">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Document Storage
            </span>
            <HardDrive className="h-4 w-4 text-teal-500" />
          </div>
          <div className="space-y-1 pt-1">
            <div className="flex items-center space-x-2">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${storageHealth.status === 'healthy' ? 'bg-teal-400' : 'bg-amber-400'}`} />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${storageHealth.status === 'healthy' ? 'bg-teal-500' : 'bg-amber-500'}`} />
              </span>
              <span className="text-sm font-bold text-slate-900 dark:text-slate-100 capitalize">
                {storageHealth.mode} Adapter
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate font-mono">
              {storageHealth.status.toUpperCase()}: {storageHealth.details?.slice(0, 30)}
            </p>
            <Link
              href="/admin/storage"
              className="inline-flex items-center text-xs font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400 pt-2 group"
            >
              <span>Storage Configuration</span>
              <ArrowRight className="ml-1 h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </Card>

        {/* Registered Users */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95 hover:-translate-y-0.5 transition-all duration-200">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              User Identities
            </span>
            <Users className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="space-y-1 pt-1">
            <span className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
              {usersList.length} Accounts
            </span>
            <p className="text-[11px] text-slate-500">RBAC Protected Identities</p>
            <Link
              href="/admin/users"
              className="inline-flex items-center text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 pt-2 group"
            >
              <span>Manage Roles</span>
              <ArrowRight className="ml-1 h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </Card>

        {/* Application Brand */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95 hover:-translate-y-0.5 transition-all duration-200">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Brand Identity
            </span>
            <Activity className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="space-y-1 pt-1">
            <span className="text-base font-bold text-slate-900 dark:text-slate-100">
              {branding.appName}
            </span>
            <p className="text-[11px] text-slate-500 truncate">
              Primary: <span className="font-mono text-emerald-600 dark:text-emerald-400">{branding.primaryColor}</span>
            </p>
            <Link
              href="/admin/branding"
              className="inline-flex items-center text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 pt-2 group"
            >
              <span>Customize Branding</span>
              <ArrowRight className="ml-1 h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </Card>
      </div>

      {/* Recent System Audit Events */}
      <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <History className="h-4 w-4 text-emerald-500" />
              <span>Administrative & Security Audit Trail</span>
            </CardTitle>
            <p className="text-[11px] text-slate-500">Immutable record of system configuration and user activity</p>
          </div>
          <Link
            href="/admin/audit-logs"
            className="inline-flex items-center text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 group"
          >
            <span>All Audit Records</span>
            <ArrowRight className="ml-1 h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-44">Timestamp</TableHead>
                <TableHead className="w-48">Actor Email</TableHead>
                <TableHead className="w-36">Action</TableHead>
                <TableHead className="w-32">Entity Type</TableHead>
                <TableHead>Entity ID</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLogsList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-slate-400 py-8">
                    No recent audit logs recorded.
                  </TableCell>
                </TableRow>
              ) : (
                auditLogsList.map((log) => (
                  <TableRow key={log.id} className="group">
                    <TableCell className="font-mono text-xs text-slate-500">
                      {new Date(log.createdAt).toLocaleString('en-GB')}
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {log.userEmail || 'System / Anonymous'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[10px] uppercase tracking-wider">
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs capitalize text-slate-600 dark:text-slate-400">
                      {log.entityType}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-400">
                      {log.entityId || '-'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
