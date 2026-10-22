'use server';

import { AuthService } from '@/lib/auth/auth-service';
import { redirect } from 'next/navigation';
import { AuditLogRepository } from '@/lib/db/repositories/audit-repository';

export async function loginAction(formData: FormData): Promise<void> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    redirect('/login?error=Email+and+password+are+required');
  }

  try {
    const session = await AuthService.signIn(email, password);
    await AuditLogRepository.log({
      userId: session.user.id,
      userEmail: session.user.email,
      action: 'LOGIN',
      entityType: 'user',
      entityId: session.user.id,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Login failed';
    redirect(`/login?error=${encodeURIComponent(msg)}`);
  }

  redirect('/dashboard');
}

export async function logoutAction(): Promise<void> {
  const user = await AuthService.getCurrentUser();
  if (user) {
    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'LOGOUT',
      entityType: 'user',
      entityId: user.id,
    });
  }
  await AuthService.signOut();
  redirect('/login');
}
