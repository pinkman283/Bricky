'use client';

import React, { useState, useTransition } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatCurrency } from '@/lib/utils';
import { HardHat, Plus, FileText, Loader2, Sparkles, Building2 } from 'lucide-react';
import { createContractorBillAction, createContractorAction } from '@/app/actions/construction-actions';

interface ContractorSidePanelProps {
  contractsList: any[];
  projectsList: any[];
  nextContractorCode: string;
}

export function ContractorSidePanel({
  contractsList,
  projectsList,
  nextContractorCode,
}: ContractorSidePanelProps) {
  const [activeTab, setActiveTab] = useState<'bill' | 'contractor'>(
    contractsList.length === 0 ? 'contractor' : 'bill'
  );
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [withContract, setWithContract] = useState(true);
  const [selectedTrade, setSelectedTrade] = useState('civil');

  const handleContractorSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const res = await createContractorAction(formData);
      if (res && !res.success && res.error) {
        setErrorMessage(res.error);
      } else {
        form.reset();
        setActiveTab('bill');
      }
    });
  };

  const handleBillSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      try {
        await createContractorBillAction(formData);
        form.reset();
      } catch (err: any) {
        setErrorMessage(err?.message || 'Failed to record bill');
      }
    });
  };

  return (
    <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95 overflow-hidden">
      {/* Tabs Header */}
      <div className="flex border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 p-1.5 gap-1.5">
        <button
          type="button"
          onClick={() => {
            setActiveTab('bill');
            setErrorMessage(null);
          }}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'bill'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-2xs border border-slate-200/60 dark:border-slate-700/60'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Record Bill</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('contractor');
            setErrorMessage(null);
          }}
          className={`flex-1 flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'contractor'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-2xs border border-slate-200/60 dark:border-slate-700/60'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <HardHat className="h-3.5 w-3.5 text-emerald-500" />
          <span>New Contractor</span>
        </button>
      </div>

      <CardHeader className="pb-3 pt-4">
        <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center space-x-2">
          {activeTab === 'bill' ? (
            <>
              <FileText className="h-4 w-4 text-emerald-500" />
              <span>Add Contractor Bill</span>
            </>
          ) : (
            <>
              <HardHat className="h-4 w-4 text-emerald-500" />
              <span>Register Contractor</span>
            </>
          )}
        </CardTitle>
        <CardDescription className="text-xs text-slate-500">
          {activeTab === 'bill'
            ? 'Record a certified milestone or progress bill'
            : 'Add a new trade subcontractor to the directory'}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {errorMessage && (
          <div className="mb-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 px-3 py-2 text-xs text-rose-600 dark:text-rose-400 font-medium">
            {errorMessage}
          </div>
        )}

        {activeTab === 'bill' ? (
          /* Contractor Bill Form */
          contractsList.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <HardHat className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  No Active Contract Agreements
                </p>
                <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                  To record contractor bills, register a contractor and agreement first.
                </p>
              </div>
              <Button
                type="button"
                onClick={() => setActiveTab('contractor')}
                className="h-8 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                <span>Add Contractor Now</span>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleBillSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Contract Agreement
                </label>
                <select
                  name="contractId"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                >
                  {contractsList.map((c: any) => (
                    <option key={c.contract.id} value={c.contract.id}>
                      {c.contract.contractNumber} - {c.contractor.name} ({formatCurrency(c.contract.agreedAmount)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Bill #
                </label>
                <Input
                  name="billNumber"
                  required
                  placeholder="e.g. BILL-01"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Gross Bill Amount (৳)
                </label>
                <Input
                  name="grossAmount"
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 500000"
                  className="text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Retention (৳)
                  </label>
                  <Input
                    name="retentionAmount"
                    type="number"
                    step="0.01"
                    defaultValue="25000"
                    className="text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Advance Deduct (৳)
                  </label>
                  <Input
                    name="advanceDeduction"
                    type="number"
                    step="0.01"
                    defaultValue="0"
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isPending}
                className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs mt-2 cursor-pointer"
              >
                {isPending ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="mr-1.5 h-4 w-4" />
                )}
                <span>{isPending ? 'Saving...' : 'Save Contractor Bill'}</span>
              </Button>
            </form>
          )
        ) : (
          /* Quick Add Contractor Form */
          <form onSubmit={handleContractorSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Contractor Name *
              </label>
              <Input
                name="name"
                required
                placeholder="e.g. Apex Civil Works Ltd"
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Code
                  </label>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-medium">
                    Auto: {nextContractorCode}
                  </span>
                </div>
                <Input
                  name="code"
                  placeholder={`e.g. ${nextContractorCode}`}
                  className="text-xs font-mono uppercase"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Trade
                </label>
                <select
                  name="trade"
                  value={selectedTrade}
                  onChange={(e) => setSelectedTrade(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-2.5 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                >
                  <option value="civil">Civil</option>
                  <option value="electrical">Electrical</option>
                  <option value="plumbing">Plumbing</option>
                  <option value="masonry">Masonry</option>
                  <option value="tiles">Tiles & Marble</option>
                  <option value="painting">Painting</option>
                  <option value="carpentry">Carpentry</option>
                  <option value="roofing">Roofing</option>
                  <option value="general">General</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Contact Person
                </label>
                <Input name="contactPerson" placeholder="Representative" className="text-xs" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Phone Number
                </label>
                <Input name="phone" placeholder="+88017..." className="text-xs font-mono" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Address
              </label>
              <Input name="address" placeholder="Office or site address" className="text-xs" />
            </div>

            {/* Optional Initial Contract */}
            {projectsList.length > 0 && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50 space-y-2.5">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="createContract"
                    checked={withContract}
                    onChange={(e) => setWithContract(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                  <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                    Create contract agreement for project
                  </span>
                </label>

                {withContract && (
                  <div className="space-y-2 pt-1 border-t border-slate-200/60 dark:border-slate-800">
                    <select
                      name="projectId"
                      className="w-full h-8 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                    >
                      {projectsList.map((p: any) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>

                    <Input
                      name="contractTitle"
                      defaultValue={`${selectedTrade.toUpperCase()} Subcontract Agreement`}
                      className="text-[11px] h-8 rounded-lg"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        name="agreedAmount"
                        type="number"
                        step="0.01"
                        placeholder="Agreed ৳"
                        defaultValue="500000"
                        className="text-[11px] font-mono h-8 rounded-lg"
                      />
                      <Input
                        name="retentionPercent"
                        type="number"
                        step="0.01"
                        placeholder="Retention %"
                        defaultValue="5.00"
                        className="text-[11px] font-mono h-8 rounded-lg"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <Button
              type="submit"
              disabled={isPending}
              className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs mt-2 cursor-pointer"
            >
              {isPending ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-1.5 h-4 w-4" />
              )}
              <span>{isPending ? 'Registering...' : 'Register Contractor'}</span>
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
