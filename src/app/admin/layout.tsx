import { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthService } from '@/lib/auth/auth-service';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await AuthService.requireRole(['super_admin', 'admin']);
  return <AppShell>{children}</AppShell>;
}

