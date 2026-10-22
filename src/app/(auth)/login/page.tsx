import React from 'react';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { LoginForm } from '@/components/auth/login-form';
import {
  Building2,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
  Lock,
  Layers,
  Sparkles,
  Wallet,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

interface LoginPageProps {
  searchParams?: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const branding = await BrandingRepository.getSettings();
  const resolvedParams = searchParams ? await searchParams : undefined;
  const initialError = resolvedParams?.error;

  return (
    <div className="min-h-screen w-full bg-[#090b10] text-slate-100 flex flex-col lg:flex-row antialiased selection:bg-emerald-500 selection:text-white">
      {/* ========================================================================= */}
      {/* LEFT COLUMN: Clean, Minimalist, User-Friendly Auth Panel                  */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col justify-between px-6 py-10 sm:px-12 lg:px-16 xl:px-24 max-w-2xl mx-auto lg:max-w-none w-full">
        {/* Brand Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md shadow-emerald-600/20 ring-1 ring-white/10">
              {branding.logoUrl ? (
                <img src={branding.logoUrl} alt={branding.appName} className="h-6 w-6 object-contain" />
              ) : (
                <Building2 className="h-5 w-5 text-white" />
              )}
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">{branding.appName}</span>
              <span className="ml-2 inline-flex items-center rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
                Financial OS
              </span>
            </div>
          </div>
          <span className="text-[11px] font-medium text-slate-400 hidden sm:inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Bank-Grade Security
          </span>
        </div>

        {/* Center: Auth Form Container */}
        <div className="my-auto py-10 max-w-sm w-full mx-auto">
          <div className="space-y-2 mb-8 text-left">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome back
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sign in to manage your construction project finances, contractor retentions, and general ledger.
            </p>
          </div>

          {/* Form */}
          <div className="rounded-2xl border border-white/5 bg-[#0f131c]/70 p-6 sm:p-7 shadow-xl backdrop-blur-xl ring-1 ring-white/5">
            <LoginForm initialError={initialError} />
          </div>

          {/* Security & Compliance Callout */}
          <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <Lock className="h-3 w-3 text-emerald-400" />
              <span>256-Bit TLS Encryption</span>
            </span>
            <span className="text-slate-400 font-mono text-[10px]">v1.0.0 Production</span>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="text-left text-[11px] text-slate-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-6">
          <p>© {new Date().getFullYear()} {branding.appName} Systems Inc. All rights reserved.</p>
          <p className="text-slate-400 text-[10px]">Strict Double-Entry Bookkeeping</p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* RIGHT COLUMN: Enterprise Financial Showcase Panel (Desktop lg+)            */}
      {/* ========================================================================= */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[52%] relative bg-[#07080c] border-l border-white/5 overflow-hidden flex-col justify-between p-12 xl:p-16">
        {/* Subtle Architectural Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#ffffff 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        {/* Ambient Subtle Radial Glow */}
        <div className="absolute top-1/4 right-1/4 h-80 w-80 rounded-full bg-emerald-500/10 blur-[140px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/4 h-80 w-80 rounded-full bg-teal-500/10 blur-[140px] pointer-events-none" />

        {/* Top Showcase Header */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-medium text-[11px]">Real-Time General Ledger</span>
          </div>
          <span className="text-xs text-slate-400 font-mono">Balanced: ৳5,000,000.00</span>
        </div>

        {/* Center Showcase: Live Construction Financial Card */}
        <div className="relative z-10 my-auto py-8 max-w-lg w-full mx-auto space-y-6">
          {/* Main Card */}
          <div className="rounded-2xl border border-white/10 bg-[#0f131e]/80 p-6 shadow-2xl backdrop-blur-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div>
                <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Active Residential Development</p>
                <h3 className="text-base font-bold text-white mt-0.5">Gulshan Luxury Villa Residence</h3>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>

            {/* Financial Metrics Strip */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/5 bg-slate-900/60 p-3">
                <p className="text-[10px] font-medium text-slate-400">Total Budget</p>
                <p className="text-sm font-bold text-white font-mono mt-0.5">৳148.5M</p>
              </div>
              <div className="rounded-xl border border-white/5 bg-slate-900/60 p-3">
                <p className="text-[10px] font-medium text-slate-400">Disbursed Draw</p>
                <p className="text-sm font-bold text-emerald-400 font-mono mt-0.5">৳64.2M</p>
              </div>
              <div className="rounded-xl border border-white/5 bg-slate-900/60 p-3">
                <p className="text-[10px] font-medium text-slate-400">Retentions</p>
                <p className="text-sm font-bold text-teal-400 font-mono mt-0.5">৳7.4M</p>
              </div>
            </div>

            {/* Current Phase Progress */}
            <div className="space-y-2 rounded-xl border border-white/5 bg-slate-900/40 p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">Phase 04: Structural RCC & Concreting</span>
                <span className="font-mono text-emerald-400 font-semibold">68%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                  style={{ width: '68%' }}
                />
              </div>
              <p className="text-[10px] text-slate-400 flex items-center justify-between">
                <span>AIA G702 Progress Billing Verified</span>
                <span className="font-mono text-slate-400">৳24.8M / ৳36.5M</span>
              </p>
            </div>
          </div>

          {/* Testimonial / Trust Card */}
          <div className="rounded-2xl border border-white/5 bg-slate-950/40 p-5 backdrop-blur-md space-y-3">
            <p className="text-xs text-slate-300 leading-relaxed italic">
              &ldquo;Bricky completely transformed our residential developments by uniting subcontract progress billing, material inventory drawdowns, and bank reconciliations into a verified double-entry ledger.&rdquo;
            </p>
            <div className="flex items-center justify-between pt-1">
              <div>
                <p className="text-xs font-semibold text-white">Chief Financial Controller</p>
                <p className="text-[11px] text-slate-400">Prime Habitat Construction Group</p>
              </div>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>Verified System</span>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Pills Footer */}
        <div className="relative z-10 flex flex-wrap items-center gap-2 text-[11px] text-slate-400 pt-4 border-t border-white/5">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/5 bg-white/5 px-2.5 py-1 text-slate-300">
            <span className="h-1 w-1 rounded-full bg-emerald-400" />
            Double-Entry General Ledger
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/5 bg-white/5 px-2.5 py-1 text-slate-300">
            <span className="h-1 w-1 rounded-full bg-teal-400" />
            AIA G702 Retention Billing
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/5 bg-white/5 px-2.5 py-1 text-slate-300">
            <span className="h-1 w-1 rounded-full bg-emerald-400" />
            Multi-Provider PostgreSQL
          </span>
        </div>
      </div>
    </div>
  );
}
