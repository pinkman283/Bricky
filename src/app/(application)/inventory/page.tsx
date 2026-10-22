import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { InventoryRepository } from '@/lib/db/repositories/inventory-repository';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Boxes, Plus, ArrowUpRight, ArrowDownRight, PackageCheck } from 'lucide-react';
import { revalidatePath } from 'next/cache';
import { Money } from '@/lib/accounting/decimal-math';

export const dynamic = 'force-dynamic';

async function recordMovementAction(formData: FormData) {
  'use server';
  const projectId = formData.get('projectId') as string;
  const materialId = formData.get('materialId') as string;
  const movementType = formData.get('movementType') as any;
  const quantity = formData.get('quantity') as string;
  const unitCost = formData.get('unitCost') as string;
  const notes = formData.get('notes') as string;

  const q = Money.from(quantity);
  const u = Money.from(unitCost);
  const total = q.mul(u);

  const movementNumber = `MOV-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;

  await InventoryRepository.recordMovement({
    movementNumber,
    projectId,
    materialId,
    movementType,
    quantity: q.toDbPrecision(),
    unitCost: u.toDbPrecision(),
    totalCost: total.toDbPrecision(),
    movementDate: new Date(),
    notes,
  });

  revalidatePath('/inventory');
}

export default async function InventoryPage() {
  const [projectsList, materialsList] = await Promise.all([
    ProjectRepository.findAll(),
    InventoryRepository.findAllMaterials(),
  ]);

  const activeProject = projectsList[0];
  const [projectStock, movementsList] = await Promise.all([
    activeProject ? InventoryRepository.findStockByProject(activeProject.id) : [],
    activeProject ? InventoryRepository.findMovements(activeProject.id) : [],
  ]);

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              On-Site Material Inventory
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Perpetual Stock
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Physical stock counts, weighted-average costing, receipts, and phase consumption
          </p>
        </div>
      </div>

      {/* Materials Stock Balance Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {materialsList.slice(0, 4).map((mat) => (
          <Card key={mat.id} className="rounded-2xl border border-slate-200/70 bg-white/95 p-4 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95 hover:-translate-y-0.5 transition-all duration-200">
            <div className="flex items-center justify-between pb-2">
              <Badge variant="outline" className="font-mono text-[10px]">
                {mat.code}
              </Badge>
              <Badge variant="default" dot className="text-[10px] uppercase">
                {mat.unitOfMeasure}
              </Badge>
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 pt-1 truncate">
              {mat.name}
            </h3>
            <div className="pt-2 space-y-1 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Standard Cost:</span>
                <span className="font-mono font-medium text-slate-900 dark:text-slate-100">{formatCurrency(mat.standardCost)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Reorder Alert:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{Number(mat.reorderLevel)} {mat.unitOfMeasure}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Movements History (2 cols) */}
        <Card className="lg:col-span-2 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
                <Boxes className="h-4 w-4 text-emerald-500" />
                <span>Stock Movements Journal</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">Perpetual material receipt and consumption history</p>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {movementsList.length} Records
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">Ref #</TableHead>
                  <TableHead className="w-24">Date</TableHead>
                  <TableHead>Material</TableHead>
                  <TableHead className="w-24">Type</TableHead>
                  <TableHead className="text-right w-24">Qty</TableHead>
                  <TableHead className="text-right w-24">Unit Cost</TableHead>
                  <TableHead className="text-right w-28">Total Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movementsList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-slate-400 py-8">
                      No stock movements recorded yet. Use the form on the right to log material receipts or installation.
                    </TableCell>
                  </TableRow>
                ) : (
                  (movementsList as any[]).map((row: any) => (
                    <TableRow key={row.movement.id} className="group">
                      <TableCell className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]">
                          {row.movement.movementNumber}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(row.movement.movementDate)}
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {row.material.name}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            row.movement.movementType === 'receipt'
                              ? 'success'
                              : row.movement.movementType === 'consumption'
                              ? 'warning'
                              : 'info'
                          }
                          dot
                          className="text-[10px] uppercase font-mono tracking-wider"
                        >
                          {row.movement.movementType}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {Number(row.movement.quantity).toLocaleString()} {row.material.unitOfMeasure}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-slate-500">
                        {formatCurrency(row.movement.unitCost)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                        {formatCurrency(row.movement.totalCost)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Record Movement Form (1 col) */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <Plus className="h-4 w-4 text-emerald-500" />
              <span>Record Stock Movement</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Updates perpetual inventory stock and weighted average cost
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={recordMovementAction} className="space-y-3.5">
              <input type="hidden" name="projectId" value={activeProject?.id || ''} />

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Material
                </label>
                <select
                  name="materialId"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                >
                  {materialsList.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.unitOfMeasure}) - Std ৳{Number(m.standardCost).toFixed(0)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Movement Type
                </label>
                <select
                  name="movementType"
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                >
                  <option value="receipt">Stock Receipt (Unloading at Site)</option>
                  <option value="consumption">Site Consumption (Installed in Work)</option>
                  <option value="return_to_supplier">Return to Supplier</option>
                  <option value="adjustment">Physical Audit Adjustment</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Quantity
                  </label>
                  <Input
                    name="quantity"
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 500"
                    className="text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Unit Cost (৳)
                  </label>
                  <Input
                    name="unitCost"
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 550"
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Notes / Location Reference
                </label>
                <Input
                  name="notes"
                  placeholder="e.g. Consumed for casting 3rd floor columns"
                  className="text-xs"
                />
              </div>

              <Button
                type="submit"
                className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs mt-2"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                <span>Log Movement & Update Stock</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
