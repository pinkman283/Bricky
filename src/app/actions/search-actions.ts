'use server';

import { AuthService } from '@/lib/auth/auth-service';
import { SearchRepository } from '@/lib/db/repositories/search-repository';
import type { SearchResultsGroup } from '@/lib/search/types';

export async function globalSearchAction(query: string): Promise<SearchResultsGroup[]> {
  try {
    await AuthService.requireAuth();
    return await SearchRepository.search(query, 6);
  } catch (error) {
    console.error('Failed to perform global search:', error);
    return [];
  }
}
