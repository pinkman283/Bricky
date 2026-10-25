import React from 'react';
import { AccountingRepository } from '@/lib/db/repositories/accounting-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableFooter } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { FileCheck2, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { ExportButton } from '@/components/ui/export-button';

export const dynamic = 'force-dynamic';

export default async function TrialBalancePage() {
  const trialBalance = await AccountingRepository.getTrialBalance();

  const exportHeaders = ['Account Code', 'Account Name', 'Account Type', 'Debit (BDT)', 'Credit (BDT)'];
  const exportRows = [
    ...trialBalance.items.map((item) => [
      item.code,
      item.name,
      item.type,
      Number(item.netDebit) > 0 ? item.netDebit : '0.00',
      Number(item.netCredit) > 0 ? item.netCredit : '0.00',
    ]),
    ['', 'Total Trial Balance', '', trialBalance.totalDebit, trialBalance.totalCredit],
  ];

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white">
            Trial Balance
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Summary of all account debit and credit balances.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <ExportButton
            filename={`trial-balance-${new Date().toISOString().split('T')[0]}`}
            headers={exportHeaders}
            rows={exportRows}
            label="Export Statement"
          />
        </div>
      </div>

      {/* Balanced Status Banner */}
      <div
        className={`rounded-md border p-5 shadow-xs backdrop-blur-md transition-all ${
          trialBalance.isBalanced
            ? 'border-[#7047EB]/30 bg-emerald-50/60 dark:border-[#7047EB]/20 dark:bg-emerald-950/20'
            : 'border-rose-500/30 bg-rose-50/60 dark:border-rose-500/20 dark:bg-rose-950/20'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md shadow-xs ${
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
                  ? 'All accounts are balanced'
                  : 'Account balances do not match. Review recent entries.'}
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
      <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white flex items-center space-x-2">
              <FileCheck2 className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
              <span>Account Balances</span>
            </CardTitle>
            <p className="text-[11px] text-slate-500">Balances as of {new Date().toLocaleDateString('en-GB')}</p>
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
                <TableHead className="text-right w-36">Debit (৳)</TableHead>
                <TableHead className="text-right w-36">Credit (৳)</TableHead>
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
                  <TableCell className="text-xs font-semibold text-[#1C1938] dark:text-white">
                    {item.name}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                      {item.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-xs font-semibold text-[#1C1938] dark:text-white">
                    {Number(item.netDebit) > 0 ? formatCurrency(item.netDebit) : '-'}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-xs font-semibold text-[#1C1938] dark:text-white">
                    {Number(item.netCredit) > 0 ? formatCurrency(item.netCredit) : '-'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow className="bg-slate-100/80 dark:bg-[#131221] font-bold border-t-2 border-slate-300 dark:border-slate-700">
                <TableCell colSpan={3} className="text-right uppercase text-xs tracking-wider text-slate-600 dark:text-slate-300">
                  Total Trial Balance:
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                  {formatCurrency(trialBalance.totalDebit)}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                  {formatCurrency(trialBalance.totalCredit)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
