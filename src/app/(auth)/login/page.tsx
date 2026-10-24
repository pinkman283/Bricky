import React from 'react';
import { BrandingRepository, DEFAULT_BRANDING } from '@/lib/db/repositories/branding-repository';
import { LoginForm } from '@/components/auth/login-form';
import { Building2 } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface LoginPageProps {
  searchParams?: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  let branding = DEFAULT_BRANDING;
  try {
    branding = await BrandingRepository.getSettings();
  } catch {}
  const resolvedParams = searchParams ? await searchParams : undefined;
  const initialError = resolvedParams?.error;

  return (
    <div className="relative min-h-screen w-full bg-[#0C0A18] text-[#F4F2FF] flex flex-col justify-center items-center px-4 py-12 antialiased selection:bg-[#7047EB] selection:text-white overflow-hidden">
      {/* Ambient FinSet Iris Horizon Lighting */}
      <div className="absolute top-0 inset-x-0 h-[480px] bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(112,71,235,0.22),transparent_75%)] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-[#7047EB]/[0.08] blur-[140px] pointer-events-none" />

      {/* Subtle Micro-Grid */}
      <div
        className="absolute inset-0 opacity-[0.15] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#4E2FA5 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Boxy Clean Login Card */}
      <div className="relative w-full max-w-[420px] animate-fade-in">
        <div className="absolute -top-px left-1/2 -translate-x-1/2 w-48 h-[2px] bg-gradient-to-r from-transparent via-[#8E6BF7] to-transparent blur-[1px] z-20 pointer-events-none" />

        <div className="relative overflow-hidden rounded-md border border-[#262442] bg-[#131224]/95 p-7 sm:p-9 shadow-2xl backdrop-blur-2xl ring-1 ring-black/40">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

          {/* Integrated Header */}
          <div className="text-center space-y-3 pb-6">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-gradient-to-b from-[#1C1938] to-[#0C0A18] border border-[#2C294D] text-[#8E6BF7] shadow-md shadow-[#7047EB]/20 ring-1 ring-[#7047EB]/30">
              {branding.logoUrl ? (
                <img src={branding.logoUrl} alt={branding.appName} className="h-6 w-6 object-contain" />
              ) : (
                <Building2 className="h-5 w-5 text-[#8E6BF7]" />
              )}
            </div>

            <div className="space-y-1">
              <h1 className="text-xl font-bold tracking-tight text-white">
                {branding.appName}
              </h1>
              <p className="text-xs text-slate-400">
                Sign in to manage projects and financials
              </p>
            </div>
          </div>

          <LoginForm initialError={initialError} supportEmail={branding.supportEmail} />
        </div>
      </div>
    </div>
  );
}
