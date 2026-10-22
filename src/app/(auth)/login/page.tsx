import React from 'react';
import { loginAction } from '@/app/actions/auth-actions';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock, Mail, HardHat, ShieldCheck, ArrowRight, Sparkles, Building2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const branding = await BrandingRepository.getSettings();

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#07090e] px-4 py-12 sm:px-6 lg:px-8 overflow-hidden selection:bg-emerald-500 selection:text-white">
      {/* Ambient Gradient Mesh Lighting */}
      <div className="absolute -top-48 -left-48 h-96 w-96 rounded-full bg-emerald-500/15 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-48 -right-48 h-96 w-96 rounded-full bg-teal-500/15 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-emerald-600/5 blur-[160px] pointer-events-none" />

      <div className="relative w-full max-w-md space-y-7 animate-fade-in">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 text-white shadow-lg shadow-emerald-500/25 ring-4 ring-emerald-500/10">
            {branding.logoUrl ? (
              <img src={branding.logoUrl} alt={branding.appName} className="h-9 w-9 object-contain" />
            ) : (
              <Building2 className="h-7 w-7 text-white" />
            )}
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">{branding.appName}</h1>
            <p className="text-xs uppercase tracking-widest text-emerald-400 font-semibold mt-1">
              Construction Financial Operating System
            </p>
          </div>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-white/10 bg-[#0d1017]/80 p-6 sm:p-8 shadow-2xl backdrop-blur-2xl">
          <div className="space-y-1 text-center pb-5">
            <h2 className="text-lg font-bold text-white tracking-tight">Sign In to Workspace</h2>
            <p className="text-xs text-slate-400">
              Access double-entry ledger & project finances
            </p>
          </div>

          <form action={loginAction} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Corporate Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
                <Input
                  name="email"
                  type="email"
                  defaultValue="admin@bricky.construction"
                  placeholder="name@company.com"
                  required
                  className="pl-10 h-10 rounded-xl bg-slate-900/80 border-slate-700/80 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Password</label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
                <Input
                  name="password"
                  type="password"
                  defaultValue="admin123456"
                  placeholder="••••••••••••"
                  required
                  className="pl-10 h-10 rounded-xl bg-slate-900/80 border-slate-700/80 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500/40 focus-visible:border-emerald-500"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold shadow-lg shadow-emerald-600/30 text-xs tracking-wide active:scale-[0.98] transition-all duration-200 mt-2"
            >
              <span>Sign In Securely</span>
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>

          {/* Quick Demo Credentials Assistant */}
          <div className="mt-6 rounded-xl border border-white/5 bg-slate-900/50 p-3.5 space-y-2.5 text-xs text-slate-400">
            <div className="flex items-center space-x-1.5 font-semibold text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>Development Workspace Profiles</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80 space-y-0.5">
                <p className="font-semibold text-emerald-400">Super Admin</p>
                <p className="text-slate-300 font-mono text-[10px] truncate">admin@bricky.construction</p>
                <p className="text-slate-500 font-mono text-[10px]">admin123456</p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80 space-y-0.5">
                <p className="font-semibold text-emerald-400">Accountant</p>
                <p className="text-slate-300 font-mono text-[10px] truncate">accountant@bricky.construction</p>
                <p className="text-slate-500 font-mono text-[10px]">accountant123456</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
