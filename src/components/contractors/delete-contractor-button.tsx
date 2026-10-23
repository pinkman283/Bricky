'use client';

import React, { useTransition } from 'react';
import { Trash2, Loader2 } from 'lucide-react';
import { deleteContractorAction } from '@/app/actions/construction-actions';

interface DeleteContractorButtonProps {
  contractorId: string;
  contractorName: string;
}

export function DeleteContractorButton({ contractorId, contractorName }: DeleteContractorButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!confirm(`Are you sure you want to delete contractor "${contractorName}"? This action cannot be undone.`)) {
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('contractorId', contractorId);
      const res = await deleteContractorAction(formData);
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
        title={`Delete ${contractorName}`}
        aria-label={`Delete ${contractorName}`}
        className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 disabled:opacity-50 transition-colors cursor-pointer"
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
