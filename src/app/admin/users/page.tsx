import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthService } from '@/lib/auth/auth-service';
import { UserManagementRepository } from '@/lib/db/repositories/user-repository';
import { updateUserRoleAction, toggleUserActiveAction } from '@/app/actions/admin-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import { Users2, Shield, UserX, UserCheck, ShieldCheck } from 'lucide-react';
import type { UserRole } from '@/lib/auth/types';

export const dynamic = 'force-dynamic';

export default async function UsersAndRolesPage() {
  await AuthService.requireRole(['super_admin', 'admin']);
  const usersList = await UserManagementRepository.findAll();

  const rolePills: Record<UserRole, { label: string; variant: 'default' | 'secondary' | 'warning' | 'info' | 'destructive' | 'outline' }> = {
    super_admin: { label: 'Super Admin', variant: 'destructive' },
    admin: { label: 'Administrator', variant: 'warning' },
    project_owner: { label: 'Project Owner', variant: 'info' },
    accountant: { label: 'Accountant', variant: 'default' },
    data_entry: { label: 'Data Entry', variant: 'secondary' },
    viewer: { label: 'Viewer', variant: 'outline' },
  };

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2.5">
              <Users2 className="h-6 w-6 text-emerald-500" />
              <span>Identity & Access Management (RBAC)</span>
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Role Protection
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Enterprise role assignments, permission boundaries, and account lifecycle
          </p>
        </div>
      </div>

      <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
        <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Authorized Personnel Directory
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Server-enforced role restrictions. Protected against deactivating the last active super administrator.
            </CardDescription>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {usersList.length} Accounts
          </span>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Full Name</TableHead>
                <TableHead>Work Email</TableHead>
                <TableHead className="w-36">Current Role</TableHead>
                <TableHead className="w-24 text-center">Status</TableHead>
                <TableHead className="w-32">Created</TableHead>
                <TableHead className="w-52 text-right">Role Assignment</TableHead>
                <TableHead className="w-28 text-center">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersList.map((u) => {
                const roleInfo = rolePills[u.role as UserRole] || { label: u.role, variant: 'secondary' };

                return (
                  <TableRow key={u.id} className="group">
                    <TableCell className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                      {u.fullName}
                    </TableCell>
                    <TableCell className="text-xs text-slate-500 font-mono">
                      {u.email}
                    </TableCell>
                    <TableCell>
                      <Badge variant={roleInfo.variant} dot className="text-[10px] uppercase font-mono tracking-wider">
                        {roleInfo.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant={u.isActive ? 'success' : 'secondary'}
                        dot
                        className="text-[10px] uppercase"
                      >
                        {u.isActive ? 'Active' : 'Disabled'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">
                      {formatDate(u.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <form
                        action={async (formData) => {
                          'use server';
                          const newRole = formData.get('role') as UserRole;
                          await updateUserRoleAction(u.id, newRole);
                        }}
                        className="flex items-center justify-end space-x-1.5"
                      >
                        <select
                          name="role"
                          defaultValue={u.role}
                          className="rounded-xl border border-slate-200 bg-white/80 px-2 py-1 text-[11px] text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                        >
                          <option value="super_admin">Super Admin</option>
                          <option value="admin">Admin</option>
                          <option value="project_owner">Project Owner</option>
                          <option value="accountant">Accountant</option>
                          <option value="data_entry">Data Entry</option>
                          <option value="viewer">Viewer</option>
                        </select>
                        <button
                          type="submit"
                          className="rounded-xl bg-slate-900 dark:bg-slate-800 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-slate-800 shadow-2xs"
                        >
                          Set
                        </button>
                      </form>
                    </TableCell>
                    <TableCell className="text-center">
                      <form
                        action={async () => {
                          'use server';
                          await toggleUserActiveAction(u.id, !u.isActive);
                        }}
                      >
                        <Button
                          type="submit"
                          variant="ghost"
                          size="sm"
                          className={`h-7 px-2.5 rounded-lg text-xs font-semibold ${
                            u.isActive
                              ? 'text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                              : 'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                          }`}
                        >
                          {u.isActive ? (
                            <>
                              <UserX className="h-3 w-3 mr-1" />
                              <span>Disable</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3 w-3 mr-1" />
                              <span>Enable</span>
                            </>
                          )}
                        </Button>
                      </form>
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
