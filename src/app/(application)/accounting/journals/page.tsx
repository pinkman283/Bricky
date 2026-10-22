import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AccountingRepository } from '@/lib/db/repositories/accounting-repository';
import { reverseJournalEntryAction } from '@/app/actions/construction-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import { FileSpreadsheet, RotateCcw, CheckCircle2, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function JournalEntriesPage() {
  const entries = await AccountingRepository.findJournalEntries(100);

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Double-Entry Journal Register
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {entries.length} Postings
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Immutable transaction headers with strictly balanced debit and credit invariants
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Link
            href="/accounting/trial-balance"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-600/20 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98] transition-all duration-200"
          >
            <span>Verify Trial Balance</span>
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div className="space-y-0.5">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
              <span>General Journal Postings Ledger</span>
            </CardTitle>
            <p className="text-[11px] text-slate-500">Atomic journal vouchers with source document links</p>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            Σ Debits = Σ Credits
          </span>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-32">Entry #</TableHead>
                <TableHead className="w-24">Date</TableHead>
                <TableHead>Transaction Description</TableHead>
                <TableHead className="w-24">Ref Type</TableHead>
                <TableHead className="text-right w-32">Debit Total</TableHead>
                <TableHead className="text-right w-32">Credit Total</TableHead>
                <TableHead className="w-24 text-center">Status</TableHead>
                <TableHead className="w-24 text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-slate-400 py-10">
                    No journal entries recorded. Transactions recorded in Expenses, Purchases, and Payments will appear here.
                  </TableCell>
                </TableRow>
              ) : (
                entries.map((je) => (
                  <TableRow key={je.id} className="group">
                    <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]">
                        {je.entryNumber}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">
                      {formatDate(je.entryDate)}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {je.description}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                        {je.referenceType || 'manual'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                      {formatCurrency(je.totalDebit)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                      {formatCurrency(je.totalCredit)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant={
                          je.status === 'posted'
                            ? 'success'
                            : je.status === 'reversed'
                            ? 'destructive'
                            : 'secondary'
                        }
                        dot
                        className="text-[10px] uppercase tracking-wider"
                      >
                        {je.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      {je.status === 'posted' && je.referenceType !== 'reversal' ? (
                        <form
                          action={async () => {
                            'use server';
                            await reverseJournalEntryAction(je.id, 'Management administrative correction');
                          }}
                        >
                          <Button
                            type="submit"
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[11px] text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
                            title="Reverse this posted journal entry"
                          >
                            <RotateCcw className="h-3 w-3 mr-1" />
                            <span>Reverse</span>
                          </Button>
                        </form>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-mono">-</span>
                      )}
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
