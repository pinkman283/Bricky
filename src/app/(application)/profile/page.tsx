import React from 'react';
import { redirect } from 'next/navigation';
import { AuthService } from '@/lib/auth/auth-service';
import { UserManagementRepository, findUserById } from '@/lib/db/repositories/user-repository';
import { ProfileView } from '@/components/profile/profile-view';
import type { Metadata } from 'next';

import type { UserRole } from '@/lib/auth/types';

export const metadata: Metadata = {
  title: 'Profile Settings - Bricky',
  description: 'Manage personal profile, avatar, contact information, and security credentials.',
};

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const sessionUser = await AuthService.getCurrentUser();
  if (!sessionUser) {
    redirect('/login');
  }

  const dbUser = await findUserById(sessionUser.id);
  const user = {
    id: dbUser?.id || sessionUser.id,
    fullName: dbUser?.fullName || sessionUser.fullName,
    email: dbUser?.email || sessionUser.email,
    role: (dbUser?.role || sessionUser.role) as UserRole,
    avatarUrl: dbUser?.avatarUrl || sessionUser.avatarUrl,
    createdAt: dbUser?.createdAt || new Date(),
    isActive: dbUser?.isActive ?? sessionUser.isActive,
  };

  return <ProfileView user={user} />;
}
