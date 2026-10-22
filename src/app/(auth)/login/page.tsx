import React from 'react';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { LoginForm } from '@/components/auth/login-form';
import { Building2, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface LoginPageProps {
  searchParams?: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const branding = await BrandingRepository.getSettings();
  const resolvedParams = searchParams ? await searchParams : undefined;
  const initialError = resolvedParams?.error;

  return (
    <div className="relative min-h-screen w-full bg-[#08090d] text-slate-100 flex flex-col justify-center items-center px-4 py-12 antialiased selection:bg-emerald-500 selection:text-white">
      {/* Subtle ambient lighting behind the card */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[420px] w-[420px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="relative w-full max-w-[420px] space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-lg shadow-emerald-950/50 ring-1 ring-white/10">
            {branding.logoUrl ? (
              <img src={branding.logoUrl} alt={branding.appName} className="h-7 w-7 object-contain" />
            ) : (
              <Building2 className="h-6 w-6 text-white" />
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Sign in to {branding.appName}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Welcome back. Please enter your workspace credentials.
            </p>
          </div>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-slate-800/80 bg-[#10131b]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
          <LoginForm initialError={initialError} />
        </div>

        {/* Security Footer */}
        <div className="text-center space-y-1 text-slate-500 text-xs">
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500/70" />
            <span>256-Bit TLS Encryption • Strict Double-Entry Ledger</span>
          </div>
          <p className="text-[10px] text-slate-600">
            © {new Date().getFullYear()} {branding.appName}. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
