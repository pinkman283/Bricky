import React from 'react';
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
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white flex items-center space-x-2.5">
              <HardDrive className="h-6 w-6 text-[#7047EB] dark:text-[#7C55F8]" />
              <span>Storage Settings</span>
            </h1>
            <span className="inline-flex items-center rounded bg-[#7047EB]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#7047EB] dark:bg-[#7047EB]/20 dark:text-purple-300 border border-[#EDE9FE] dark:border-[#262442]">
              Secure Storage
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage document and file storage settings.
          </p>
        </div>
      </div>

      <div className="max-w-3xl space-y-6">
        {/* Storage Health Status */}
        <Card className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221]">
          <CardHeader className="pb-3 border-b border-[#EDE9FE] dark:border-[#222038]">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                {health.mode === 'supabase' ? (
                  <Cloud className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
                ) : (
                  <Folder className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
                )}
                <CardTitle className="text-sm font-bold text-[#1C1938] dark:text-white capitalize">
                  Storage Provider: {health.mode}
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
            <div className="flex justify-between py-1.5 border-b border-[#EDE9FE] dark:border-[#222038]">
              <span className="font-semibold text-slate-500">Target Container:</span>
              <span className="font-mono font-semibold text-[#1C1938] dark:text-white">{health.bucketOrDir}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-[#EDE9FE] dark:border-[#222038]">
              <span className="font-semibold text-slate-500">Adapter Diagnostics:</span>
              <span className="text-[#1C1938] dark:text-white">{health.details || 'Normal operation'}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="font-semibold text-slate-500">Access Control:</span>
              <span className="text-[#1C1938] dark:text-white">
                Private Authenticated Streaming via <code className="text-emerald-600 dark:text-emerald-400 font-mono font-semibold">/api/storage</code>
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Security Architecture Guidelines */}
        <div className="rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-white/95 p-5 shadow-xs backdrop-blur-md dark:border-[#222038] dark:bg-[#131221] space-y-3">
          <div className="flex items-center space-x-2 text-xs font-bold text-[#1C1938] dark:text-white">
            <ShieldCheck className="h-4 w-4 text-[#7047EB] dark:text-[#7C55F8]" />
            <span>Storage Security</span>
          </div>
          <ul className="text-xs text-slate-500 space-y-2 list-disc list-inside">
            <li>
              <strong>Private Documents:</strong> Invoices and receipts are kept private and secure.
            </li>
            <li>
              <strong>Safe File Access:</strong> File requests strictly validate file paths.
            </li>
            <li>
              <strong>Supported Formats:</strong> PDF documents and image files (JPEG, PNG, WebP) are supported.
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
