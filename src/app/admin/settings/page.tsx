import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthService } from '@/lib/auth/auth-service';
import { ApplicationSettingsRepository } from '@/lib/db/repositories/settings-repository';
import { updateSettingsAction } from '@/app/actions/admin-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sliders, Check, Info } from 'lucide-react';

export default async function SystemSettingsPage() {
  await AuthService.requireRole(['super_admin', 'admin']);

  const [currency, symbol, timezone, dateFormat] = await Promise.all([
    ApplicationSettingsRepository.getByKey('default_currency'),
    ApplicationSettingsRepository.getByKey('currency_symbol'),
    ApplicationSettingsRepository.getByKey('timezone'),
    ApplicationSettingsRepository.getByKey('date_format'),
  ]);

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2">
            <Sliders className="h-6 w-6 text-teal-600" />
            <span>General Application Configuration</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Regional locales, reporting currency, numbering sequences, and accounting defaults
          </p>
        </div>
      </div>

      <div className="max-w-3xl space-y-6">
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Regional & Financial Parameters
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Configures default currency rendering and timezone calculations across all modules
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <form action={updateSettingsAction} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Default Currency Code
                  </label>
                  <Input
                    name="default_currency"
                    defaultValue={currency || 'BDT'}
                    required
                    className="text-xs font-mono uppercase"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Currency Symbol
                  </label>
                  <Input
                    name="currency_symbol"
                    defaultValue={symbol || '৳'}
                    required
                    className="text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Timezone
                  </label>
                  <select
                    name="timezone"
                    defaultValue={timezone || 'Asia/Dhaka'}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="Asia/Dhaka">Asia/Dhaka (GMT+6)</option>
                    <option value="UTC">UTC (Universal Time)</option>
                    <option value="Asia/Kolkata">Asia/Kolkata (GMT+5:30)</option>
                    <option value="Asia/Dubai">Asia/Dubai (GMT+4)</option>
                    <option value="America/New_York">America/New_York (EST)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Display Date Format
                  </label>
                  <select
                    name="date_format"
                    defaultValue={dateFormat || 'DD/MM/YYYY'}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY (22/10/2026)</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD (2026-10-22)</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY (10/22/2026)</option>
                  </select>
                </div>
              </div>

              {/* Accounting Policy Notice */}
              <div className="rounded-md border border-sky-200 bg-sky-50/70 p-3 text-xs text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200 flex items-start space-x-2">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" />
                <p>
                  <strong>Accounting Standard Requirement:</strong> Modifying the display currency setting adjusts formatting and labels only. Existing transaction numbers in the general ledger remain unchanged to preserve historical accounting fidelity.
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="submit" className="bg-teal-700 hover:bg-teal-800 text-xs px-5">
                  <Check className="mr-1.5 h-4 w-4" />
                  <span>Update System Configuration</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
