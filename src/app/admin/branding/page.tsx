import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthService } from '@/lib/auth/auth-service';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { updateBrandingAction } from '@/app/actions/admin-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Palette, Check, RefreshCw } from 'lucide-react';

export default async function BrandingSettingsPage() {
  await AuthService.requireRole(['super_admin', 'admin']);
  const branding = await BrandingRepository.getSettings();

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2">
            <Palette className="h-6 w-6 text-teal-600" />
            <span>Corporate Branding & Identity</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Configure dynamic company branding, logo assets, and custom theme tokens
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Branding Configuration Form (2 cols) */}
        <Card className="lg:col-span-2 border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Brand Identity Attributes
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Changes persist immediately to PostgreSQL through Drizzle ORM without requiring rebuilds
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <form action={updateBrandingAction} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Application Name
                  </label>
                  <Input
                    name="appName"
                    defaultValue={branding.appName}
                    required
                    className="text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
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

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Application Description
                </label>
                <Input
                  name="appDescription"
                  defaultValue={branding.appDescription || ''}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Logo Asset URL
                </label>
                <Input
                  name="logoUrl"
                  defaultValue={branding.logoUrl || ''}
                  placeholder="https://example.com/logo.png or /uploads/..."
                  className="text-xs font-mono"
                />
                <p className="text-[11px] text-slate-500">
                  Leave empty to use the default text-based brand emblem.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Primary Brand Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      name="primaryColor"
                      defaultValue={branding.primaryColor}
                      className="h-8 w-10 cursor-pointer rounded border border-slate-300 dark:border-slate-700 p-0"
                    />
                    <Input
                      name="primaryColorText"
                      defaultValue={branding.primaryColor}
                      className="text-xs font-mono"
                      readOnly
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Accent Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      name="accentColor"
                      defaultValue={branding.accentColor}
                      className="h-8 w-10 cursor-pointer rounded border border-slate-300 dark:border-slate-700 p-0"
                    />
                    <Input
                      name="accentColorText"
                      defaultValue={branding.accentColor}
                      className="text-xs font-mono"
                      readOnly
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Sidebar Theme
                  </label>
                  <select
                    name="sidebarBg"
                    defaultValue={branding.sidebarBg}
                    className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <option value="dark">Professional Dark (Slate 900)</option>
                    <option value="brand">Brand Tone</option>
                    <option value="light">Clean Light</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <Button type="submit" className="bg-teal-700 hover:bg-teal-800 text-xs px-5">
                  <Check className="mr-1.5 h-4 w-4" />
                  <span>Save & Apply Branding</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Live Brand Preview Card (1 col) */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <CardTitle className="text-base font-semibold text-slate-800 dark:text-slate-100">
              Live Brand Preview
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              How your brand renders in the application header and login screen
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="rounded-lg border border-slate-800 bg-slate-900 p-4 text-center space-y-3">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-white font-black text-xl shadow-md mx-auto">
                {branding.logoUrl ? (
                  <img src={branding.logoUrl} alt="Logo" className="h-8 w-8 object-contain" />
                ) : (
                  branding.appName.charAt(0)
                )}
              </div>
              <div>
                <p className="text-lg font-bold text-white">{branding.appName}</p>
                <p className="text-xs text-teal-400 font-medium">Construction Financial Management</p>
              </div>
            </div>

            <div className="text-xs space-y-2 text-slate-500 dark:text-slate-400">
              <p>
                <strong className="text-slate-700 dark:text-slate-300">Persistence Model:</strong> Stored via Drizzle ORM in table{' '}
                <code className="text-teal-600 font-mono">branding_settings</code>.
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
