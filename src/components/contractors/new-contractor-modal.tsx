'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, HardHat, Building2, Phone, Mail, FileText, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createContractorAction } from '@/app/actions/construction-actions';

interface NewContractorModalProps {
  nextCode: string;
  projects?: { id: string; name: string }[];
  variant?: 'button' | 'card';
}

export function NewContractorModal({
  nextCode,
  projects = [],
  variant = 'button',
}: NewContractorModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [withContract, setWithContract] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState('civil');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await createContractorAction(formData);
      if (res && !res.success && res.error) {
        setErrorMessage(res.error);
      } else {
        setIsOpen(false);
        form.reset();
        setWithContract(false);
      }
    });
  };

  return (
    <>
      {variant === 'button' ? (
        <Button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-500/25 hover:from-emerald-500 hover:to-teal-400 active:scale-[0.98] transition-all duration-200 cursor-pointer"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          <span>Add Contractor</span>
        </Button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex flex-col items-center justify-center min-h-[148px] rounded-2xl border-2 border-dashed border-slate-200/90 dark:border-slate-800 hover:border-emerald-500/60 hover:bg-emerald-500/[0.03] dark:hover:bg-emerald-500/[0.05] p-4 transition-all duration-200 group cursor-pointer text-center"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 group-hover:bg-emerald-500/15 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            <Plus className="h-4 w-4" />
          </div>
          <span className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-300 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
            Add New Contractor
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500">
            Register trade subcontractor
          </span>
        </button>
      )}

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
              className="relative w-full max-w-xl rounded-3xl border border-slate-200/90 bg-white/98 p-6 sm:p-7 shadow-2xl shadow-slate-950/20 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0e111a]/98 z-10 my-8 max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-white/[0.06]">
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                      <HardHat className="h-4 w-4" />
                    </div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Add New Contractor
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Register a trade contractor, subcontractor, or engineering firm.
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
                <div className="mt-4 rounded-xl bg-rose-500/10 border border-rose-500/20 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-400 font-medium">
                  {errorMessage}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5 pt-4">
                {/* Contractor Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Contractor / Company Name *
                  </label>
                  <Input
                    name="name"
                    required
                    placeholder="e.g. Bengal Structural Engineering & Civil Works"
                    className="text-xs h-9 rounded-xl"
                  />
                </div>

                {/* Code & Trade */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Contractor Code
                      </label>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-medium">
                        Auto: {nextCode}
                      </span>
                    </div>
                    <Input
                      name="code"
                      placeholder={`e.g. ${nextCode} (leave blank for auto)`}
                      className="text-xs font-mono uppercase h-9 rounded-xl"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Primary Trade *
                    </label>
                    <select
                      name="trade"
                      value={selectedTrade}
                      onChange={(e) => setSelectedTrade(e.target.value)}
                      className="w-full h-9 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                    >
                      <option value="civil">Civil Engineering & RCC Works</option>
                      <option value="electrical">Electrical & Wiring</option>
                      <option value="plumbing">Plumbing & Sanitary</option>
                      <option value="masonry">Masonry & Brickwork</option>
                      <option value="tiles">Tiles, Marble & Flooring</option>
                      <option value="painting">Painting & Surface Coating</option>
                      <option value="carpentry">Carpentry & Woodwork</option>
                      <option value="roofing">Roofing & Waterproofing</option>
                      <option value="hvac">HVAC & Mechanical</option>
                      <option value="general">General Contracting</option>
                    </select>
                  </div>
                </div>

                {/* Contact Person & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Contact Person / Representative
                    </label>
                    <Input
                      name="contactPerson"
                      placeholder="e.g. Engr. Tanvir Ahmed"
                      className="text-xs h-9 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Phone Number
                    </label>
                    <Input
                      name="phone"
                      placeholder="+88017..."
                      className="text-xs font-mono h-9 rounded-xl"
                    />
                  </div>
                </div>

                {/* Email & Tax Number */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Email Address
                    </label>
                    <Input
                      name="email"
                      type="email"
                      placeholder="contractor@example.com"
                      className="text-xs h-9 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Tax / Trade License #
                    </label>
                    <Input
                      name="taxNumber"
                      placeholder="e.g. TRD-2026-99"
                      className="text-xs font-mono h-9 rounded-xl"
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Office / Site Address
                  </label>
                  <Input
                    name="address"
                    placeholder="e.g. Plot 12, Road 4, Sector 7, Uttara, Dhaka"
                    className="text-xs h-9 rounded-xl"
                  />
                </div>

                {/* Bank Details */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Bank Account Details
                  </label>
                  <Input
                    name="bankDetails"
                    placeholder="Bank name, branch, account number & routing"
                    className="text-xs h-9 rounded-xl"
                  />
                </div>

                {/* Optional Initial Contract Agreement Toggle */}
                {projects.length > 0 && (
                  <div className="pt-2">
                    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50 space-y-3">
                      <label className="flex items-center space-x-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          name="createContract"
                          checked={withContract}
                          onChange={(e) => setWithContract(e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                        />
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          Create initial contract agreement for active project
                        </span>
                      </label>

                      {withContract && (
                        <div className="space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                              Project
                            </label>
                            <select
                              name="projectId"
                              className="w-full h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            >
                              {projects.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                              Contract Agreement Title
                            </label>
                            <Input
                              name="contractTitle"
                              defaultValue={`${selectedTrade.toUpperCase()} Subcontract Works`}
                              className="text-xs h-8 rounded-lg"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                Agreed Contract Value (৳)
                              </label>
                              <Input
                                name="agreedAmount"
                                type="number"
                                step="0.01"
                                placeholder="e.g. 500000"
                                defaultValue="500000"
                                className="text-xs font-mono h-8 rounded-lg"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                                Retention Percentage (%)
                              </label>
                              <Input
                                name="retentionPercent"
                                type="number"
                                step="0.01"
                                defaultValue="5.00"
                                className="text-xs font-mono h-8 rounded-lg"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end space-x-2.5 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => setIsOpen(false)}
                    className="h-9 px-4 text-xs font-medium rounded-xl cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="h-9 px-5 text-xs font-semibold rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    {isPending ? (
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="mr-1.5 h-3.5 w-3.5" />
                    )}
                    <span>{isPending ? 'Saving...' : 'Save Contractor'}</span>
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
