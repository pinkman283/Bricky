'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import {
  BarChart3,
  Search,
  Printer,
  Calendar,
  Filter,
  DollarSign,
  AlertCircle,
  CreditCard,
  Layers,
  FileSpreadsheet,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import Link from 'next/link';
import { ReportCharts } from './report-charts';
import { EditExpenseModal } from './edit-expense-modal';
import { DeleteExpenseButton } from '@/components/expenses/delete-expense-button';
import { EditInvoiceModal } from './edit-invoice-modal';
import { DeleteInvoiceButton } from '@/components/purchases/delete-invoice-button';
import { ExportButton } from '@/components/ui/export-button';

export interface ExpenseItem {
  id: string;
  expenseNumber: string;
  category: string;
  payeeName: string;
  description: string;
  amount: string;
  totalAmount: string;
  expenseDate: string | Date;
  createdAt: string | Date;
  paymentMethod: string;
}

export interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  supplierId: string;
  supplierName: string;
  totalAmount: string;
  paidAmount: string;
  outstandingBalance: string;
  invoiceDate: string | Date;
  dueDate: string | Date | null;
  status: string;
  createdAt: string | Date;
}

export interface ContractorItem {
  id: string;
  name: string;
  outstandingBalance: string;
}

interface ReportsViewProps {
  expenses: ExpenseItem[];
  invoices: InvoiceItem[];
  contractors: ContractorItem[];
  projectName?: string;
}

