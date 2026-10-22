import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthService } from '@/lib/auth/auth-service';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { updateBrandingAction } from '@/app/actions/admin-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Palette, Check, RefreshCw, Building2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function BrandingSettingsPage() {
  await AuthService.requireRole(['super_admin', 'admin']);
  const branding = await BrandingRepository.getSettings();

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2.5">
              <Palette className="h-6 w-6 text-emerald-500" />
              <span>Corporate Branding & Identity</span>
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Dynamic Metadata
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure dynamic company branding, logo assets, and custom theme tokens
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Branding Configuration Form (2 cols) */}
        <Card className="lg:col-span-2 rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Brand Identity Attributes
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Changes persist immediately to PostgreSQL through Drizzle ORM without requiring rebuilds
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <form action={updateBrandingAction} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Application Name
                  </label>
                  <Input
                    name="appName"
                    defaultValue={branding.appName}
                    required
                    className="text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Support Contact Email
                  </label>
                  <Input
                    name="supportEmail"
                    defaultValue={branding.supportEmail || ''}
                    placeholder="support@company.com"
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Application Tagline
                </label>
                <Input
                  name="appDescription"
                  defaultValue={branding.appDescription || ''}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Logo Asset URL
                </label>
                <Input
                  name="logoUrl"
                  defaultValue={branding.logoUrl || ''}
                  placeholder="https://example.com/logo.png or /api/storage?path=..."
                  className="text-xs font-mono"
                />
                <p className="text-[11px] text-slate-400">
                  Leave empty to use the default text-based brand emblem.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Primary Brand Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      name="primaryColor"
                      defaultValue={branding.primaryColor}
                      className="h-9 w-10 cursor-pointer rounded-xl border border-slate-200 dark:border-slate-700 p-0"
                    />
                    <Input
                      name="primaryColorText"
                      defaultValue={branding.primaryColor}
                      className="text-xs font-mono"
                      readOnly
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Accent Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      name="accentColor"
                      defaultValue={branding.accentColor}
                      className="h-9 w-10 cursor-pointer rounded-xl border border-slate-200 dark:border-slate-700 p-0"
                    />
                    <Input
                      name="accentColorText"
                      defaultValue={branding.accentColor}
                      className="text-xs font-mono"
                      readOnly
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Sidebar Theme
                  </label>
                  <select
                    name="sidebarBg"
                    defaultValue={branding.sidebarBg}
                    className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs text-slate-900 shadow-2xs focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-100"
                  >
                    <option value="dark">Obsidian Dark (#0b0d13)</option>
                    <option value="brand">Brand Tone</option>
                    <option value="light">Clean Light</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <Button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs px-6 h-10"
                >
                  <Check className="mr-1.5 h-4 w-4" />
                  <span>Save & Apply Branding</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Live Brand Preview Card (1 col) */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Live Brand Preview
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Real-time rendering in app headers and login cards
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="rounded-2xl border border-slate-800/80 bg-[#0c0e14] p-6 text-center space-y-3 shadow-md">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 text-white font-extrabold text-xl shadow-lg shadow-emerald-500/25 mx-auto">
                {branding.logoUrl ? (
                  <img src={branding.logoUrl} alt="Logo" className="h-9 w-9 object-contain" />
                ) : (
                  <Building2 className="h-7 w-7 text-white" />
                )}
              </div>
              <div>
                <p className="text-lg font-bold text-white tracking-tight">{branding.appName}</p>
                <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wider mt-0.5">
                  Construction Operating System
                </p>
              </div>
            </div>

            <div className="text-xs space-y-2 text-slate-500 dark:text-slate-400">
              <p>
                <strong className="text-slate-700 dark:text-slate-300">Persistence Model:</strong> Stored via Drizzle ORM in table{' '}
                <code className="text-emerald-600 dark:text-emerald-400 font-mono font-semibold">branding_settings</code>.
              </p>
              <p>
                <strong className="text-slate-700 dark:text-slate-300">Cache Invalidation:</strong> Global revalidation occurs upon form submission.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
