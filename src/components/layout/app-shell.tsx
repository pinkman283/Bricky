import React from 'react';
import { Sidebar } from './sidebar';
import { TopNav } from './top-nav';
import { AuthService } from '@/lib/auth/auth-service';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { DatabaseFactory } from '@/lib/db/factory';

interface AppShellProps {
  children: React.ReactNode;
}

export async function AppShell({ children }: AppShellProps) {
  const user = await AuthService.getCurrentUser();
  const branding = await BrandingRepository.getSettings();
  const provider = DatabaseFactory.getProvider();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f8fafc] dark:bg-[#090a0f] text-slate-900 dark:text-slate-100 selection:bg-emerald-500 selection:text-white">
      {/* Sidebar */}
      <Sidebar
        appName={branding.appName}
        logoUrl={branding.logoUrl}
        userRole={user?.role}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden relative">
        {/* Subtle Ambient Radial Light */}
        <div className="absolute top-0 right-1/4 w-[500px] h-[250px] bg-gradient-to-b from-emerald-500/5 via-teal-500/3 to-transparent blur-3xl pointer-events-none" />

        <TopNav user={user} provider={provider} />

        <main className="flex-1 overflow-y-auto px-6 py-6 md:px-8 md:py-8">
          <div className="mx-auto max-w-7xl space-y-6 animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
