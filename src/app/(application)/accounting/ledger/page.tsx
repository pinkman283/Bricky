import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AccountingRepository } from '@/lib/db/repositories/accounting-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import { FileText, Filter, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

interface LedgerPageProps {
  searchParams: Promise<{ accountId?: string }>;
}

export default async function GeneralLedgerPage({ searchParams }: LedgerPageProps) {
  const params = await searchParams;
  const accounts = await AccountingRepository.findAllAccounts();
  const selectedAccountId = params.accountId || accounts[0]?.id;

  const ledgerData = selectedAccountId
    ? await AccountingRepository.getGeneralLedger(selectedAccountId)
    : null;

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              General Ledger Account Drilldown
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              T-Account Audit
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Account-by-account transaction trail with chronological running balances
          </p>
        </div>
      </div>

      {/* Account Filter Bar */}
      <Card className="rounded-2xl border border-slate-200/70 bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
        <form method="GET" className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Filter className="h-4 w-4 text-emerald-500" />
            <span>Select Ledger Account:</span>
          </div>
          <select
            name="accountId"
            defaultValue={selectedAccountId}
            className="flex-1 rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.code} - {acc.name} ({acc.type.toUpperCase()})
              </option>
            ))}
          </select>
          <Button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs px-5 h-9"
          >
            Load Ledger
          </Button>
        </form>
      </Card>

      {/* Ledger Table */}
      {ledgerData && (
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
            <div className="space-y-1">
              <div className="flex items-center space-x-2.5">
                <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {ledgerData.account.code}
                </span>
                <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {ledgerData.account.name}
                </CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-500">
                Type: {ledgerData.account.type.toUpperCase()} | Sub-Type: {ledgerData.account.subType.toUpperCase()}
              </CardDescription>
            </div>
            <div className="text-right rounded-xl bg-slate-50/80 dark:bg-slate-900/60 p-3 border border-slate-200/60 dark:border-slate-800">
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Closing Account Balance</p>
              <p className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                {formatCurrency(ledgerData.closingBalance)}
              </p>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Date</TableHead>
                  <TableHead className="w-28">Entry #</TableHead>
                  <TableHead>Transaction / Line Detail</TableHead>
                  <TableHead className="text-right w-32">Debit (Dr)</TableHead>
                  <TableHead className="text-right w-32">Credit (Cr)</TableHead>
                  <TableHead className="text-right w-36 font-bold">Running Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ledgerData.lines.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-slate-400 py-10">
                      No posted transactions recorded for this account.
                    </TableCell>
                  </TableRow>
                ) : (
                  ledgerData.lines.map((l) => (
                    <TableRow key={l.lineId} className="group">
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(l.entryDate)}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]">
                          {l.entryNumber}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {l.lineDescription || l.entryDescription}
                        </div>
                        <div className="text-[10px] text-slate-400">{l.entryDescription}</div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {Number(l.debitAmount) > 0 ? formatCurrency(l.debitAmount) : '-'}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {Number(l.creditAmount) > 0 ? formatCurrency(l.creditAmount) : '-'}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(l.runningBalance)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </AppShell>
  );
}
