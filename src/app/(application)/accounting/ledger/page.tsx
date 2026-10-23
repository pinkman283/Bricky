import React from 'react';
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
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white">
            General Ledger
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Detailed transaction history and running balances by account.
          </p>
        </div>
      </div>

      {/* Account Filter Bar */}
      <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
        <form method="GET" className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Filter className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
            <span>Account:</span>
          </div>
          <select
            name="accountId"
            defaultValue={selectedAccountId}
            className="flex-1 rounded-md border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-[#7047EB] focus:outline-none focus:ring-2 focus:ring-[#7047EB]/20 dark:border-[#222038] dark:bg-[#131221] dark:text-slate-100"
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.code} - {acc.name} ({acc.type.toUpperCase()})
              </option>
            ))}
          </select>
          <Button
            type="submit"
            className="rounded-md bg-[#7047EB] hover:bg-[#5E35DC] text-white font-semibold shadow-md shadow-xs text-xs px-5 h-9"
          >
            Load Ledger
          </Button>
        </form>
      </Card>

      {/* Ledger Table */}
      {ledgerData && (
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-[#EDE9FE] dark:border-[#222038]">
            <div className="space-y-1">
              <div className="flex items-center space-x-2.5">
                <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 border border-[#7047EB]/20">
                  {ledgerData.account.code}
                </span>
                <CardTitle className="text-base font-bold text-[#1C1938] dark:text-white">
                  {ledgerData.account.name}
                </CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-500">
                Type: {ledgerData.account.type.toUpperCase()} | Sub-Type: {ledgerData.account.subType.toUpperCase()}
              </CardDescription>
            </div>
            <div className="text-right rounded-md bg-[#FBFBFF] dark:bg-[#161426] dark:bg-[#161426] p-3 border border-[#EDE9FE] dark:border-[#222038]">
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
                      <TableCell className="font-mono text-xs font-semibold text-[#1C1938] dark:text-white">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]">
                          {l.entryNumber}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-semibold text-[#1C1938] dark:text-white">
                          {l.lineDescription || l.entryDescription}
                        </div>
                        <div className="text-[10px] text-slate-400">{l.entryDescription}</div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-[#1C1938] dark:text-white">
                        {Number(l.debitAmount) > 0 ? formatCurrency(l.debitAmount) : '-'}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-[#1C1938] dark:text-white">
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
    </>
  );
}
