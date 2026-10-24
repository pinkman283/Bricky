'use server';

import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { AuthService, SESSION_COOKIE_NAME } from '@/lib/auth/auth-service';
import { DatabaseFactory } from '@/lib/db/factory';
import { sessions } from '@/lib/db/schema/users';
import { eq, and, ne } from 'drizzle-orm';
import {
  UserManagementRepository,
  updateProfile,
  updatePassword,
  findUserByEmail,
  findUserById,
} from '@/lib/db/repositories/user-repository';
import { AuditLogRepository } from '@/lib/db/repositories/audit-repository';
import { StorageService } from '@/lib/storage';

export interface ActionResponse {
  success: boolean;
  message?: string;
  error?: string;
  avatarUrl?: string | null;
}

const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_AVATAR_SIZE = 5 * 1024 * 1024; // 5MB

export async function updateProfileDetailsAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await AuthService.requireAuth();

    const fullName = (formData.get('fullName') as string)?.trim();
    const email = (formData.get('email') as string)?.trim().toLowerCase();

    if (!fullName || fullName.length < 2) {
      return { success: false, error: 'Full name must be at least 2 characters.' };
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, error: 'Please provide a valid email address.' };
    }

    // If changing email, check for uniqueness
    if (email !== user.email.toLowerCase()) {
      const existingUser = await findUserByEmail(email);
      if (existingUser && existingUser.id !== user.id) {
        return { success: false, error: 'An account with this email address already exists.' };
      }
    }

    const updatedUser = await updateProfile(user.id, {
      fullName,
      email,
    });

    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE_PROFILE',
      entityType: 'USER',
      entityId: user.id,
      oldValues: { fullName: user.fullName, email: user.email },
      newValues: { fullName: updatedUser.fullName, email: updatedUser.email },
    });

    revalidatePath('/profile');
    revalidatePath('/', 'layout');

    return {
      success: true,
      message: 'Profile details updated successfully.',
    };
  } catch (error) {
    console.error('Error updating profile:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update profile.',
    };
  }
}

export async function updateAvatarAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await AuthService.requireAuth();
    const file = formData.get('avatar') as File | null;

    if (!file || file.size === 0) {
      return { success: false, error: 'Please select an image file to upload.' };
    }

    if (file.size > MAX_AVATAR_SIZE) {
      return { success: false, error: 'Image size exceeds the maximum limit of 5MB.' };
    }

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      return {
        success: false,
        error: 'Unsupported image format. Please use JPG, PNG, WebP, or GIF.',
      };
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadResult = await StorageService.upload(
      buffer,
      file.name,
      file.type,
      'avatars'
    );

    await updateProfile(user.id, {
      avatarUrl: uploadResult.url,
    });

    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE_AVATAR',
      entityType: 'USER',
      entityId: user.id,
      oldValues: { avatarUrl: user.avatarUrl },
      newValues: { avatarUrl: uploadResult.url },
    });

    revalidatePath('/profile');
    revalidatePath('/', 'layout');

    return {
      success: true,
      avatarUrl: uploadResult.url,
      message: 'Profile picture updated successfully.',
    };
  } catch (error) {
    console.error('Error uploading avatar:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload profile picture.',
    };
  }
}

export async function removeAvatarAction(): Promise<ActionResponse> {
  try {
    const user = await AuthService.requireAuth();

    await updateProfile(user.id, {
      avatarUrl: null,
    });

    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'REMOVE_AVATAR',
      entityType: 'USER',
      entityId: user.id,
      oldValues: { avatarUrl: user.avatarUrl },
      newValues: { avatarUrl: null },
    });

    revalidatePath('/profile');
    revalidatePath('/', 'layout');

    return {
      success: true,
      message: 'Profile picture removed. Monogram avatar will be displayed.',
    };
  } catch (error) {
    console.error('Error removing avatar:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to remove profile picture.',
    };
  }
}

export async function changePasswordAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await AuthService.requireAuth();

    const currentPassword = (formData.get('currentPassword') as string) || '';
    const newPassword = (formData.get('newPassword') as string) || '';
    const confirmPassword = (formData.get('confirmPassword') as string) || '';

    if (!currentPassword) {
      return { success: false, error: 'Current password is required.' };
    }

    if (!newPassword || newPassword.length < 8) {
      return { success: false, error: 'New password must be at least 8 characters long.' };
    }

    if (newPassword !== confirmPassword) {
      return { success: false, error: 'New password and confirmation do not match.' };
    }

    const fullUser = await UserManagementRepository.getUserWithPassword(user.id);
    if (!fullUser) {
      return { success: false, error: 'User record not found.' };
    }

    const isMatch = await bcrypt.compare(currentPassword, fullUser.passwordHash);
    if (!isMatch) {
      return { success: false, error: 'Current password does not match.' };
    }

    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(newPassword, salt);

    await updatePassword(user.id, newHash);

    // Revoke all other active sessions for this user to invalidate stolen/old tokens
    try {
      const cookieStore = await cookies();
      const currentToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
      const db = DatabaseFactory.getDatabase();
      if (currentToken) {
        await db
          .delete(sessions)
          .where(and(eq(sessions.userId, user.id), ne(sessions.sessionToken, currentToken)));
      }
    } catch (sessionRevokeErr) {
      console.error('Failed to revoke secondary sessions:', sessionRevokeErr);
    }

    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'CHANGE_PASSWORD',
      entityType: 'USER',
      entityId: user.id,
    });

    revalidatePath('/profile');

    return {
      success: true,
      message: 'Password has been updated securely.',
    };
  } catch (error) {
    console.error('Error changing password:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to change password.',
    };
  }
}
