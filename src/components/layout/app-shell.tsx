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
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950 font-sans">
      {/* Sidebar */}
      <Sidebar
        appName={branding.appName}
        logoUrl={branding.logoUrl}
        userRole={user?.role}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopNav user={user} provider={provider} />
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="mx-auto max-w-7xl space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