export function ReportsView({
  expenses,
  invoices,
  contractors,
  projectName,
}: ReportsViewProps) {
  const [activeTab, setActiveTab] = useState<'expenses' | 'dues' | 'categories'>('expenses');
  const [searchQuery, setSearchQuery] = useState('');
  const [timeFilter, setTimeFilter] = useState<'all' | '30days' | 'thisMonth' | 'thisYear'>('all');

  // Filtered Expenses based on period & search
  const filteredExpenses = useMemo(() => {
    const now = new Date();
    return expenses.filter((exp) => {
      const expDate = new Date(exp.expenseDate || exp.createdAt);

      // Period filtering
      if (timeFilter === '30days') {
        const past30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        if (expDate < past30) return false;
      } else if (timeFilter === 'thisMonth') {
        if (expDate.getMonth() !== now.getMonth() || expDate.getFullYear() !== now.getFullYear()) {
          return false;
        }
      } else if (timeFilter === 'thisYear') {
        if (expDate.getFullYear() !== now.getFullYear()) return false;
      }

      // Search query filtering
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesCode = exp.expenseNumber?.toLowerCase().includes(q);
        const matchesPayee = exp.payeeName?.toLowerCase().includes(q);
        const matchesCat = exp.category?.toLowerCase().includes(q);
        const matchesDesc = exp.description?.toLowerCase().includes(q);
        return matchesCode || matchesPayee || matchesCat || matchesDesc;
      }

      return true;
    });
  }, [expenses, timeFilter, searchQuery]);

  // Filtered Invoices based on period & search
  const filteredInvoices = useMemo(() => {
    const now = new Date();
    return invoices.filter((inv) => {
      const invDate = new Date(inv.invoiceDate || inv.createdAt);

      if (timeFilter === '30days') {
        const past30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        if (invDate < past30) return false;
      } else if (timeFilter === 'thisMonth') {
        if (invDate.getMonth() !== now.getMonth() || invDate.getFullYear() !== now.getFullYear()) {
          return false;
        }
      } else if (timeFilter === 'thisYear') {
        if (invDate.getFullYear() !== now.getFullYear()) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesNumber = inv.invoiceNumber?.toLowerCase().includes(q);
        const matchesSupplier = inv.supplierName?.toLowerCase().includes(q);
        return matchesNumber || matchesSupplier;
      }

      return true;
    });
  }, [invoices, timeFilter, searchQuery]);

  // Category breakdown for filtered expenses
  const categoryStats = useMemo(() => {
    const map: Record<string, { count: number; total: number }> = {};
    let grandTotal = 0;

    for (const exp of filteredExpenses) {
      const cat = exp.category || 'general';
      const val = parseFloat(exp.totalAmount) || 0;
      if (!map[cat]) {
        map[cat] = { count: 0, total: 0 };
      }
      map[cat].count += 1;
      map[cat].total += val;
      grandTotal += val;
    }

    return Object.entries(map).map(([name, stat]) => ({
      name: name.replace('_', ' '),
      amount: stat.total,
      count: stat.count,
      percent: grandTotal > 0 ? Math.round((stat.total / grandTotal) * 100) : 0,
      avg: stat.count > 0 ? stat.total / stat.count : 0,
    })).sort((a, b) => b.amount - a.amount);
  }, [filteredExpenses]);

  // Timeline points for Area chart (sorted ascending by date)
  const timelineData = useMemo(() => {
    const dateMap = new Map<string, number>();

    for (const exp of filteredExpenses) {
      const d = new Date(exp.expenseDate || exp.createdAt);
      if (isNaN(d.getTime())) continue;
      const key = d.toISOString().split('T')[0];
      const val = parseFloat(exp.totalAmount) || 0;
      dateMap.set(key, (dateMap.get(key) || 0) + val);
    }

    const sortedDates = Array.from(dateMap.keys()).sort();
    return sortedDates.map((dateStr) => {
      const d = new Date(dateStr);
      const label = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      return {
        date: dateStr,
        label,
        amount: Math.round(dateMap.get(dateStr) || 0),
      };
    });
  }, [filteredExpenses]);

  // Outstanding Dues list for Creditor BarChart
  const duesChartData = useMemo(() => {
    const list: Array<{ name: string; type: string; balanceDue: number }> = [];

    // Supplier dues
    for (const inv of invoices) {
      const due = parseFloat(inv.outstandingBalance) || 0;
      if (due > 0) {
        list.push({
          name: inv.supplierName || 'Supplier',
          type: 'Supplier',
          balanceDue: due,
        });
      }
    }

    // Contractor dues
    for (const con of contractors) {
      const due = parseFloat(con.outstandingBalance) || 0;
      if (due > 0) {
        list.push({
          name: con.name || 'Contractor',
          type: 'Contractor',
          balanceDue: due,
        });
      }
    }

    // Aggregate by name
    const grouped = new Map<string, { name: string; type: string; balanceDue: number }>();
    for (const item of list) {
      const existing = grouped.get(item.name);
      if (existing) {
        existing.balanceDue += item.balanceDue;
      } else {
        grouped.set(item.name, { ...item });
      }
    }

    return Array.from(grouped.values()).sort((a, b) => b.balanceDue - a.balanceDue);
  }, [invoices, contractors]);

  // Total summary calculations
  const totalFilteredExpensesAmount = useMemo(() => {
    return filteredExpenses.reduce((sum, e) => sum + (parseFloat(e.totalAmount) || 0), 0);
  }, [filteredExpenses]);

  const totalFilteredDuesAmount = useMemo(() => {
    const invDues = filteredInvoices.reduce((sum, inv) => sum + (parseFloat(inv.outstandingBalance) || 0), 0);
    const conDues = contractors.reduce((sum, con) => sum + (parseFloat(con.outstandingBalance) || 0), 0);
    return invDues + conDues;
  }, [filteredInvoices, contractors]);

  return (
    <div className="space-y-6">
      {/* Top Filter Bar with Time Period Pills, Search, and Print */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-md bg-white/95 dark:bg-[#11131b]/95 border border-slate-200/70 dark:border-slate-800/80 shadow-xs">
        {/* Time Period Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { key: 'all', label: 'All Records' },
              { key: '30days', label: 'Last 30 Days' },
              { key: 'thisMonth', label: 'This Month' },
              { key: 'thisYear', label: 'This Year' },
            ] as const
          ).map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setTimeFilter(p.key)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                timeFilter === p.key
                  ? 'bg-slate-900 text-white shadow-xs dark:bg-emerald-500 dark:text-slate-950'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Search input & Print Button */}
        <div className="flex items-center space-x-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search payee, code, note..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-md border border-slate-200 bg-slate-50/70 pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-hidden dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
            />
          </div>

          <ExportButton
            filename={`financial-report-${timeFilter}-${new Date().toISOString().split('T')[0]}`}
            headers={['Record #', 'Date', 'Payee / Vendor', 'Category / Type', 'Description', 'Method', 'Total (BDT)']}
            rows={filteredExpenses.map((e) => [
              e.expenseNumber,
              formatDate(e.expenseDate || e.createdAt),
              e.payeeName,
              e.category,
              e.description,
              e.paymentMethod,
              e.totalAmount,
            ])}
            label="Export CSV"
            showPrint={false}
          />

          <button
            type="button"
            onClick={() => window.print()}
            title="Print or save as PDF"
            className="inline-flex items-center space-x-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Print Report</span>
          </button>
        </div>
      </div>

      {/* Visual Analytics & Charts Section (Recharts) */}
      <ReportCharts
        timelineData={timelineData}
        categoryData={categoryStats}
        duesData={duesChartData}
      />

      {/* Interactive Tabs Header */}
      <div className="border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
        <div className="flex space-x-6">
          <button
            type="button"
            onClick={() => setActiveTab('expenses')}
            className={`pb-3 text-xs font-bold transition-colors cursor-pointer border-b-2 flex items-center space-x-2 ${
              activeTab === 'expenses'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <DollarSign className="h-4 w-4" />
            <span>Detailed Expenses Ledger</span>
            <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-600 dark:text-slate-300">
              {filteredExpenses.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('dues')}
            className={`pb-3 text-xs font-bold transition-colors cursor-pointer border-b-2 flex items-center space-x-2 ${
              activeTab === 'dues'
                ? 'border-rose-500 text-rose-600 dark:text-rose-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <AlertCircle className="h-4 w-4" />
            <span>Unpaid Dues & Payables</span>
            <span className="rounded bg-rose-500/10 px-2 py-0.5 text-[10px] font-mono text-rose-600 dark:text-rose-400 font-bold">
              {filteredInvoices.filter((i) => parseFloat(i.outstandingBalance) > 0).length +
                contractors.filter((c) => parseFloat(c.outstandingBalance) > 0).length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`pb-3 text-xs font-bold transition-colors cursor-pointer border-b-2 flex items-center space-x-2 ${
              activeTab === 'categories'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Category Summary</span>
            <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-600 dark:text-slate-300">
              {categoryStats.length}
            </span>
          </button>
        </div>

        <div className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 hidden sm:block">
          {activeTab === 'expenses' && `Total: ${formatCurrency(totalFilteredExpensesAmount)}`}
          {activeTab === 'dues' && `Total Dues: ${formatCurrency(totalFilteredDuesAmount)}`}
        </div>
      </div>

      {/* TAB 1: Detailed Expenses Ledger with Date & Time & Edit Amount Option */}
      {activeTab === 'expenses' && (
        <Card className="rounded-md border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <Clock className="h-4 w-4 text-emerald-500" />
                <span>Expenditures Log with Date & Time</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">
                Full chronological audit trail. Use "Edit" to adjust any amount or description.
              </p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {filteredExpenses.length} Records
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-44">Date & Time</TableHead>
                  <TableHead className="w-28">Voucher #</TableHead>
                  <TableHead className="w-28">Category</TableHead>
                  <TableHead>Payee & Description</TableHead>
                  <TableHead className="w-24">Method</TableHead>
                  <TableHead className="text-right w-32">Amount (৳)</TableHead>
                  <TableHead className="w-24 text-right pr-4">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredExpenses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-slate-400 py-10">
                      No matching expenses found for this time period or search filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredExpenses.map((exp) => (
                    <TableRow key={exp.id} className="group">
                      <TableCell className="text-xs text-slate-600 dark:text-slate-300 font-mono">
                        {formatDateTime(exp.expenseDate || exp.createdAt)}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]">
                          {exp.expenseNumber}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] capitalize tracking-wide font-mono">
                          {exp.category?.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {exp.payeeName}
                        </div>
                        {exp.description && (
                          <div className="text-[11px] text-slate-400 truncate max-w-xs">
                            {exp.description}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-xs capitalize text-slate-500">
                        {exp.paymentMethod?.replace('_', ' ')}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(exp.totalAmount)}
                      </TableCell>
                      <TableCell className="text-right pr-4">
                        <div className="flex items-center justify-end space-x-1">
                          <EditExpenseModal
                            expenseId={exp.id}
                            expenseNumber={exp.expenseNumber}
                            payeeName={exp.payeeName}
                            currentAmount={exp.totalAmount}
                            category={exp.category}
                            description={exp.description}
                          />
                          <DeleteExpenseButton
                            expenseId={exp.id}
                            expenseNumber={exp.expenseNumber}
                            payeeName={exp.payeeName}
                            amount={exp.totalAmount}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* TAB 2: Unpaid Dues & Payables Ledger with Date & Time & Edit Option */}
      {activeTab === 'dues' && (
        <Card className="rounded-md border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-rose-500" />
                <span>Creditors & Outstanding Liabilities</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">
                Supplier bills and contractor contracts awaiting settlement. Click "Edit" to adjust bill amounts.
              </p>
            </div>
            <span className="rounded-md bg-rose-500/10 px-2 py-0.5 text-[10px] font-mono font-medium text-rose-600 dark:text-rose-400">
              Total Dues: {formatCurrency(totalFilteredDuesAmount)}
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-44">Bill Date & Time</TableHead>
                  <TableHead className="w-28">Bill / Ref #</TableHead>
                  <TableHead>Creditor Name</TableHead>
                  <TableHead className="w-24">Type</TableHead>
                  <TableHead className="text-right w-28">Total Billed</TableHead>
                  <TableHead className="text-right w-24">Paid</TableHead>
                  <TableHead className="text-right w-28">Balance Due</TableHead>
                  <TableHead className="w-24 text-right pr-4">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.length === 0 && contractors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-slate-400 py-10">
                      No unpaid balances recorded.
                    </TableCell>
                  </TableRow>
                ) : (
                  <>
                    {/* Supplier Invoices */}
                    {filteredInvoices.map((inv) => {
                      const due = parseFloat(inv.outstandingBalance) || 0;
                      return (
                        <TableRow key={inv.id} className="group">
                          <TableCell className="text-xs text-slate-600 dark:text-slate-300 font-mono">
                            {formatDateTime(inv.invoiceDate || inv.createdAt)}
                          </TableCell>
                          <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                            <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]">
                              {inv.invoiceNumber}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {inv.supplierName}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                              Supplier
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs text-slate-700 dark:text-slate-300">
                            {formatCurrency(inv.totalAmount)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(inv.paidAmount)}
                          </TableCell>
                          <TableCell
                            className={`text-right font-mono text-xs font-bold ${
                              due > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'
                            }`}
                          >
                            {formatCurrency(inv.outstandingBalance)}
                          </TableCell>
                          <TableCell className="text-right pr-4">
                            <div className="flex items-center justify-end space-x-1">
                              {due > 0 && (
                                <Link
                                  href={`/payments?supplierId=${inv.supplierId}&invoiceId=${inv.id}`}
                                  title="Pay now"
                                  className="flex h-7 px-2 items-center space-x-1 rounded-md text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-[11px] font-semibold transition-colors"
                                >
                                  <CreditCard className="h-3 w-3" />
                                  <span>Pay</span>
                                </Link>
                              )}
                              <EditInvoiceModal
                                invoiceId={inv.id}
                                invoiceNumber={inv.invoiceNumber}
                                supplierName={inv.supplierName}
                                currentTotal={inv.totalAmount}
                                paidAmount={inv.paidAmount}
                                invoiceDate={inv.invoiceDate}
                                dueDate={inv.dueDate}
                              />
                              <DeleteInvoiceButton
                                invoiceId={inv.id}
                                invoiceNumber={inv.invoiceNumber}
                                supplierName={inv.supplierName}
                                totalAmount={inv.totalAmount}
                              />
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}

                    {/* Contractor Outstanding Dues */}
                    {contractors
                      .filter((c) => parseFloat(c.outstandingBalance) > 0)
                      .map((con) => (
                        <TableRow key={`con-${con.id}`} className="group">
                          <TableCell className="text-xs text-slate-400 font-mono">
                            Ongoing Contract
                          </TableCell>
                          <TableCell className="font-mono text-xs text-slate-400">
                            CON-BAL
                          </TableCell>
                          <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {con.name}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-[10px] uppercase font-mono tracking-wider">
                              Contractor
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs text-slate-500">
                            -
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs text-slate-500">
                            -
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                            {formatCurrency(con.outstandingBalance)}
                          </TableCell>
                          <TableCell className="text-right pr-4">
                            <span className="text-[10px] text-slate-400">Contract</span>
                          </TableCell>
                        </TableRow>
                      ))}
                  </>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* TAB 3: Category Summary Table with % and Averages */}
      {activeTab === 'categories' && (
        <Card className="rounded-md border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <BarChart3 className="h-4 w-4 text-emerald-500" />
                <span>Expenses Aggregated by Category</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Breakdown of total cost, share percentage, and average expense ticket</p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {categoryStats.length} Categories
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead className="w-24 text-center">Transactions</TableHead>
                  <TableHead className="text-right w-36">Total Amount</TableHead>
                  <TableHead className="w-40">Share %</TableHead>
                  <TableHead className="text-right w-36">Average / Txn</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categoryStats.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-slate-400 py-10">
                      No category data available for this filter.
                    </TableCell>
                  </TableRow>
                ) : (
                  categoryStats.map((cat) => (
                    <TableRow key={cat.name} className="group">
                      <TableCell className="text-xs font-semibold capitalize text-slate-900 dark:text-slate-100">
                        {cat.name}
                      </TableCell>
                      <TableCell className="text-center font-mono text-xs text-slate-500">
                        {cat.count}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(cat.amount)}
                      </TableCell>
                      <TableCell className="align-middle">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                            <span>{cat.percent}%</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                              style={{ width: `${Math.min(cat.percent, 100)}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-slate-600 dark:text-slate-400">
                        {formatCurrency(cat.avg)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
