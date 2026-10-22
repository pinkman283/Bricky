import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AccountingRepository } from '@/lib/db/repositories/accounting-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableFooter } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { FileCheck2, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function TrialBalancePage() {
  const trialBalance = await AccountingRepository.getTrialBalance();

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Authoritative Trial Balance
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              General Ledger Invariant
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Deterministic proof of double-entry ledger equilibrium across all accounts
          </p>
        </div>
      </div>

      {/* Balanced Status Banner */}
      <div
        className={`rounded-2xl border p-5 shadow-xs backdrop-blur-md transition-all ${
          trialBalance.isBalanced
            ? 'border-emerald-500/30 bg-emerald-50/60 dark:border-emerald-500/20 dark:bg-emerald-950/20'
            : 'border-rose-500/30 bg-rose-50/60 dark:border-rose-500/20 dark:bg-rose-950/20'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-xs ${
                trialBalance.isBalanced
                  ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/20 text-rose-600 dark:text-rose-400'
              }`}
            >
              {trialBalance.isBalanced ? (
                <CheckCircle2 className="h-6 w-6" />
              ) : (
                <AlertTriangle className="h-6 w-6" />
              )}
            </div>
            <div className="space-y-0.5">
              <p
                className={`text-sm font-bold ${
                  trialBalance.isBalanced ? 'text-emerald-950 dark:text-emerald-200' : 'text-rose-950 dark:text-rose-200'
                }`}
              >
                {trialBalance.isBalanced
                  ? 'Double-Entry Invariant Satisfied: General Ledger is in Perfect Balance'
                  : 'Ledger Out of Balance Error! Action Required'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                Total Debits: <span className="font-semibold text-slate-900 dark:text-slate-200">{formatCurrency(trialBalance.totalDebit)}</span> | Total Credits:{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-200">{formatCurrency(trialBalance.totalCredit)}</span>
              </p>
            </div>
          </div>
          <Badge
            variant={trialBalance.isBalanced ? 'success' : 'destructive'}
            dot
            className="text-xs uppercase font-mono px-3 py-1 self-start sm:self-center"
          >
            {trialBalance.isBalanced ? 'Balanced' : 'Imbalance'}
          </Badge>
        </div>
      </div>

      {/* Trial Balance Table */}
      <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <FileCheck2 className="h-4 w-4 text-emerald-500" />
              <span>Account Balances Schedule</span>
            </CardTitle>
            <p className="text-[11px] text-slate-500">Live reconciliation as of {new Date().toLocaleDateString('en-GB')}</p>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            BDT (৳)
          </span>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-28">Code</TableHead>
                <TableHead>Account Name</TableHead>
                <TableHead className="w-28">Type</TableHead>
                <TableHead className="text-right w-36">Debit (Dr)</TableHead>
                <TableHead className="text-right w-36">Credit (Cr)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trialBalance.items.map((item) => (
                <TableRow key={item.accountId} className="group">
                  <TableCell className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <Link
                      href={`/accounting/ledger?accountId=${item.accountId}`}
                      className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 font-bold hover:underline"
                    >
                      {item.code}
                    </Link>
                  </TableCell>
                  <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {item.name}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                      {item.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {Number(item.netDebit) > 0 ? formatCurrency(item.netDebit) : '-'}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {Number(item.netCredit) > 0 ? formatCurrency(item.netCredit) : '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow className="bg-slate-100/80 dark:bg-slate-900/80 font-bold border-t-2 border-slate-300 dark:border-slate-700">
                <TableCell colSpan={3} className="text-right uppercase text-xs tracking-wider text-slate-600 dark:text-slate-300">
                  Total Trial Balance:
                </TableCell>
                <TableCell className="text-right font-mono text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                  {formatCurrency(trialBalance.totalDebit)}
                </TableCell>
                <TableCell className="text-right font-mono text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                  {formatCurrency(trialBalance.totalCredit)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
