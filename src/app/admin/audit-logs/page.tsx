import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthService } from '@/lib/auth/auth-service';
import { AuditLogRepository } from '@/lib/db/repositories/audit-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import { History, Shield, Lock, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AuditLogsPage() {
  await AuthService.requireRole(['super_admin', 'admin']);
  const logs = await AuditLogRepository.findAll(100);

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2.5">
              <History className="h-6 w-6 text-emerald-500" />
              <span>Immutable System Audit Trail</span>
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Append-Only
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Append-only chronicle of all administrative modifications, financial postings, and provider actions
          </p>
        </div>
      </div>

      <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
        <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Audit Event Records
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Chronologically logged in PostgreSQL via Drizzle ORM. Tamper-evident record retention.
            </CardDescription>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {logs.length} Logged Events
          </span>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-44">Date & Time</TableHead>
                <TableHead className="w-48">Actor Email</TableHead>
                <TableHead className="w-40">Action</TableHead>
                <TableHead className="w-28">Entity Type</TableHead>
                <TableHead className="w-36">Entity ID</TableHead>
                <TableHead>Changes / Payload Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-slate-400 py-10">
                    No audit records logged yet.
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id} className="group">
                    <TableCell className="font-mono text-xs text-slate-500">
                      {new Date(log.createdAt).toLocaleString('en-GB')}
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {log.userEmail || 'System Process'}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[10px] uppercase font-bold tracking-wider">
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-medium capitalize text-slate-600 dark:text-slate-400">
                      {log.entityType}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-400 truncate max-w-[120px]">
                      {log.entityId || '-'}
                    </TableCell>
                    <TableCell className="text-xs text-slate-500 font-mono max-w-xs truncate">
                      {log.newValues ? JSON.stringify(log.newValues) : '-'}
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
