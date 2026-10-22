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
import { DeleteMaterialButton } from '@/components/materials/delete-material-button';


export const dynamic = 'force-dynamic';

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
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Materials
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {materialsList.length} Materials
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage material catalog, units of measure, and standard costs.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Materials Table (2 cols) */}
        <Card className="lg:col-span-2 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <Package className="h-4 w-4 text-emerald-500" />
                <span>Material Items</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">List of registered construction materials</p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              BDT (৳)
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">Item Code</TableHead>
                  <TableHead>Material Name</TableHead>
                  <TableHead className="w-28">Category</TableHead>
                  <TableHead className="w-20">Unit</TableHead>
                  <TableHead className="text-right w-36">Standard Cost</TableHead>
                  <TableHead className="text-right w-32">Reorder Level</TableHead>
                  <TableHead className="w-16 text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {materialsList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-slate-400 text-xs">
                      No materials registered yet. Add a material using the form on the right.
                    </TableCell>
                  </TableRow>
                ) : (
                  materialsList.map((m) => (
                    <TableRow key={m.id} className="group hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors">
                      <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] border border-slate-200/70 dark:border-slate-700/70">
                          {m.code}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {m.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-wider">
                          {m.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-slate-600 dark:text-slate-400 uppercase font-semibold">
                        {m.unitOfMeasure}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                        {formatCurrency(m.standardCost)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {Number(m.reorderLevel).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-center w-16 whitespace-nowrap">
                        <div className="flex items-center justify-center">
                          <DeleteMaterialButton materialId={m.id} materialName={m.name} />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Add Material Form (1 col) */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <Plus className="h-4 w-4 text-emerald-500" />
              <span>Add Material</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Add a new material to the catalog
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createMaterialAction} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Item Code
                  </label>
                  <Input
                    name="code"
                    required
                    placeholder="MAT-GRV-01"
                    className="text-xs font-mono uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Category
                  </label>
                  <select
                    name="category"
                    className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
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
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Unit of Measure
                  </label>
                  <select
                    name="unitOfMeasure"
                    className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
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
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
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

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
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

              <Button
                type="submit"
                className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs mt-2"
              >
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
