import { eq, desc } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import {
  brandingSettings,
  type BrandingSetting,
  type NewBrandingSetting,
} from '../schema/branding';

export class BrandingRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async getSettings(): Promise<BrandingSetting> {
    const db = this.getDb();
    const [existing] = await db
      .select()
      .from(brandingSettings)
      .orderBy(desc(brandingSettings.updatedAt))
      .limit(1);

    if (existing) {
      return existing;
    }

    // Default configuration if not yet initialized
    try {
      const [created] = await db
        .insert(brandingSettings)
        .values({
          appName: 'Bricky',
          appDescription: 'Construction Accounting & Financial Lifecycle Management',
          primaryColor: '#0f766e',
          accentColor: '#f97316',
          sidebarBg: 'dark',
          supportEmail: 'support@bricky.construction',
        })
        .returning();

      return created;
    } catch {
      return {
        id: 'default',
        appName: 'Bricky',
        appDescription: 'Construction Accounting & Financial Lifecycle Management',
        primaryColor: '#0f766e',
        accentColor: '#f97316',
        sidebarBg: 'dark',
        supportEmail: 'support@bricky.construction',
        logoUrl: null,
        logoDarkUrl: null,
        faviconUrl: null,
        loginBannerUrl: null,
        updatedAt: new Date(),
      };
    }
  }

  static async updateSettings(data: Partial<NewBrandingSetting>): Promise<BrandingSetting> {
    const current = await this.getSettings();
    const db = this.getDb();

    const [updated] = await db
      .update(brandingSettings)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(brandingSettings.id, current.id))
      .returning();

    return updated;
  }
}
