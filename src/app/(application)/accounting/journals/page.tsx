import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AccountingRepository } from '@/lib/db/repositories/accounting-repository';
import { reverseJournalEntryAction } from '@/app/actions/construction-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import { FileSpreadsheet, RotateCcw, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default async function JournalEntriesPage() {
  const entries = await AccountingRepository.findJournalEntries(100);

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Double-Entry Journal Register
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Immutable transaction headers with strictly balanced debit and credit invariants
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Link
            href="/accounting/trial-balance"
            className="inline-flex items-center rounded-md bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-teal-800"
          >
            Verify Trial Balance →
          </Link>
        </div>
      </div>

      <Card className="border border-slate-200 dark:border-slate-800">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileSpreadsheet className="h-5 w-5 text-teal-600" />
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Journal Transactions Ledger
            </CardTitle>
          </div>
          <span className="text-xs text-slate-500 font-medium">{entries.length} Entries</span>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-32">Entry #</TableHead>
                <TableHead className="w-24">Date</TableHead>
                <TableHead>Transaction Description</TableHead>
                <TableHead className="w-24">Ref Type</TableHead>
                <TableHead className="text-right w-28">Debit Total</TableHead>
                <TableHead className="text-right w-28">Credit Total</TableHead>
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
                  <TableRow key={je.id}>
                    <TableCell className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                      {je.entryNumber}
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">
                      {formatDate(je.entryDate)}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {je.description}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase font-mono">
                        {je.referenceType || 'manual'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {formatCurrency(je.totalDebit)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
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
                        className="text-[10px] uppercase font-mono"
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
                            className="h-7 px-2 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950"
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
