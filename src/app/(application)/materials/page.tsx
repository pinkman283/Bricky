import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { InventoryRepository } from '@/lib/db/repositories/inventory-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/utils';
import { Package, Plus } from 'lucide-react';
import { revalidatePath } from 'next/cache';
import { Money } from '@/lib/accounting/decimal-math';

async function createMaterialAction(formData: FormData) {
  'use server';
  const name = formData.get('name') as string;
  const code = formData.get('code') as string;
  const category = formData.get('category') as string;
  const unitOfMeasure = formData.get('unitOfMeasure') as string;
  const standardCost = formData.get('standardCost') as string;
  const reorderLevel = formData.get('reorderLevel') as string;

  await InventoryRepository.createMaterial({
    name,
    code,
    category,
    unitOfMeasure,
    standardCost: Money.from(standardCost || 0).toDbPrecision(),
    reorderLevel: Money.from(reorderLevel || 0).toDbPrecision(),
  });

  revalidatePath('/materials');
}

export default async function MaterialsPage() {
  const materialsList = await InventoryRepository.findAllMaterials();

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Construction Materials Catalog
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Standard unit costs, bill of quantities (BOQ) categories, and reorder thresholds
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Materials Table (2 cols) */}
        <Card className="lg:col-span-2 border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div className="flex items-center space-x-2">
              <Package className="h-5 w-5 text-teal-600" />
              <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
                Material Items Master
              </CardTitle>
            </div>
            <span className="text-xs text-slate-500 font-medium">{materialsList.length} Items</span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">Item Code</TableHead>
                  <TableHead>Material Name</TableHead>
                  <TableHead className="w-24">Category</TableHead>
                  <TableHead className="w-20">Unit</TableHead>
                  <TableHead className="text-right w-32">Standard Cost</TableHead>
                  <TableHead className="text-right w-28">Reorder Level</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {materialsList.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {m.code}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {m.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase font-mono">
                        {m.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600 uppercase">
                      {m.unitOfMeasure}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                      {formatCurrency(m.standardCost)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-slate-500">
                      {Number(m.reorderLevel).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Add Material Form (1 col) */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Add Material Item
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Registers item into catalog with unit of measure and standard rate
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createMaterialAction} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Material Name
                </label>
                <Input
                  name="name"
                  required
                  placeholder="e.g. 1/2'' Gravel Chips"
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Item Code
                  </label>
                  <Input
                    name="code"
                    required
                    placeholder="MAT-GRV-01"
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
                    <option value="sand">Sand</option>
                    <option value="aggregates">Aggregates</option>
                    <option value="tiles">Tiles</option>
                    <option value="paint">Paint</option>
                    <option value="electrical">Electrical</option>
                    <option value="plumbing">Plumbing</option>
                    <option value="finishing">Finishing</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Unit of Measure
                  </label>
                  <select
                    name="unitOfMeasure"
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="bags">Bags</option>
                    <option value="tons">Tons</option>
                    <option value="pcs">Pieces (Pcs)</option>
                    <option value="cft">Cubic Feet (CFT)</option>
                    <option value="sqft">Square Feet (Sqft)</option>
                    <option value="litres">Litres</option>
                    <option value="kg">Kilograms (KG)</option>
                    <option value="meters">Meters</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Standard Cost (৳)
                  </label>
                  <Input
                    name="standardCost"
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 175"
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Reorder Threshold Level
                </label>
                <Input
                  name="reorderLevel"
                  type="number"
                  step="0.01"
                  defaultValue="100"
                  className="text-xs font-mono"
                />
              </div>

              <Button type="submit" className="w-full bg-teal-700 hover:bg-teal-800 text-xs py-2">
                <Plus className="mr-1.5 h-4 w-4" />
                <span>Add Material Item</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
