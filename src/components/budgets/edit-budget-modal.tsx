'use client';

import React, { useState, useTransition } from 'react';
import { Pencil, Loader2, X, Check, Calculator } from 'lucide-react';
import { updatePhaseBudgetAction } from '@/app/actions/construction-actions';
import { formatCurrency } from '@/lib/utils';

interface EditBudgetModalProps {
  phaseId: string;
  phaseCode: string;
  phaseName: string;
  currentBudget: string;
  actualSpent: string;
}

export function EditBudgetModal({
  phaseId,
  phaseCode,
  phaseName,
  currentBudget,
  actualSpent,
}: EditBudgetModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [budgetVal, setBudgetVal] = useState(parseFloat(currentBudget).toString());
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    startTransition(async () => {
      const formData = new FormData();
      formData.append('phaseId', phaseId);
      formData.append('plannedBudget', budgetVal);
      await updatePhaseBudgetAction(formData);
      setIsOpen(false);
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        title="Adjust phase budget"
        className="inline-flex items-center space-x-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-400 transition-colors cursor-pointer"
      >
        <Pencil className="h-3 w-3" />
        <span>Adjust</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="w-full max-w-md rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white p-5 shadow-2xl dark:border-[#222038] dark:bg-[#13151f] space-y-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#EDE9FE] dark:border-[#222038]">
              <div className="flex items-center space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Calculator className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#1C1938] dark:text-white">
                    Adjust Phase Budget
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {phaseCode} - {phaseName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-md bg-slate-50 dark:bg-[#161426] p-3 border border-[#EDE9FE] dark:border-[#222038] flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                  Current Actual Spent
                </span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(actualSpent)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                  Current Budget
                </span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {formatCurrency(currentBudget)}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  New Planned Budget (৳ BDT)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={budgetVal}
                  onChange={(e) => setBudgetVal(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-mono text-slate-900 focus:border-[#7047EB] focus:outline-hidden focus:ring-2 focus:ring-[#7047EB]/20 dark:border-[#222038] dark:bg-slate-950 dark:text-slate-100"
                  placeholder="e.g. 500000"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isPending}
                  className="rounded-md px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center space-x-1.5 rounded-md bg-[#7047EB] hover:bg-[#5E35DC] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-xs hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  <span>Save Budget</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
