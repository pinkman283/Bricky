import { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthService } from '@/lib/auth/auth-service';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export default async function ApplicationLayout({ children }: { children: ReactNode }) {
  await AuthService.requireAuth();
  return <AppShell>{children}</AppShell>;
}

