import { cookies } from 'next/headers';
import { cache } from 'react';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import type { Project } from '@/lib/db/schema/projects';
import { ACTIVE_PROJECT_COOKIE } from './constants';

export { ACTIVE_PROJECT_COOKIE } from './constants';

export interface ActiveProjectData {
  activeProject: Project | null;
  allProjects: Project[];
}

export const getActiveProject = cache(async (): Promise<ActiveProjectData> => {
  const allProjects = await ProjectRepository.findAll().catch(() => []);
  if (allProjects.length === 0) {
    return { activeProject: null, allProjects: [] };
  }

  try {
    const cookieStore = await cookies();
    const activeId = cookieStore.get(ACTIVE_PROJECT_COOKIE)?.value;
    const found = activeId ? allProjects.find((p) => p.id === activeId) : undefined;

    return {
      activeProject: found || allProjects[0],
      allProjects,
    };
  } catch {
    return {
      activeProject: allProjects[0],
      allProjects,
    };
  }
});
