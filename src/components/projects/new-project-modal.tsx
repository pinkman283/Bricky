'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, Building2, Home, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { createProjectAction } from '@/app/actions/construction-actions';

export function NewProjectModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const templateOptions = [
    {
      value: 'streamlined_6',
      label: 'Single Building / Villa (6 Phases)',
      badge: 'Single Building',
    },
    {
      value: 'comprehensive_12',
      label: 'Commercial / Multi-Storey (12 Phases)',
      badge: 'Commercial',
    },
    {
      value: 'renovation_4',
      label: 'Renovation & Fit-Out (4 Phases)',
      badge: 'Renovation',
    },
    {
      value: 'custom',
      label: 'Custom (Blank Slate)',
      badge: 'Custom',
    },
  ];

  return (
    <>
      <Button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center justify-center rounded-md bg-[#7047EB] hover:bg-[#5E35DC] px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-xs hover:bg-[#5E35DC] active:scale-[0.98] transition-all duration-200 cursor-pointer"
      >
        <Plus className="mr-1.5 h-4 w-4" />
        <span>New Project</span>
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
              className="relative w-full max-w-xl rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/98 p-6 sm:p-8 shadow-2xl shadow-slate-950/20 backdrop-blur-2xl dark:border-[#222038] dark:bg-[#131221] z-10 my-8"
            >
              {/* Header */}
              <div className="flex items-start justify-between pb-4 border-b border-[#EDE9FE] dark:border-[#201E35]">
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#7047EB]/10 text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <h2 className="text-base font-bold text-[#1C1938] dark:text-white">
                      New Project
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Enter project details and budget.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-md p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Close dialog"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Form */}
              <form
                action={async (formData) => {
                  await createProjectAction(formData);
                  setIsOpen(false);
                }}
                className="space-y-4 pt-5"
              >
                {/* Scope Template */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Project Template
                  </label>
                  <Select
                    name="phaseTemplate"
                    defaultValue="streamlined_6"
                    options={templateOptions}
                  />
                </div>

                {/* Project Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Project Name
                  </label>
                  <Input
                    name="name"
                    required
                    placeholder="e.g. Northstar Tower or Lakeview Villa"
                    className="h-10 text-xs rounded-md"
                  />
                </div>

                {/* Code & Location */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Code
                    </label>
                    <Input
                      name="code"
                      required
                      placeholder="e.g. PRJ-2026-03"
                      className="h-10 text-xs font-mono uppercase rounded-md"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Location
                    </label>
                    <Input
                      name="location"
                      placeholder="e.g. Sector 4, Lakeview"
                      className="h-10 text-xs rounded-md"
                    />
                  </div>
                </div>

                {/* Total Budget */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Total Budget (৳)
                  </label>
                  <Input
                    name="totalBudget"
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 15000000"
                    className="h-10 text-xs font-mono rounded-md"
                  />
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Start Date
                    </label>
                    <Input name="startDate" type="date" className="h-10 text-xs rounded-md" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Target End Date
                    </label>
                    <Input name="plannedCompletionDate" type="date" className="h-10 text-xs rounded-md" />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end space-x-3 pt-3 border-t border-[#EDE9FE] dark:border-[#201E35]">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsOpen(false)}
                    className="h-10 px-4 text-xs font-medium rounded-md"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="h-10 px-5 text-xs font-semibold rounded-md bg-[#7047EB] hover:bg-[#5E35DC] text-white shadow-md shadow-xs"
                  >
                    <Plus className="mr-1.5 h-4 w-4" />
                    <span>Create Project</span>
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
