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
  const suppliersList = await SupplierRepository.findAll();

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Material Suppliers & Vendors
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Vendor accounts, procurement categories, and payable liabilities
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Suppliers List (2 cols) */}
        <Card className="lg:col-span-2 border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div className="flex items-center space-x-2">
              <Users2 className="h-5 w-5 text-teal-600" />
              <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
                Authorized Supplier Directory
              </CardTitle>
            </div>
            <span className="text-xs text-slate-500 font-medium">{suppliersList.length} Vendors</span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Code</TableHead>
                  <TableHead>Supplier Name</TableHead>
                  <TableHead className="w-24">Category</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead className="text-right w-32">Balance Due</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suppliersList.map((sup) => (
                  <TableRow key={sup.id}>
                    <TableCell className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {sup.code}
                    </TableCell>
                    <TableCell>
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {sup.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {sup.address || 'Address not listed'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase font-mono">
                        {sup.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600 dark:text-slate-400">
                      <div>{sup.contactPerson || '-'}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{sup.phone}</div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold text-red-600 dark:text-red-400">
                      {formatCurrency(sup.outstandingBalance)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Add Supplier Form (1 col) */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Register New Supplier
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Creates vendor account and links to AP ledger
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createSupplierAction} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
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
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Vendor Code
                  </label>
                  <Input
                    name="code"
                    required
                    placeholder="SUP-002"
                    className="text-xs font-mono uppercase"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Category
                  </label>
                  <select
                    name="category"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="cement">Cement</option>
                    <option value="steel">Steel</option>
                    <option value="bricks">Bricks</option>
                    <option value="aggregates">Aggregates</option>
                    <option value="tiles">Tiles & Marble</option>
                    <option value="paint">Paint</option>
                    <option value="electrical">Electrical</option>
                    <option value="plumbing">Plumbing</option>
                    <option value="general">General</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Contact Person
                  </label>
                  <Input name="contactPerson" placeholder="Representative" className="text-xs" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Phone Number
                  </label>
                  <Input name="phone" placeholder="+88017..." className="text-xs font-mono" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Address
                </label>
                <Input name="address" placeholder="Physical yard / shop address" className="text-xs" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Bank Settlement Details
                </label>
                <Input name="bankDetails" placeholder="Bank, Branch, Account Number" className="text-xs" />
              </div>

              <Button type="submit" className="w-full bg-teal-700 hover:bg-teal-800 text-xs py-2">
                <Plus className="mr-1.5 h-4 w-4" />
                <span>Save Supplier Profile</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
