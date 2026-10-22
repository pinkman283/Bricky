import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthService } from '@/lib/auth/auth-service';
import { StorageService } from '@/lib/storage';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HardDrive, CheckCircle2, ShieldCheck, Folder, Cloud } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function StorageSettingsPage() {
  await AuthService.requireRole(['super_admin', 'admin']);
  const health = await StorageService.getHealth();

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2.5">
              <HardDrive className="h-6 w-6 text-emerald-500" />
              <span>Document Storage Architecture</span>
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Private Access
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Secure storage adapters for construction invoices, receipts, and structural attachments
          </p>
        </div>
      </div>

      <div className="max-w-3xl space-y-6">
        {/* Storage Health Status */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                {health.mode === 'supabase' ? (
                  <Cloud className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Folder className="h-4 w-4 text-emerald-500" />
                )}
                <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100 capitalize">
                  Active Storage Engine: {health.mode}
                </CardTitle>
              </div>
              <Badge
                variant={health.status === 'healthy' ? 'success' : 'warning'}
                dot
                className="text-[10px] uppercase font-mono tracking-wider"
              >
                {health.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-4 space-y-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="font-semibold text-slate-500">Target Container:</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{health.bucketOrDir}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="font-semibold text-slate-500">Adapter Diagnostics:</span>
              <span className="text-slate-900 dark:text-slate-100">{health.details || 'Normal operation'}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="font-semibold text-slate-500">Access Control:</span>
              <span className="text-slate-900 dark:text-slate-100">
                Private Authenticated Streaming via <code className="text-emerald-600 dark:text-emerald-400 font-mono font-semibold">/api/storage</code>
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Security Architecture Guidelines */}
        <div className="rounded-2xl border border-slate-200/70 bg-white/95 p-5 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95 space-y-3">
          <div className="flex items-center space-x-2 text-xs font-bold text-slate-900 dark:text-slate-100">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <span>Document Security & Privacy Policies</span>
          </div>
          <ul className="text-xs text-slate-500 space-y-2 list-disc list-inside">
            <li>
              <strong>Private Financial Documents:</strong> Invoices, vouchers, and bills are never served over predictable public URLs.
            </li>
            <li>
              <strong>Directory Traversal Shield:</strong> Local file requests strictly reject path alterations (<code className="font-mono">../</code>).
            </li>
            <li>
              <strong>MIME Sanitization:</strong> Only PDF documents and validated images (JPEG, PNG, WebP) are accepted for financial attachments.
            </li>
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
