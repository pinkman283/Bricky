import { eq, desc } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import {
  brandingSettings,
  type BrandingSetting,
  type NewBrandingSetting,
} from '../schema/branding';

export const DEFAULT_BRANDING: BrandingSetting = {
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
  updatedAt: new Date(0),
};

export class BrandingRepository {
  private static cachedSettings: BrandingSetting | null = null;
  private static cacheExpiresAt: number = 0;

  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async getSettings(): Promise<BrandingSetting> {
    if (this.cachedSettings && Date.now() < this.cacheExpiresAt) {
      return this.cachedSettings;
    }

    try {
      const db = this.getDb();
      // Fast timeout (1500ms) to ensure root layout, metadata, and login page render immediately
      const queryPromise = db
        .select()
        .from(brandingSettings)
        .orderBy(desc(brandingSettings.updatedAt))
        .limit(1);

      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Branding query timeout')), 1500)
      );

      const [existing] = await Promise.race([queryPromise, timeoutPromise]);

      if (existing) {
        this.cachedSettings = existing;
        this.cacheExpiresAt = Date.now() + 60_000;
        return existing;
      }

      // Default configuration if not yet initialized in database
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

        if (created) {
          this.cachedSettings = created;
          this.cacheExpiresAt = Date.now() + 60_000;
          return created;
        }
      } catch {
        // Fallback to default branding if insert fails
      }
    } catch (err) {
      console.warn(
        '[BrandingRepository] Could not fetch branding settings from database, serving default branding:',
        err instanceof Error ? err.message : String(err)
      );
    }

    return DEFAULT_BRANDING;
  }

  static async updateSettings(data: Partial<NewBrandingSetting>): Promise<BrandingSetting> {
    this.cachedSettings = null;
    this.cacheExpiresAt = 0;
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

    if (updated) {
      this.cachedSettings = updated;
      this.cacheExpiresAt = Date.now() + 60_000;
      return updated;
    }

    return current;
  }
}
