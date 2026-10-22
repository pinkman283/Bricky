'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tag, Plus, X, Trash2, Check, Loader2, Search, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { createSupplierCategoryAction, deleteSupplierCategoryAction } from '@/app/actions/construction-actions';
import type { SupplierCategoryItem } from '@/lib/db/repositories/supplier-repository';

interface ManageCategoriesModalProps {
  categories: SupplierCategoryItem[];
  categoryCounts: Record<string, number>;
}

export function ManageCategoriesModal({
  categories: initialCategories,
  categoryCounts,
}: ManageCategoriesModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState<SupplierCategoryItem[]>(initialCategories);
  const [searchQuery, setSearchQuery] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setCategories(initialCategories);
  }, [initialCategories]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) return;

    setErrorMessage(null);
    startTransition(async () => {
      const res = await createSupplierCategoryAction(trimmed);
      if (res.success && res.category) {
        const created = res.category as SupplierCategoryItem;
        setCategories((prev) => {
          if (prev.some((c) => c.value === created.value)) return prev;
          return [...prev, created].sort((a, b) => a.label.localeCompare(b.label));
        });
        setNewCatName('');
      } else {
        setErrorMessage(res.error || 'Failed to add category');
      }
    });
  };

  const handleDelete = (value: string, label: string) => {
    if (!confirm(`Are you sure you want to remove the custom category "${label}"?`)) {
      return;
    }

    setErrorMessage(null);
    startTransition(async () => {
      const res = await deleteSupplierCategoryAction(value);
      if (res.success) {
        setCategories((prev) => prev.filter((c) => c.value !== value));
      } else {
        setErrorMessage(res.error || 'Failed to delete category');
      }
    });
  };

  const filteredCategories = categories.filter((c) =>
    c.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.value.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setIsOpen(true)}
        className="rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:bg-slate-800 transition-all cursor-pointer"
      >
        <Tag className="mr-1.5 h-3.5 w-3.5 text-emerald-500" />
        <span>Manage Categories</span>
      </Button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />

            {/* Modal Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative w-full max-w-lg rounded-3xl border border-slate-200/90 bg-white/98 p-6 shadow-2xl shadow-slate-950/20 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0e111a]/98 z-10 my-8"
            >
              {/* Header */}
              <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-white/[0.06]">
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <Tag className="h-4 w-4" />
                    </div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Supplier Categories
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Manage standard and custom categories for materials and vendors.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Close dialog"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {errorMessage && (
                <div className="mt-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-400 font-medium">
                  {errorMessage}
                </div>
              )}

              {/* Add New Category Quick Form */}
              <form onSubmit={handleCreate} className="pt-4 flex items-center space-x-2">
                <Input
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name (e.g. Glass & Aluminum)"
                  className="text-xs h-9 rounded-xl flex-1"
                />
                <Button
                  type="submit"
                  disabled={isPending || !newCatName.trim()}
                  className="h-9 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 shrink-0 cursor-pointer"
                >
                  {isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
                  ) : (
                    <Plus className="h-3.5 w-3.5 mr-1" />
                  )}
                  <span>Add</span>
                </Button>
              </form>

              {/* Search Filter */}
              <div className="pt-3 pb-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search categories..."
                    className="pl-8 text-xs h-8 rounded-xl bg-slate-50/70 dark:bg-slate-900/50"
                  />
                </div>
              </div>

              {/* Categories List */}
              <div className="max-h-64 overflow-y-auto space-y-1 pr-1 divide-y divide-slate-100 dark:divide-slate-800/60">
                {filteredCategories.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    No matching categories found.
                  </div>
                ) : (
                  filteredCategories.map((cat) => {
                    const count = categoryCounts[cat.value] || 0;
                    return (
                      <div
                        key={cat.value}
                        className="flex items-center justify-between py-2 px-2 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 rounded-xl transition-colors group"
                      >
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                            {cat.label}
                          </span>
                          {cat.isCustom ? (
                            <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-mono font-medium text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                              Custom
                            </span>
                          ) : (
                            <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[9px] font-mono text-slate-500">
                              Standard
                            </span>
                          )}
                        </div>

                        <div className="flex items-center space-x-2">
                          <span className="text-[11px] font-mono text-slate-400">
                            {count} {count === 1 ? 'supplier' : 'suppliers'}
                          </span>

                          {cat.isCustom && count === 0 && (
                            <button
                              type="button"
                              onClick={() => handleDelete(cat.value, cat.label)}
                              disabled={isPending}
                              title="Delete custom category"
                              className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 p-1 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100 dark:border-white/[0.06]">
                <p className="text-[11px] text-slate-400">
                  {categories.length} total categories registered
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  className="h-8 px-4 text-xs font-medium rounded-xl cursor-pointer"
                >
                  Done
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
