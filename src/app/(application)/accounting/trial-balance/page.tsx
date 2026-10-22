import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AccountingRepository } from '@/lib/db/repositories/accounting-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableFooter } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { FileCheck2, CheckCircle, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default async function TrialBalancePage() {
  const trialBalance = await AccountingRepository.getTrialBalance();

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Authoritative Trial Balance
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Deterministic proof of double-entry ledger equilibrium across all accounts
          </p>
        </div>
      </div>

      {/* Balanced Status Banner */}
      <Card
        className={`border p-4 ${
          trialBalance.isBalanced
            ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/40'
            : 'border-rose-200 bg-rose-50/70 dark:border-rose-900 dark:bg-rose-950/40'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {trialBalance.isBalanced ? (
              <CheckCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertTriangle className="h-6 w-6 text-rose-600 dark:text-rose-400" />
            )}
            <div>
              <p
                className={`text-sm font-bold ${
                  trialBalance.isBalanced ? 'text-emerald-900 dark:text-emerald-200' : 'text-rose-900 dark:text-rose-200'
                }`}
              >
                {trialBalance.isBalanced
                  ? 'Double-Entry Invariant Satisfied: General Ledger is in Perfect Balance'
                  : 'Ledger Out of Balance Error! Action Required'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total Debits: {formatCurrency(trialBalance.totalDebit)} | Total Credits:{' '}
                {formatCurrency(trialBalance.totalCredit)}
              </p>
            </div>
          </div>
          <Badge
            variant={trialBalance.isBalanced ? 'success' : 'destructive'}
            className="text-xs uppercase font-mono px-3 py-1"
          >
            {trialBalance.isBalanced ? 'Balanced' : 'Imbalance'}
          </Badge>
        </div>
      </Card>

      {/* Trial Balance Table */}
      <Card className="border border-slate-200 dark:border-slate-800">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileCheck2 className="h-5 w-5 text-teal-600" />
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Account Balances Schedule
            </CardTitle>
          </div>
          <span className="text-xs text-slate-500 font-medium">As of {new Date().toLocaleDateString('en-GB')}</span>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Code</TableHead>
                <TableHead>Account Name</TableHead>
                <TableHead className="w-28">Type</TableHead>
                <TableHead className="text-right w-32">Debit (Dr)</TableHead>
                <TableHead className="text-right w-32">Credit (Cr)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trialBalance.items.map((item) => (
                <TableRow key={item.accountId}>
                  <TableCell className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                    <Link
                      href={`/accounting/ledger?accountId=${item.accountId}`}
                      className="text-teal-600 hover:underline"
                    >
                      {item.code}
                    </Link>
                  </TableCell>
                  <TableCell className="text-xs font-medium text-slate-900 dark:text-slate-100">
                    {item.name}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] uppercase font-mono">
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
              <TableRow className="bg-slate-100 dark:bg-slate-900 font-bold">
                <TableCell colSpan={3} className="text-right uppercase text-xs tracking-wider">
                  Total Trial Balance:
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-teal-800 dark:text-teal-300">
                  {formatCurrency(trialBalance.totalDebit)}
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-teal-800 dark:text-teal-300">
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
