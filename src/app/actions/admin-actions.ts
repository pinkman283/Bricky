'use server';

import { AuthService } from '@/lib/auth/auth-service';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { ApplicationSettingsRepository } from '@/lib/db/repositories/settings-repository';
import { UserManagementRepository } from '@/lib/db/repositories/user-repository';
import { AuditLogRepository } from '@/lib/db/repositories/audit-repository';
import { DatabaseFactory, type DatabaseProvider } from '@/lib/db/factory';
import { revalidatePath } from 'next/cache';
import type { UserRole } from '@/lib/auth/types';

export async function updateBrandingAction(formData: FormData): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin']);

  const appName = formData.get('appName') as string;
  const appDescription = formData.get('appDescription') as string;
  const logoUrl = formData.get('logoUrl') as string;
  const primaryColor = formData.get('primaryColor') as string;
  const accentColor = formData.get('accentColor') as string;
  const sidebarBg = formData.get('sidebarBg') as string;
  const supportEmail = formData.get('supportEmail') as string;

  const old = await BrandingRepository.getSettings();

  const updated = await BrandingRepository.updateSettings({
    appName: appName || 'Bricky',
    appDescription,
    logoUrl,
    primaryColor: primaryColor || '#0f766e',
    accentColor: accentColor || '#f97316',
    sidebarBg: sidebarBg || 'dark',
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
