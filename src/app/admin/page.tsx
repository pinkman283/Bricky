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
} from 'lucide-react';
import Link from 'next/link';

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
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2">
            <Shield className="h-6 w-6 text-teal-600" />
            <span>Enterprise Administration & Systems Hub</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time infrastructure health, security boundaries, and application configuration
          </p>
        </div>
      </div>

      {/* Infrastructure Diagnostic Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Database Status Card */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Database Provider
            </CardTitle>
            <Database className="h-4 w-4 text-teal-600" />
          </CardHeader>
          <CardContent className="p-4 pt-1 space-y-1">
            <div className="flex items-center space-x-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  dbHealth.status === 'healthy' ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              <span className="text-base font-bold text-slate-900 dark:text-slate-100 capitalize">
                {dbHealth.provider} PostgreSQL
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate font-mono">
              Latency: {dbHealth.latencyMs}ms | {dbHealth.version?.slice(0, 25)}
            </p>
            <Link
              href="/admin/database"
              className="inline-flex items-center text-xs text-teal-600 hover:underline pt-2 font-medium"
            >
              Configure Connection →
            </Link>
          </CardContent>
        </Card>

        {/* Storage Health Card */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Document Storage
            </CardTitle>
            <HardDrive className="h-4 w-4 text-teal-600" />
          </CardHeader>
          <CardContent className="p-4 pt-1 space-y-1">
            <div className="flex items-center space-x-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  storageHealth.status === 'healthy' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span className="text-base font-bold text-slate-900 dark:text-slate-100 capitalize">
                {storageHealth.mode} Adapter
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate font-mono">
              {storageHealth.status.toUpperCase()}: {storageHealth.details?.slice(0, 30)}
            </p>
            <Link
              href="/admin/storage"
              className="inline-flex items-center text-xs text-teal-600 hover:underline pt-2 font-medium"
            >
              Storage Settings →
            </Link>
          </CardContent>
        </Card>

        {/* Registered Users */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500">
              User Accounts
            </CardTitle>
            <Users className="h-4 w-4 text-teal-600" />
          </CardHeader>
          <CardContent className="p-4 pt-1 space-y-1">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100">
              {usersList.length}
            </span>
            <p className="text-xs text-slate-500">RBAC Protected Identities</p>
            <Link
              href="/admin/users"
              className="inline-flex items-center text-xs text-teal-600 hover:underline pt-2 font-medium"
            >
              Manage Roles →
            </Link>
          </CardContent>
        </Card>

        {/* Application Brand */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Branding
            </CardTitle>
            <Activity className="h-4 w-4 text-teal-600" />
          </CardHeader>
          <CardContent className="p-4 pt-1 space-y-1">
            <span className="text-base font-bold text-slate-900 dark:text-slate-100">
              {branding.appName}
            </span>
            <p className="text-xs text-slate-500 truncate">
              Color: <span className="font-mono text-teal-700">{branding.primaryColor}</span>
            </p>
            <Link
              href="/admin/branding"
              className="inline-flex items-center text-xs text-teal-600 hover:underline pt-2 font-medium"
            >
              Customize Theme →
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent System Audit Events */}
      <Card className="border border-slate-200 dark:border-slate-800">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div className="flex items-center space-x-2">
            <History className="h-5 w-5 text-teal-600" />
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Recent System & Administrative Audit Events
            </CardTitle>
          </div>
          <Link
            href="/admin/audit-logs"
            className="text-xs text-teal-600 hover:underline font-medium"
          >
            All Audit Records →
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-40">Timestamp</TableHead>
                <TableHead className="w-48">Actor Email</TableHead>
                <TableHead className="w-36">Action</TableHead>
                <TableHead className="w-32">Entity Type</TableHead>
                <TableHead>Entity ID</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLogsList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-slate-400 py-6">
                    No recent audit logs recorded.
                  </TableCell>
                </TableRow>
              ) : (
                auditLogsList.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-xs text-slate-500">
                      {new Date(log.createdAt).toLocaleString('en-GB')}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {log.userEmail || 'System / Anonymous'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[10px] uppercase">
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs capitalize text-slate-600 dark:text-slate-400">
                      {log.entityType}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-500">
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
