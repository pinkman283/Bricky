'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { ACTIVE_PROJECT_COOKIE } from '@/lib/project/constants';
import { AuthService } from '@/lib/auth/auth-service';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';

export async function setActiveProjectAction(formData: FormData): Promise<void> {
  await AuthService.requireAuth();

  const projectId = (formData.get('projectId') as string)?.trim();
  if (!projectId) return;

  const project = await ProjectRepository.findById(projectId);
  if (!project) return;

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_PROJECT_COOKIE, project.id, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365, // 1 year
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });

  revalidatePath('/', 'layout');
}
