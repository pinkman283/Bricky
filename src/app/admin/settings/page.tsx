import React from 'react';
import Link from 'next/link';
import { AuthService } from '@/lib/auth/auth-service';
import { ApplicationSettingsRepository } from '@/lib/db/repositories/settings-repository';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { updateSettingsAction } from '@/app/actions/admin-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sliders, Check, Info, Globe, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function SystemSettingsPage() {
  await AuthService.requireRole(['super_admin', 'admin']);

  const [currency, symbol, timezone, dateFormat, branding] = await Promise.all([
    ApplicationSettingsRepository.getByKey('default_currency'),
    ApplicationSettingsRepository.getByKey('currency_symbol'),
    ApplicationSettingsRepository.getByKey('timezone'),
    ApplicationSettingsRepository.getByKey('date_format'),
    BrandingRepository.getSettings(),
  ]);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white flex items-center space-x-2.5">
              <Sliders className="h-6 w-6 text-[#7047EB] dark:text-[#7C55F8]" />
              <span>Application Settings</span>
            </h1>
            <span className="inline-flex items-center rounded bg-[#7047EB]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 border border-[#EDE9FE] dark:border-[#262442]">
              Preferences
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure currency, timezone, favicon, and formatting defaults.
          </p>
        </div>
      </div>

      <div className="max-w-3xl space-y-6">
        {/* Favicon & Brand Identity Quick Card */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <CardHeader className="pb-3 border-b border-[#EDE9FE] dark:border-[#222038]">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white flex items-center space-x-2">
                  <Globe className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
                  <span>Favicon & Visual Identity</span>
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Manage your browser tab icon, company logo mark, and application branding.
                </CardDescription>
              </div>
              <Link href="/admin/branding#favicon">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs h-8 border-[#EDE9FE] dark:border-[#262442] text-[#7047EB] dark:text-purple-300 hover:bg-[#F5F3FF] dark:hover:bg-[#1C1938] cursor-pointer"
                >
                  <span>Customize Favicon</span>
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Favicon Status */}
              <div className="flex items-center space-x-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/30">
                <div className="h-10 w-10 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 flex items-center justify-center p-2 shadow-2xs overflow-hidden shrink-0">
                  <img
                    src={branding?.faviconUrl || branding?.logoUrl || '/favicon.svg'}
                    alt="Favicon"
                    className="h-6 w-6 object-contain"
                  />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    Browser Favicon
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {branding?.faviconUrl ? 'Custom Icon Active' : 'Default Branded SVG'}
                  </p>
                </div>
              </div>

              {/* Brand Logo Status */}
              <div className="flex items-center space-x-3 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/30">
                <div className="h-10 w-10 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 flex items-center justify-center p-1.5 shadow-2xs overflow-hidden shrink-0">
                  {branding?.logoUrl ? (
                    <img
                      src={branding.logoUrl}
                      alt={branding.appName || 'Logo'}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div
                      className="flex h-7 w-7 items-center justify-center rounded text-white font-bold text-xs"
                      style={{ backgroundColor: branding?.primaryColor || '#7047eb' }}
                    >
                      {(branding?.appName || 'B').charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {branding?.appName || 'Bricky'}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {branding?.logoUrl ? 'Custom Logo Active' : 'Dynamic Text Monogram'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Regional & Currency Settings */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <CardHeader className="pb-3 border-b border-[#EDE9FE] dark:border-[#222038]">
            <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white">
              Regional & Currency Settings
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Set the default currency and timezone for your organization.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <form action={updateSettingsAction} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Default Currency Code
                  </label>
                  <Input
                    name="default_currency"
                    defaultValue={currency || 'BDT'}
                    required
                    className="text-xs font-mono uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Timezone
                  </label>
                  <select
                    name="timezone"
                    defaultValue={timezone || 'Asia/Dhaka'}
                    className="w-full rounded-md border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-[#7047EB] focus:outline-none focus:ring-2 focus:ring-[#7047EB]/20 dark:border-[#222038] dark:bg-[#131221] dark:text-slate-100"
                  >
                    <option value="Asia/Dhaka">Asia/Dhaka (GMT+6)</option>
                    <option value="UTC">UTC (Universal Time)</option>
                    <option value="Asia/Kolkata">Asia/Kolkata (GMT+5:30)</option>
                    <option value="Asia/Dubai">Asia/Dubai (GMT+4)</option>
                    <option value="America/New_York">America/New_York (EST)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Display Date Format
                  </label>
                  <select
                    name="date_format"
                    defaultValue={dateFormat || 'DD/MM/YYYY'}
                    className="w-full rounded-md border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-[#7047EB] focus:outline-none focus:ring-2 focus:ring-[#7047EB]/20 dark:border-[#222038] dark:bg-[#131221] dark:text-slate-100"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY (22/10/2026)</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD (2026-10-22)</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY (10/22/2026)</option>
                  </select>
                </div>
              </div>

              {/* Accounting Policy Notice */}
              <div className="rounded-md border border-sky-500/20 bg-sky-50/60 p-3 text-xs text-sky-900 dark:border-sky-500/20 dark:bg-sky-950/20 dark:text-sky-200 flex items-start space-x-2.5">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-sky-500" />
                <p className="text-[11px] leading-relaxed">
                  <strong>Accounting Standard Invariant:</strong> Modifying the display currency setting adjusts formatting and presentation labels only. Existing transaction numbers in the general ledger remain unchanged to preserve historical accounting fidelity.
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  className="rounded-md bg-[#7047EB] hover:bg-[#5E35DC] text-white font-semibold shadow-md shadow-xs text-xs px-6 h-10"
                >
                  <Check className="mr-1.5 h-4 w-4" />
                  <span>Update System Configuration</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
