import React from 'react';
import { AuthService } from '@/lib/auth/auth-service';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import { BrandingSettingsForm } from '@/components/admin/branding-settings-form';

export const dynamic = 'force-dynamic';

export default async function BrandingSettingsPage() {
  await AuthService.requireRole(['super_admin', 'admin']);
  const branding = await BrandingRepository.getSettings();

  return <BrandingSettingsForm initialBranding={branding} />;
}
