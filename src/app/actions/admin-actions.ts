'use server';

import { AuthService } from '@/lib/auth/auth-service';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { ApplicationSettingsRepository } from '@/lib/db/repositories/settings-repository';
import { UserManagementRepository } from '@/lib/db/repositories/user-repository';
import { AuditLogRepository } from '@/lib/db/repositories/audit-repository';
import { DatabaseFactory, type DatabaseProvider } from '@/lib/db/factory';
import { revalidatePath } from 'next/cache';
import type { UserRole } from '@/lib/auth/types';

import { StorageService } from '@/lib/storage';

export interface BrandingActionResponse {
  success: boolean;
  message?: string;
  error?: string;
  branding?: Record<string, unknown>;
}

const ALLOWED_LOGO_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/svg+xml',
  'image/webp',
  'image/gif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
];
const MAX_LOGO_SIZE = 5 * 1024 * 1024; // 5MB

export async function updateBrandingAction(formData: FormData): Promise<BrandingActionResponse> {
  try {
    const user = await AuthService.requireRole(['super_admin', 'admin']);
    const old = await BrandingRepository.getSettings();

    // Check if user requested factory reset
    const isReset = formData.get('resetToDefaults') === 'true';
    if (isReset) {
      const resetData = {
        appName: 'Bricky',
        appDescription: 'Construction Accounting & Financial Lifecycle Management',
        logoUrl: null,
        logoDarkUrl: null,
        faviconUrl: null,
        primaryColor: '#0f766e',
        accentColor: '#f97316',
        sidebarBg: 'dark',
        supportEmail: 'support@bricky.construction',
      };

      const updated = await BrandingRepository.updateSettings(resetData);

      await AuditLogRepository.log({
        userId: user.id,
        userEmail: user.email,
        action: 'RESET_BRANDING_DEFAULTS',
        entityType: 'branding',
        entityId: updated.id,
        oldValues: old as unknown as Record<string, unknown>,
        newValues: updated as unknown as Record<string, unknown>,
      });

      revalidatePath('/', 'layout');
      revalidatePath('/admin/branding');
      revalidatePath('/login');

      return {
        success: true,
        message: 'Branding settings have been reset to system defaults.',
        branding: updated as unknown as Record<string, unknown>,
      };
    }

    const appName = ((formData.get('appName') as string) || '').trim() || 'Bricky';
    const appDescription = ((formData.get('appDescription') as string) || '').trim() || null;
    const supportEmail = ((formData.get('supportEmail') as string) || '').trim() || null;
    const primaryColor = ((formData.get('primaryColor') as string) || '').trim() || '#0f766e';
    const accentColor = ((formData.get('accentColor') as string) || '').trim() || '#f97316';
    const sidebarBg = ((formData.get('sidebarBg') as string) || '').trim() || 'dark';

    // Handle Logo Resolution (File Upload vs Explicit Removal vs Direct URL)
    const removeLogo = formData.get('removeLogo') === 'true';
    const logoFile = formData.get('logoFile') as File | null;
    const directLogoUrl = (formData.get('logoUrl') as string)?.trim();

    let resolvedLogoUrl: string | null = old.logoUrl;

    if (removeLogo) {
      resolvedLogoUrl = null;
    } else if (logoFile && logoFile.size > 0) {
      if (logoFile.size > MAX_LOGO_SIZE) {
        return {
          success: false,
          error: 'Logo file size exceeds the 5MB limit. Please upload a smaller image.',
        };
      }

      if (!ALLOWED_LOGO_TYPES.includes(logoFile.type)) {
        return {
          success: false,
          error: 'Unsupported image format. Allowed formats: PNG, SVG, JPG, WebP, GIF, ICO.',
        };
      }

      const arrayBuffer = await logoFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const uploadResult = await StorageService.upload(
        buffer,
        logoFile.name,
        logoFile.type,
        'branding'
      );
      resolvedLogoUrl = uploadResult.url;
    } else if (formData.has('logoUrl')) {
      resolvedLogoUrl = directLogoUrl ? directLogoUrl : null;
    }

    // Handle Favicon Resolution (File Upload vs Explicit Removal vs Direct URL)
    const removeFavicon = formData.get('removeFavicon') === 'true';
    const faviconFile = formData.get('faviconFile') as File | null;
    const directFaviconUrl = (formData.get('faviconUrl') as string)?.trim();

    let resolvedFaviconUrl: string | null = old.faviconUrl;

    if (removeFavicon) {
      resolvedFaviconUrl = null;
    } else if (faviconFile && faviconFile.size > 0) {
      if (faviconFile.size > MAX_LOGO_SIZE) {
        return {
          success: false,
          error: 'Favicon file size exceeds the 5MB limit. Please upload a smaller image.',
        };
      }

      const isIco = faviconFile.name.toLowerCase().endsWith('.ico');
      if (!isIco && !ALLOWED_LOGO_TYPES.includes(faviconFile.type)) {
        return {
          success: false,
          error: 'Unsupported favicon format. Allowed formats: ICO, PNG, SVG, WebP, JPG.',
        };
      }

      const arrayBuffer = await faviconFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const uploadResult = await StorageService.upload(
        buffer,
        faviconFile.name,
        faviconFile.type || 'image/x-icon',
        'branding'
      );
      resolvedFaviconUrl = uploadResult.url;
    } else if (formData.has('faviconUrl')) {
      resolvedFaviconUrl = directFaviconUrl ? directFaviconUrl : null;
    }

    const updated = await BrandingRepository.updateSettings({
      appName,
      appDescription,
      logoUrl: resolvedLogoUrl,
      faviconUrl: resolvedFaviconUrl,
      primaryColor,
      accentColor,
      sidebarBg,
      supportEmail,
    });

    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE_BRANDING',
      entityType: 'branding',
      entityId: updated.id,
      oldValues: old as unknown as Record<string, unknown>,
      newValues: updated as unknown as Record<string, unknown>,
    });

    revalidatePath('/', 'layout');
    revalidatePath('/admin/branding');
    revalidatePath('/admin/settings');
    revalidatePath('/login');

    return {
      success: true,
      message: 'Branding identity updated successfully.',
      branding: updated as unknown as Record<string, unknown>,
    };
  } catch (error) {
    console.error('Error updating branding:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred while saving branding.',
    };
  }
}

