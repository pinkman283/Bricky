import React from 'react';
import { Sidebar } from './sidebar';
import { TopNav } from './top-nav';
import { SidebarProvider } from './sidebar-context';
import { AuthService } from '@/lib/auth/auth-service';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { getActiveProject } from '@/lib/project/active-project';
import { DatabaseFactory } from '@/lib/db/factory';

interface AppShellProps {
  children: React.ReactNode;
}

export async function AppShell({ children }: AppShellProps) {
  const [user, branding, projectData] = await Promise.all([
    AuthService.getCurrentUser(),
    BrandingRepository.getSettings(),
    getActiveProject(),
  ]);

  const provider = DatabaseFactory.getProvider();

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-[#F7F6FD] dark:bg-[#0C0A18] text-[#1C1938] dark:text-[#F4F2FF] selection:bg-[#7047EB] selection:text-white">
        {/* Sleek Collapsible Sidebar */}
        <Sidebar
          appName={branding.appName}
          logoUrl={branding.logoUrl}
          userRole={user?.role}
        />

        {/* Main Content Area */}
        <div className="flex flex-1 flex-col overflow-hidden relative min-w-0">
          {/* Subtle Ambient Radial Light */}
          <div className="absolute top-0 right-1/4 w-[500px] h-[200px] bg-gradient-to-b from-[#7047EB]/5 via-[#B4A6F7]/3 to-transparent blur-3xl pointer-events-none" />

          {/* Clean, Unified Top Nav */}
          <TopNav
            user={user}
            activeProject={projectData.activeProject}
            projects={projectData.allProjects}
            provider={provider}
          />

          <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 md:px-8">
            <div className="mx-auto max-w-7xl space-y-6 animate-fade-in">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
