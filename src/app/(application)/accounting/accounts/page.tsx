import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AccountingRepository } from '@/lib/db/repositories/accounting-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { BookOpen, ShieldCheck } from 'lucide-react';

export default async function AccountsPage() {
  const accounts = await AccountingRepository.findAllAccounts();

  const grouped: Record<string, typeof accounts> = {
    asset: [],
    liability: [],
    equity: [],
    revenue: [],
    expense: [],
  };

  accounts.forEach((acc) => {
    if (grouped[acc.type]) {
      grouped[acc.type].push(acc);
    }
  });

  const typeHeaders: Record<string, { title: string; color: string; desc: string }> = {
    asset: { title: '1000 - Asset Accounts', color: 'bg-emerald-700', desc: 'Cash, bank accounts, construction inventory, contractor advances' },
    liability: { title: '2000 - Liability Accounts', color: 'bg-amber-700', desc: 'Supplier payables, contractor payables, retention money withheld' },
    equity: { title: "3000 - Owner's Equity Accounts", color: 'bg-indigo-700', desc: 'Capital contributions, partner drawings, retained capital' },
    revenue: { title: '4000 - Revenue & Income Accounts', color: 'bg-sky-700', desc: 'Project billings and surplus material scrap sales' },
    expense: { title: '5000 - Construction Expense Accounts', color: 'bg-rose-700', desc: 'Materials installed, direct labor, subcontracts, rental, utilities' },
  };

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Standard Chart of Accounts (COA)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Categorical ledger hierarchy adhering to GAAP double-entry construction accounting
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(grouped).map(([type, accList]) => {
          const info = typeHeaders[type];
          if (!info || accList.length === 0) return null;

          return (
            <Card key={type} className="border border-slate-200 dark:border-slate-800">
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${info.color}`} />
                      <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {info.title}
                      </CardTitle>
                    </div>
                    <CardDescription className="text-xs text-slate-500">
                      {info.desc}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="font-mono text-xs">
                    {accList.length} Accounts
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-24">Account Code</TableHead>
                      <TableHead>Account Name</TableHead>
                      <TableHead className="w-36">Sub-Type</TableHead>
                      <TableHead>Account Purpose / Notes</TableHead>
                      <TableHead className="w-20 text-center">System</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {accList.map((acc) => (
                      <TableRow key={acc.id}>
                        <TableCell className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                          {acc.code}
                        </TableCell>
                        <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {acc.name}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-[10px] font-mono uppercase">
                            {acc.subType.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-slate-500 max-w-md">
                          {acc.description}
                        </TableCell>
                        <TableCell className="text-center">
                          {acc.isSystem && (
                            <span title="Standard Core System Account">
                              <ShieldCheck className="h-4 w-4 text-teal-600 mx-auto" />
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </AppShell>
  );
}