export async function updateSettingsAction(formData: FormData): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin']);

  const currency = formData.get('default_currency') as string;
  const symbol = formData.get('currency_symbol') as string;
  const timezone = formData.get('timezone') as string;
  const dateFormat = formData.get('date_format') as string;

  if (currency) await ApplicationSettingsRepository.setKey('default_currency', currency, 'Default currency', true);
  if (symbol) await ApplicationSettingsRepository.setKey('currency_symbol', symbol, 'Default currency symbol', true);
  if (timezone) await ApplicationSettingsRepository.setKey('timezone', timezone, 'Default system timezone', true);
  if (dateFormat) await ApplicationSettingsRepository.setKey('date_format', dateFormat, 'Date format', true);

  await AuditLogRepository.log({
    userId: user.id,
    userEmail: user.email,
    action: 'UPDATE_SETTINGS',
    entityType: 'settings',
  });

  revalidatePath('/', 'layout');
}

export async function updateUserRoleAction(userId: string, newRole: UserRole) {
  const admin = await AuthService.requireRole(['super_admin']);

  const updated = await UserManagementRepository.updateRole(userId, newRole);

  await AuditLogRepository.log({
    userId: admin.id,
    userEmail: admin.email,
    action: 'USER_ROLE_CHANGE',
    entityType: 'user',
    entityId: userId,
    newValues: { role: newRole },
  });

  revalidatePath('/admin/users');
  return { success: true, user: updated };
}

export async function toggleUserActiveAction(userId: string, isActive: boolean) {
  const admin = await AuthService.requireRole(['super_admin', 'admin']);

  if (admin.id === userId && !isActive) {
    throw new Error('You cannot deactivate your own administrative account.');
  }

  const targetUser = await UserManagementRepository.findById(userId);
  if (!targetUser) {
    throw new Error('Target user not found.');
  }

  if (targetUser.role === 'super_admin' && admin.role !== 'super_admin') {
    throw new Error('Only Super Administrators can modify Super Administrator accounts.');
  }

  const updated = await UserManagementRepository.toggleActive(userId, isActive);

  await AuditLogRepository.log({
    userId: admin.id,
    userEmail: admin.email,
    action: isActive ? 'USER_ACTIVATE' : 'USER_DEACTIVATE',
    entityType: 'user',
    entityId: userId,
  });

  revalidatePath('/admin/users');
  return { success: true, user: updated };
}

export async function testDatabaseConnectionAction(provider: DatabaseProvider, customUrl?: string) {
  await AuthService.requireRole(['super_admin', 'admin']);
  return await DatabaseFactory.testConnection(provider, customUrl);
}

export async function switchDatabaseProviderAction(provider: DatabaseProvider) {
  const admin = await AuthService.requireRole(['super_admin']);

  // Test target connection first
  const test = await DatabaseFactory.testConnection(provider);
  if (!test.success) {
    throw new Error(`Cannot switch database: target connection failed - ${test.message}`);
  }

  const previousProvider = DatabaseFactory.getProvider();
  DatabaseFactory.setProvider(provider);

  await AuditLogRepository.log({
    userId: admin.id,
    userEmail: admin.email,
    action: 'SWITCH_DATABASE',
    entityType: 'database',
    oldValues: { provider: previousProvider },
    newValues: { provider },
  });

  revalidatePath('/', 'layout');
  return { success: true, provider, safeIdentifier: test.safeIdentifier };
}
