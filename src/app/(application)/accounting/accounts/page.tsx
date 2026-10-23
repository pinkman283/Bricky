import React from 'react';
import { AccountingRepository } from '@/lib/db/repositories/accounting-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { BookOpen, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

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
    asset: { title: '10000 - Assets', color: 'bg-emerald-500', desc: 'Cash, bank accounts, construction materials, contractor advances' },
    liability: { title: '20000 - Liabilities', color: 'bg-rose-500', desc: 'Supplier and contractor payables, retention money' },
    equity: { title: "30000 - Equity", color: 'bg-indigo-500', desc: 'Capital contributions and owner equity' },
    revenue: { title: '40000 - Revenue & Income', color: 'bg-sky-500', desc: 'Project billings and sales' },
    expense: { title: '50000 - Construction Expenses', color: 'bg-amber-500', desc: 'Materials, direct labor, subcontracts, equipment rental' },
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white">
              Chart of Accounts
            </h1>
            <span className="inline-flex items-center rounded bg-[#7047EB]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 border border-[#EDE9FE] dark:border-[#262442]">
              {accounts.length} Accounts
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            List of all financial accounts and categories.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(grouped).map(([type, accList]) => {
          const info = typeHeaders[type];
          if (!info || accList.length === 0) return null;

          return (
            <Card key={type} className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
              <CardHeader className="pb-3 border-b border-[#EDE9FE] dark:border-[#222038]">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${info.color} shadow-xs`} />
                      <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white">
                        {info.title}
                      </CardTitle>
                    </div>
                    <CardDescription className="text-xs text-slate-500">
                      {info.desc}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="font-mono text-[10px] tracking-wider">
                    {accList.length} Accounts
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-28">Account Code</TableHead>
                      <TableHead>Account Name</TableHead>
                      <TableHead className="w-36">Sub-Type</TableHead>
                      <TableHead>Account Purpose / Notes</TableHead>
                      <TableHead className="w-20 text-center">System</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {accList.map((acc) => (
                      <TableRow key={acc.id} className="group">
                        <TableCell className="font-mono text-xs font-semibold text-[#1C1938] dark:text-white">
                          <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]">
                            {acc.code}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs font-semibold text-[#1C1938] dark:text-white">
                          {acc.name}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-[10px] font-mono uppercase tracking-wider">
                            {acc.subType.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-slate-500 max-w-md">
                          {acc.description}
                        </TableCell>
                        <TableCell className="text-center">
                          {acc.isSystem && (
                            <span title="Standard Core System Account">
                              <ShieldCheck className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8] mx-auto" />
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
    </>
  );
}
