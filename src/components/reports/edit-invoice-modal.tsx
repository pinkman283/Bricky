'use client';

import React, { useState, useTransition } from 'react';
import { Pencil, Loader2, X, Check, Receipt } from 'lucide-react';
import { updateSupplierInvoiceAction } from '@/app/actions/construction-actions';
import { formatCurrency } from '@/lib/utils';

interface EditInvoiceModalProps {
  invoiceId: string;
  invoiceNumber: string;
  supplierName: string;
  currentTotal: string;
  paidAmount: string;
  invoiceDate?: Date | string | null;
  dueDate?: Date | string | null;
}

export function EditInvoiceModal({
  invoiceId,
  invoiceNumber: initialNumber,
  supplierName,
  currentTotal,
  paidAmount,
  invoiceDate: initialInvDate,
  dueDate: initialDueDate,
}: EditInvoiceModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [totalAmount, setTotalAmount] = useState(parseFloat(currentTotal).toString());
  const [invoiceNumber, setInvoiceNumber] = useState(initialNumber);
  const [invoiceDate, setInvoiceDate] = useState(
    initialInvDate ? new Date(initialInvDate).toISOString().split('T')[0] : ''
  );
  const [dueDate, setDueDate] = useState(
    initialDueDate ? new Date(initialDueDate).toISOString().split('T')[0] : ''
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleOpen = () => {
    setTotalAmount(parseFloat(currentTotal).toString());
    setInvoiceNumber(initialNumber);
    setInvoiceDate(initialInvDate ? new Date(initialInvDate).toISOString().split('T')[0] : '');
    setDueDate(initialDueDate ? new Date(initialDueDate).toISOString().split('T')[0] : '');
    setErrorMsg(null);
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    const paidNum = parseFloat(paidAmount) || 0;
    const newTotalNum = parseFloat(totalAmount) || 0;
    if (newTotalNum < paidNum) {
      setErrorMsg(`Amount cannot be less than already paid amount of ${formatCurrency(paidAmount)}`);
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('invoiceId', invoiceId);
      formData.append('totalAmount', totalAmount);
      formData.append('invoiceNumber', invoiceNumber);
      if (invoiceDate) formData.append('invoiceDate', invoiceDate);
      if (dueDate) formData.append('dueDate', dueDate);

      const res = await updateSupplierInvoiceAction(formData);
      if (res && !res.success && res.error) {
        setErrorMsg(res.error);
      } else {
        setIsOpen(false);
      }
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        title="Edit invoice amount or details"
        className="inline-flex items-center space-x-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-400 transition-colors cursor-pointer"
      >
        <Pencil className="h-3 w-3" />
        <span>Edit</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-[#13151f] space-y-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Receipt className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Edit Supplier Invoice
                  </h3>
                  <p className="text-[11px] text-slate-500">{supplierName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-3 border border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                  Already Paid
                </span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(paidAmount)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                  Current Total
                </span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  {formatCurrency(currentTotal)}
                </span>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200/80 p-2.5 text-xs text-rose-700 dark:bg-rose-950/40 dark:border-rose-900/50 dark:text-rose-300">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Total Bill Amount (৳ BDT)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-mono text-slate-900 focus:border-emerald-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  placeholder="e.g. 250000"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Invoice Number
                </label>
                <input
                  type="text"
                  required
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-900 focus:border-emerald-500 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Invoice Date
                  </label>
                  <input
                    type="date"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-hidden dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isPending}
                  className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center space-x-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-600/20 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
