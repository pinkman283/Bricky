import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { SupplierRepository } from '@/lib/db/repositories/supplier-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/utils';
import { Users2, Plus, Phone, Mail, Building } from 'lucide-react';
import { revalidatePath } from 'next/cache';
import { DeleteSupplierButton } from '@/components/suppliers/delete-supplier-button';
import { SupplierCategorySelect } from '@/components/suppliers/supplier-category-select';
import { ManageCategoriesModal } from '@/components/suppliers/manage-categories-modal';

export const dynamic = 'force-dynamic';

async function createSupplierAction(formData: FormData) {
  'use server';
  const name = formData.get('name') as string;
  const code = formData.get('code') as string;
  const category = formData.get('category') as string;
  const contactPerson = formData.get('contactPerson') as string;
  const phone = formData.get('phone') as string;
  const email = formData.get('email') as string;
  const address = formData.get('address') as string;
  const bankDetails = formData.get('bankDetails') as string;

  await SupplierRepository.create({
    name,
    code,
    category,
    contactPerson,
    phone,
    email,
    address,
    bankDetails,
    outstandingBalance: '0.0000',
  });

  revalidatePath('/suppliers');
}

export default async function SuppliersPage() {
  const [suppliersList, nextSupplierCode, categoriesList, categoryCounts] = await Promise.all([
    SupplierRepository.findAll(),
    SupplierRepository.generateNextCode(),
    SupplierRepository.getCategories(),
    SupplierRepository.getCategoryCounts(),
  ]);

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Suppliers
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {suppliersList.length} Suppliers
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage material suppliers, vendor categories, and outstanding balances.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <ManageCategoriesModal
            categories={categoriesList}
            categoryCounts={categoryCounts}
          />
        </div>
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Suppliers List (2 cols) */}
        <Card className="lg:col-span-2 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <Users2 className="h-4 w-4 text-emerald-500" />
                <span>Supplier List</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Overview of all active suppliers and balances</p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              BDT (৳)
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Code</TableHead>
                  <TableHead>Supplier Name</TableHead>
                  <TableHead className="w-28">Category</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead className="text-right w-36">Balance</TableHead>
                  <TableHead className="w-16 text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suppliersList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-slate-400 text-xs">
                      No suppliers registered yet. Add a supplier using the form on the right.
                    </TableCell>
                  </TableRow>
                ) : (
                  suppliersList.map((sup) => (
                    <TableRow key={sup.id} className="group hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors">
                      <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] border border-slate-200/70 dark:border-slate-700/70">
                          {sup.code}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {sup.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {sup.address || 'Address not listed'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                          {sup.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-slate-600 dark:text-slate-400">
                        <div className="font-medium text-slate-800 dark:text-slate-200">{sup.contactPerson || '-'}</div>
                        <div className="text-[11px] text-slate-500 font-mono">{sup.phone || '-'}</div>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-rose-600 dark:text-rose-400 tabular-nums whitespace-nowrap">
                        {formatCurrency(sup.outstandingBalance)}
                      </TableCell>
                      <TableCell className="text-center w-16 whitespace-nowrap">
                        <div className="flex items-center justify-center">
                          <DeleteSupplierButton supplierId={sup.id} supplierName={sup.name} />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Add Supplier Form (1 col) */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <Plus className="h-4 w-4 text-emerald-500" />
              <span>Add Supplier</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Add a new material or service supplier
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createSupplierAction} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Supplier Name
                </label>
                <Input
                  name="name"
                  required
                  placeholder="e.g. BSRM Steels Ltd"
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Vendor Code
                    </label>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-medium">
                      Auto: {nextSupplierCode}
                    </span>
                  </div>
                  <Input
                    name="code"
                    placeholder={`e.g. ${nextSupplierCode} (leave blank for auto)`}
                    className="text-xs font-mono uppercase"
                  />
                </div>
                <SupplierCategorySelect categories={categoriesList} />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Contact Person
                  </label>
                  <Input name="contactPerson" placeholder="Representative" className="text-xs" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Phone Number
                  </label>
                  <Input name="phone" placeholder="+88017..." className="text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Address
                </label>
                <Input name="address" placeholder="Office / shop address" className="text-xs" />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Bank Details
                </label>
                <Input name="bankDetails" placeholder="Bank, Branch, Account Number" className="text-xs" />
              </div>

              <Button
                type="submit"
                className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs mt-2"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                <span>Add Supplier</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
