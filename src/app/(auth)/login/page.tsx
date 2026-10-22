import React from 'react';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { LoginForm } from '@/components/auth/login-form';
import { Building2, ShieldCheck, Lock } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface LoginPageProps {
  searchParams?: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const branding = await BrandingRepository.getSettings();
  const resolvedParams = searchParams ? await searchParams : undefined;
  const initialError = resolvedParams?.error;

  return (
    <div className="relative min-h-screen w-full bg-[#050609] text-slate-100 flex flex-col justify-center items-center px-4 py-12 antialiased selection:bg-emerald-500 selection:text-white overflow-hidden">
      {/* Ambient Atmospheric Horizon Lighting */}
      <div className="absolute top-0 inset-x-0 h-[480px] bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(16,185,129,0.14),transparent_75%)] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-emerald-600/[0.04] blur-[140px] pointer-events-none" />

      {/* Subtle Architectural Micro-Grid Texture */}
      <div
        className="absolute inset-0 opacity-[0.18] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#334155 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Monolithic Premium Card Container */}
      <div className="relative w-full max-w-[420px] animate-fade-in">
        {/* Specular Top Glow Halo */}
        <div className="absolute -top-px left-1/2 -translate-x-1/2 w-48 h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent blur-[1px] z-20 pointer-events-none" />

        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0c0e15]/90 p-7 sm:p-9 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.1)] backdrop-blur-2xl ring-1 ring-black/40">
          {/* Top Edge Specular Reflection */}
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

          {/* Integrated Header */}
          <div className="text-center space-y-3 pb-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-b from-slate-800 to-slate-950 border border-white/10 text-emerald-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_8px_16px_-4px_rgba(0,0,0,0.6)] ring-1 ring-emerald-500/20">
              {branding.logoUrl ? (
                <img src={branding.logoUrl} alt={branding.appName} className="h-7 w-7 object-contain" />
              ) : (
                <Building2 className="h-6 w-6 text-emerald-400" />
              )}
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-b from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                Sign in to {branding.appName}
              </h1>
              <p className="text-xs text-slate-400 mt-1 font-normal tracking-tight">
                Construction Financial Management & Double-Entry Ledger
              </p>
            </div>
          </div>

          {/* Form */}
          <LoginForm initialError={initialError} />
        </div>

        {/* Minimalist Sub-Footer */}
        <div className="mt-6 text-center space-y-1.5 text-slate-500 text-xs">
          <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500/70" />
            <span>Strict Double-Entry Ledger Invariant</span>
            <span className="text-slate-700">•</span>
            <span>Multi-Provider DB</span>
          </div>
          <p className="text-[10px] text-slate-600 font-mono">
            © {new Date().getFullYear()} {branding.appName}. Production Release.
          </p>
        </div>
      </div>
    </div>
  );
}
