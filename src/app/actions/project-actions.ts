'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { ACTIVE_PROJECT_COOKIE } from '@/lib/project/constants';

export async function setActiveProjectAction(formData: FormData): Promise<void> {
  const projectId = formData.get('projectId') as string;
  if (!projectId) return;

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_PROJECT_COOKIE, projectId, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365, // 1 year
    sameSite: 'lax',
  });

  revalidatePath('/', 'layout');
}
