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
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  ArrowRightLeft,
  ShieldCheck,
  ShieldAlert,
  Server,
  Zap,
} from 'lucide-react';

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
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center space-x-2">
            <Database className="h-6 w-6 text-teal-600" />
            <span>Database Infrastructure & Provider Management</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Unified Drizzle ORM PostgreSQL connection factory, diagnostics, and multi-provider controls
          </p>
        </div>
      </div>

      {/* Active Database Health Card */}
      <Card
        className={`border p-5 ${
          health.status === 'healthy'
            ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20'
            : 'border-rose-200 bg-rose-50/50 dark:border-rose-900 dark:bg-rose-950/20'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-3">
            {health.status === 'healthy' ? (
              <CheckCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-400 mt-0.5" />
            ) : (
              <AlertTriangle className="h-6 w-6 text-rose-600 dark:text-rose-400 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="text-lg font-bold text-slate-900 dark:text-slate-100 capitalize">
                  Active Provider: {health.provider} PostgreSQL
                </span>
                <Badge
                  variant={health.status === 'healthy' ? 'success' : 'destructive'}
                  className="text-xs uppercase font-mono"
                >
                  {health.status}
                </Badge>
              </div>
              <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
                Safe Target: {health.safeIdentifier}
              </p>
              <p className="text-xs text-slate-500">
                Response Latency: <span className="font-mono font-semibold">{health.latencyMs}ms</span> | Last Verified: {new Date(health.lastChecked).toLocaleTimeString('en-GB')}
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
      </Card>

      {/* Provider Details & Dual Integration Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Local PostgreSQL Environment */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Server className="h-5 w-5 text-teal-600" />
                <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Development: Local PostgreSQL
                </CardTitle>
              </div>
              {currentProvider === 'local' && (
                <Badge variant="default" className="text-[10px] uppercase bg-teal-700">
                  Active
                </Badge>
              )}
            </div>
            <CardDescription className="text-xs text-slate-500">
              Containerized PostgreSQL 16 Alpine via Docker Compose
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Masked Connection String
              </label>
              <Input value={localConnString} readOnly className="text-xs font-mono bg-slate-50 dark:bg-slate-900" />
            </div>

            <div className="text-xs text-slate-500 space-y-1">
              <p>• <strong>Docker Service:</strong> <code className="text-teal-600 font-mono">postgres:16-alpine</code> (Port 5432)</p>
              <p>• <strong>Driver:</strong> <code className="text-teal-600 font-mono">postgres.js</code> pooler</p>
            </div>

            {currentProvider !== 'local' && (
              <form
                action={async () => {
                  'use server';
                  await switchDatabaseProviderAction('local');
                }}
              >
                <Button type="submit" variant="outline" className="w-full text-xs">
                  <ArrowRightLeft className="mr-1.5 h-4 w-4" />
                  <span>Switch Active Provider to Local</span>
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Supabase Production Environment */}
        <Card className="border border-slate-200 dark:border-slate-800">
          <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-teal-600" />
                <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Production: Supabase PostgreSQL
                </CardTitle>
              </div>
              {currentProvider === 'supabase' && (
                <Badge variant="default" className="text-[10px] uppercase bg-teal-700">
                  Active
                </Badge>
              )}
            </div>
            <CardDescription className="text-xs text-slate-500">
              Managed Supabase Cloud Database with Connection Pooler (Port 6543)
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Masked Connection String
              </label>
              <Input value={supabaseConnString} readOnly className="text-xs font-mono bg-slate-50 dark:bg-slate-900" />
            </div>

            <div className="text-xs text-slate-500 space-y-1">
              <p>• <strong>Driver Configuration:</strong> <code className="text-teal-600 font-mono">prepare: false</code> for transaction pooler mode</p>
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
                  className="w-full bg-teal-700 hover:bg-teal-800 text-xs"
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
      <Card className="border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900 dark:bg-amber-950/30">
        <div className="flex items-start space-x-3 text-xs text-amber-900 dark:text-amber-200">
          <ShieldAlert className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-sm">
              Critical Architecture Rule: Strict Data Separation Between Providers
            </p>
            <p>
              Local PostgreSQL and Supabase PostgreSQL operate as independent databases. Switching providers does <strong>not</strong> synchronize or copy records. Transactions recorded in Supabase will not automatically appear locally, and failed writes are never silently redirected across databases.
            </p>
          </div>
        </div>
      </Card>
    </AppShell>
  );
}
