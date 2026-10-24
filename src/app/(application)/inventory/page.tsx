import React from 'react';
import Link from 'next/link';
import { InventoryRepository } from '@/lib/db/repositories/inventory-repository';
import { getActiveProject } from '@/lib/project/active-project';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import { Boxes, Plus, ArrowUpRight, ArrowDownRight, PackageCheck, Package, ArrowRight } from 'lucide-react';
import { revalidatePath } from 'next/cache';
import { Money } from '@/lib/accounting/decimal-math';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const getCategoryColor = (category?: string) => {
  switch (category?.toLowerCase()) {
    case 'cement':
      return 'text-sky-700 dark:text-sky-400 bg-sky-500/10 border-sky-500/20';
    case 'steel':
      return 'text-purple-700 dark:text-purple-400 bg-purple-500/10 border-purple-500/20';
    case 'bricks':
      return 'text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/20';
    case 'aggregates':
    case 'sand':
      return 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-[#7047EB]/20';
    case 'electrical':
    case 'plumbing':
      return 'text-indigo-700 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
    default:
      return 'text-slate-700 dark:text-slate-300 bg-slate-500/10 border-slate-500/20';
  }
};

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
  const [{ activeProject }, materialsList] = await Promise.all([
    getActiveProject(),
    InventoryRepository.findAllMaterials().catch(() => []),
  ]);

  const [projectStock, movementsList] = await Promise.all([
    activeProject ? InventoryRepository.findStockByProject(activeProject.id).catch(() => []) : [],
    activeProject ? InventoryRepository.findMovements(activeProject.id).catch(() => []) : [],
  ]);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white">
              Inventory
            </h1>
            <span className="inline-flex items-center rounded bg-[#7047EB]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 border border-[#EDE9FE] dark:border-[#262442]">
              Stock Status
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track material inventory levels and usage.
          </p>
        </div>
      </div>

      {/* Materials Stock Balance Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Package className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Core Material Standards
            </h2>
          </div>
          <Link
            href="/materials"
            className="inline-flex items-center text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 group"
          >
            <span>All Materials ({materialsList.length})</span>
            <ArrowRight className="ml-1 h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {materialsList.slice(0, 4).map((mat) => (
            <Card
              key={mat.id}
              className="group relative rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 p-4 shadow-xs backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#7047EB]/30 dark:border-[#222038] dark:bg-[#131221] dark:hover:border-[#7047EB]/30 flex flex-col justify-between"
            >
              <div>
                {/* Top Row: Code, Category, Unit */}
                <div className="flex items-center justify-between gap-2 pb-2">
                  <div className="flex items-center space-x-1.5 min-w-0">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200 border border-[#EDE9FE] dark:border-[#222038] dark:border-slate-700/80 shrink-0">
                      {mat.code}
                    </span>
                    <span
                      className={cn(
                        'rounded-md px-1.5 py-0.5 text-[10px] font-semibold border capitalize truncate',
                        getCategoryColor(mat.category)
                      )}
                    >
                      {mat.category}
                    </span>
                  </div>
                  <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 border border-[#7047EB]/20 shrink-0">
                    {mat.unitOfMeasure}
                  </span>
                </div>

                {/* Title: 2-line wrapped, fully legible, no cutting off */}
                <div className="pt-1">
                  <h3
                    title={mat.name}
                    className="text-sm font-bold text-[#1C1938] dark:text-white leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors"
                  >
                    {mat.name}
                  </h3>
                </div>
              </div>

              {/* Metrics Section: High Contrast, Structured, Beautiful */}
              <div className="mt-3.5 pt-3 border-t border-[#EDE9FE] dark:border-[#201E35] space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Standard Cost
                  </span>
                  <div className="text-right">
                    <span className="font-mono text-sm font-bold text-[#1C1938] dark:text-white">
                      {formatCurrency(mat.standardCost)}
                    </span>
                    <span className="text-[11px] font-normal text-slate-400 dark:text-slate-500 ml-1">
                      / {mat.unitOfMeasure}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Reorder Alert
                  </span>
                  <span className="rounded-md bg-amber-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-amber-700 dark:text-amber-400 border border-amber-500/20">
                    {Number(mat.reorderLevel).toLocaleString()} {mat.unitOfMeasure}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Movements History (2 cols) */}
        <Card className="lg:col-span-2 rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div className="space-y-0.5">
              <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white flex items-center space-x-2">
                <Boxes className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
                <span>Stock Movements</span>
              </CardTitle>
              <p className="text-[11px] text-slate-500">History of materials received and used on site</p>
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
                      No stock movements recorded yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  (movementsList as any[]).map((row: any) => (
                    <TableRow key={row.movement.id} className="group">
                      <TableCell className="font-mono text-xs font-semibold text-[#1C1938] dark:text-white">
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[11px]">
                          {row.movement.movementNumber}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {formatDate(row.movement.movementDate)}
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-[#1C1938] dark:text-white">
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
                      <TableCell className="text-right font-mono text-xs font-semibold text-[#1C1938] dark:text-white">
                        {Number(row.movement.quantity).toLocaleString()} {row.material.unitOfMeasure}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-slate-500">
                        {formatCurrency(row.movement.unitCost)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs font-bold text-[#1C1938] dark:text-white">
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
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white flex items-center space-x-2">
              <Plus className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
              <span>Log Movement</span>
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Record materials received or used
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={recordMovementAction} className="space-y-3.5">
              <input type="hidden" name="projectId" value={activeProject?.id || ''} />

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Material
                </label>
                <select
                  name="materialId"
                  required
                  className="w-full rounded-md border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-[#7047EB] focus:outline-none focus:ring-2 focus:ring-[#7047EB]/20 dark:border-[#222038] dark:bg-[#131221] dark:text-slate-100"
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
                  className="w-full rounded-md border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-[#7047EB] focus:outline-none focus:ring-2 focus:ring-[#7047EB]/20 dark:border-[#222038] dark:bg-[#131221] dark:text-slate-100"
                >
                  <option value="receipt">Received (Stock In)</option>
                  <option value="consumption">Used on Site (Stock Out)</option>
                  <option value="return_to_supplier">Returned to Supplier</option>
                  <option value="adjustment">Inventory Adjustment</option>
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
                  Notes
                </label>
                <Input
                  name="notes"
                  placeholder="e.g. Used for 3rd floor casting"
                  className="text-xs"
                />
              </div>

              <Button
                type="submit"
                className="w-full h-10 rounded-md bg-[#7047EB] hover:bg-[#5E35DC] text-white font-semibold shadow-md shadow-xs text-xs mt-2"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                <span>Save Stock Movement</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
