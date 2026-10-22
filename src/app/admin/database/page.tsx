import React from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthService } from '@/lib/auth/auth-service';
import { DatabaseFactory, type DatabaseProvider } from '@/lib/db/factory';
import { testDatabaseConnectionAction, switchDatabaseProviderAction } from '@/app/actions/admin-actions';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Database,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ArrowRightLeft,
  ShieldCheck,
  ShieldAlert,
  Server,
  Zap,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function DatabaseSettingsPage() {
  await AuthService.requireRole(['super_admin', 'admin']);

  const health = await DatabaseFactory.getHealth();
  const currentProvider = DatabaseFactory.getProvider();

  const localConnString = DatabaseFactory.maskConnectionString(
    DatabaseFactory.getConnectionString('local')
  );
  const supabaseConnConfigured = Boolean(
    process.env.SUPABASE_DATABASE_URL || process.env.SUPABASE_DIRECT_URL
  );
  const supabaseConnString = supabaseConnConfigured
    ? DatabaseFactory.maskConnectionString(DatabaseFactory.getConnectionString('supabase'))
    : 'Not configured in environment variables';

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2.5">
              <Database className="h-6 w-6 text-emerald-500" />
              <span>Database Provider Controls</span>
            </h1>
            <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Drizzle Multi-Provider
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Unified Drizzle ORM PostgreSQL connection factory, diagnostics, and multi-provider controls
          </p>
        </div>
      </div>

      {/* Active Database Health Card */}
      <div
        className={`rounded-2xl border p-5 shadow-xs backdrop-blur-md transition-all ${
          health.status === 'healthy'
            ? 'border-emerald-500/30 bg-emerald-50/60 dark:border-emerald-500/20 dark:bg-emerald-950/20'
            : 'border-rose-500/30 bg-rose-50/60 dark:border-rose-500/20 dark:bg-rose-950/20'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-xs mt-0.5 ${
                health.status === 'healthy'
                  ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/20 text-rose-600 dark:text-rose-400'
              }`}
            >
              {health.status === 'healthy' ? (
                <CheckCircle2 className="h-6 w-6" />
              ) : (
                <AlertTriangle className="h-6 w-6" />
              )}
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2.5">
                <span className="text-base font-bold text-slate-900 dark:text-slate-100 capitalize">
                  Active Provider: {health.provider} PostgreSQL
                </span>
                <Badge
                  variant={health.status === 'healthy' ? 'success' : 'destructive'}
                  dot
                  className="text-[10px] uppercase font-mono tracking-wider"
                >
                  {health.status}
                </Badge>
              </div>
              <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
                Safe Target: <span className="font-semibold text-slate-900 dark:text-slate-200">{health.safeIdentifier}</span>
              </p>
              <p className="text-xs text-slate-500 font-mono">
                Response Latency: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{health.latencyMs}ms</span> | Last Verified: {new Date(health.lastChecked).toLocaleTimeString('en-GB')}
              </p>
              {health.version && (
                <p className="text-[11px] text-slate-500 font-mono">
                  Engine: {health.version}
                </p>
              )}
              {health.error && (
                <p className="text-xs text-rose-600 font-mono pt-1">
                  Error: {health.error}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Provider Details & Dual Integration Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Local PostgreSQL Environment */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <Server className="h-4 w-4 text-emerald-500" />
                <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Development: Local PostgreSQL
                </CardTitle>
              </div>
              {currentProvider === 'local' && (
                <Badge variant="success" dot className="text-[10px] uppercase">
                  Active
                </Badge>
              )}
            </div>
            <CardDescription className="text-xs text-slate-500">
              Containerized PostgreSQL 16 Alpine via Docker Compose / Local Port 5432
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Masked Connection String
              </label>
              <Input value={localConnString} readOnly className="text-xs font-mono bg-slate-50/70 dark:bg-slate-900/60" />
            </div>

            <div className="text-xs text-slate-500 space-y-1">
              <p>• <strong>Driver:</strong> <code className="text-emerald-600 dark:text-emerald-400 font-mono font-semibold">postgres.js</code> socket / pooler</p>
              <p>• <strong>Isolation:</strong> Strictly local database instance</p>
            </div>

            {currentProvider !== 'local' && (
              <form
                action={async () => {
                  'use server';
                  await switchDatabaseProviderAction('local');
                }}
              >
                <Button type="submit" variant="outline" className="w-full text-xs h-10">
                  <ArrowRightLeft className="mr-1.5 h-4 w-4" />
                  <span>Switch Active Provider to Local</span>
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Supabase Production Environment */}
        <Card className="rounded-2xl border border-slate-200/70 bg-white/95 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-[#11131b]/95">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <Zap className="h-4 w-4 text-teal-500" />
                <CardTitle className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Production: Supabase PostgreSQL
                </CardTitle>
              </div>
              {currentProvider === 'supabase' && (
                <Badge variant="success" dot className="text-[10px] uppercase">
                  Active
                </Badge>
              )}
            </div>
            <CardDescription className="text-xs text-slate-500">
              Managed Supabase Cloud Database with Transaction Pooler (Port 6543)
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Masked Connection String
              </label>
              <Input value={supabaseConnString} readOnly className="text-xs font-mono bg-slate-50/70 dark:bg-slate-900/60" />
            </div>

            <div className="text-xs text-slate-500 space-y-1">
              <p>• <strong>Driver Configuration:</strong> <code className="text-emerald-600 dark:text-emerald-400 font-mono font-semibold">prepare: false</code> for transaction pooler mode</p>
              <p>• <strong>Security:</strong> Direct credentials never exposed to client-side bundles</p>
            </div>

            {currentProvider !== 'supabase' && (
              <form
                action={async () => {
                  'use server';
                  await switchDatabaseProviderAction('supabase');
                }}
              >
                <Button
                  type="submit"
                  disabled={!supabaseConnConfigured}
                  className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-md shadow-emerald-600/20 text-xs"
                >
                  <ArrowRightLeft className="mr-1.5 h-4 w-4" />
                  <span>Switch Active Provider to Supabase</span>
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Non-Negotiable Data Separation Notice */}
      <div className="rounded-2xl border border-amber-500/25 bg-amber-50/60 p-4 dark:border-amber-500/20 dark:bg-amber-950/20">
        <div className="flex items-start space-x-3 text-xs text-amber-900 dark:text-amber-200">
          <ShieldAlert className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-xs uppercase tracking-wide">
              Critical Architecture Rule: Strict Data Separation Between Providers
            </p>
            <p className="text-[11px] text-amber-800/90 dark:text-amber-300/80 leading-relaxed">
              Local PostgreSQL and Supabase PostgreSQL operate as independent databases. Switching providers does <strong>not</strong> synchronize or copy records. Transactions recorded in Supabase will not automatically appear locally, and failed writes are never silently redirected across databases.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
