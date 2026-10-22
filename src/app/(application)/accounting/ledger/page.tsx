import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AccountingRepository } from '@/lib/db/repositories/accounting-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { FileText, Filter } from 'lucide-react';
import Link from 'next/link';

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
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            General Ledger (T-Account Audit)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Account-by-account journal drilldown with chronological running balance
          </p>
        </div>
      </div>

      {/* Account Filter Bar */}
      <Card className="border border-slate-200 dark:border-slate-800 p-4">
        <form method="GET" className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Filter className="h-4 w-4 text-teal-600" />
            <span>Select Ledger Account:</span>
          </div>
          <select
            name="accountId"
            defaultValue={selectedAccountId}
            className="flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.code} - {acc.name} ({acc.type.toUpperCase()})
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-md bg-teal-700 px-4 py-1.5 text-xs font-semibold text-white shadow hover:bg-teal-800"
          >
            Load Ledger
          </button>
        </form>
      </Card>

      {/* Ledger Table */}
      {ledgerData && (
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <Badge variant="default" className="font-mono bg-teal-700 text-xs">
                  {ledgerData.account.code}
                </Badge>
                <CardTitle className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {ledgerData.account.name}
                </CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-500">
                Type: {ledgerData.account.type.toUpperCase()} | Sub-Type: {ledgerData.account.subType.toUpperCase()}
              </CardDescription>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Closing Balance</p>
              <p className="text-xl font-bold font-mono text-teal-700 dark:text-teal-400">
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
                  <TableHead className="text-right w-28">Debit (Dr)</TableHead>
                  <TableHead className="text-right w-28">Credit (Cr)</TableHead>
                  <TableHead className="text-right w-32 font-bold">Running Balance</TableHead>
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
                    <TableRow key={l.lineId}>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(l.entryDate)}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {l.entryNumber}
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                          {l.lineDescription || l.entryDescription}
                        </div>
                        <div className="text-[10px] text-slate-500">{l.entryDescription}</div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-slate-900 dark:text-slate-100">
                        {Number(l.debitAmount) > 0 ? formatCurrency(l.debitAmount) : '-'}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-slate-900 dark:text-slate-100">
                        {Number(l.creditAmount) > 0 ? formatCurrency(l.creditAmount) : '-'}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-teal-700 dark:text-teal-400">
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
