'use client';

import React, { useState, useTransition } from 'react';
import { Plus, Check, X, Loader2, Sparkles, Tag } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { createSupplierCategoryAction } from '@/app/actions/construction-actions';

export interface CategoryOption {
  value: string;
  label: string;
  isCustom?: boolean;
}

interface SupplierCategorySelectProps {
  categories: CategoryOption[];
  defaultValue?: string;
  name?: string;
}

export function SupplierCategorySelect({
  categories: initialCategories,
  defaultValue = 'cement',
  name = 'category',
}: SupplierCategorySelectProps) {
  const [categories, setCategories] = useState<CategoryOption[]>(initialCategories);
  const [selectedValue, setSelectedValue] = useState<string>(defaultValue);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '__add_new__') {
      setIsAddingNew(true);
      setError(null);
    } else {
      setSelectedValue(val);
    }
  };

  const handleCreateCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setError('Please enter a category name');
      return;
    }

    setError(null);
    startTransition(async () => {
      const res = await createSupplierCategoryAction(trimmed);
      if (res.success && res.category) {
        const created = res.category as CategoryOption;
        setCategories((prev) => {
          if (prev.some((c) => c.value === created.value)) return prev;
          return [...prev, created].sort((a, b) => a.label.localeCompare(b.label));
        });
        setSelectedValue(created.value);
        setNewCategoryName('');
        setIsAddingNew(false);
      } else {
        setError(res.error || 'Failed to add category');
      }
    });
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center space-x-1">
          <span>Category *</span>
        </label>
        {!isAddingNew ? (
          <button
            type="button"
            onClick={() => {
              setIsAddingNew(true);
              setError(null);
            }}
            className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 inline-flex items-center space-x-0.5 transition-colors cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            <span>New Category</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setIsAddingNew(false);
              setError(null);
            }}
            className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 inline-flex items-center space-x-0.5 cursor-pointer"
          >
            <X className="h-3 w-3" />
            <span>Cancel</span>
          </button>
        )}
      </div>

      {!isAddingNew ? (
        <select
          name={name}
          value={selectedValue}
          onChange={handleSelectChange}
          className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
        >
          {categories.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label} {cat.isCustom ? '• (Custom)' : ''}
            </option>
          ))}
          <option value="__add_new__" className="font-semibold text-emerald-600 dark:text-emerald-400">
            + Add New Category...
          </option>
        </select>
      ) : (
        <div className="space-y-1.5 animate-in fade-in duration-150">
          <div className="flex items-center space-x-1.5">
            <Input
              value={newCategoryName}
              onChange={(e) => {
                setNewCategoryName(e.target.value);
                if (error) setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleCreateCategory();
                } else if (e.key === 'Escape') {
                  setIsAddingNew(false);
                }
              }}
              autoFocus
              placeholder="e.g. Glass & Aluminum"
              className="text-xs h-9 rounded-xl flex-1"
            />
            <Button
              type="button"
              disabled={isPending || !newCategoryName.trim()}
              onClick={handleCreateCategory}
              className="h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs cursor-pointer shrink-0"
            >
              {isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5 mr-1" />
              )}
              <span>{isPending ? 'Saving...' : 'Add'}</span>
            </Button>
          </div>

          {error && (
            <p className="text-[10px] text-rose-500 font-medium pl-1">{error}</p>
          )}

          {/* Hidden input to maintain form state if submitted during inline addition */}
          <input type="hidden" name={name} value={selectedValue} />
        </div>
      )}
    </div>
  );
}
