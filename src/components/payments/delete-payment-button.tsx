'use client';

import React, { useTransition } from 'react';
import { Trash2, Loader2 } from 'lucide-react';
import { deletePaymentAction } from '@/app/actions/construction-actions';

interface DeletePaymentButtonProps {
  paymentId: string;
  paymentNumber: string;
  payeeName: string;
  amount: string;
}

export function DeletePaymentButton({
  paymentId,
  paymentNumber,
  payeeName,
  amount,
}: DeletePaymentButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !confirm(
        `Are you sure you want to delete payment "${paymentNumber}" to ${payeeName}? This will safely revert allocated invoice balances, recalculate vendor debt, and reverse the cash/bank ledger journal entry.`
      )
    ) {
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('paymentId', paymentId);
      const res = await deletePaymentAction(formData);
      if (res && !res.success && res.error) {
        alert(res.error);
      }
    });
  };

  return (
    <form onSubmit={handleDelete}>
      <button
        type="submit"
        disabled={isPending}
        title={`Delete payment ${paymentNumber}`}
        aria-label={`Delete payment ${paymentNumber}`}
        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 disabled:opacity-50 transition-colors cursor-pointer"
      >
        {isPending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-rose-500" />
        ) : (
          <Trash2 className="h-3.5 w-3.5" />
        )}
      </button>
    </form>
  );
}
