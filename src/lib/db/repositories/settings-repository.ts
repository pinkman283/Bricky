import { eq } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import {
  systemSettings,
  type SystemSetting,
} from '../schema/application-settings';

export class ApplicationSettingsRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async getAll(): Promise<SystemSetting[]> {
    const db = this.getDb();
    return db.select().from(systemSettings).orderBy(systemSettings.settingKey);
  }

  static async getByKey(key: string): Promise<string | null> {
    const db = this.getDb();
    const [setting] = await db
      .select()
      .from(systemSettings)
      .where(eq(systemSettings.settingKey, key))
      .limit(1);

    return setting ? setting.settingValue : null;
  }

  static async setKey(
    key: string,
    value: string,
    description?: string,
    isPublic: boolean = false
  ): Promise<SystemSetting> {
    const db = this.getDb();
    const [existing] = await db
      .select()
      .from(systemSettings)
      .where(eq(systemSettings.settingKey, key))
      .limit(1);

    if (existing) {
      const [updated] = await db
        .update(systemSettings)
        .set({
          settingValue: value,
          description: description !== undefined ? description : existing.description,
          isPublic,
          updatedAt: new Date(),
        })
        .where(eq(systemSettings.id, existing.id))
        .returning();
      return updated;
    }

    const [created] = await db
      .insert(systemSettings)
      .values({
        settingKey: key,
        settingValue: value,
        description,
        isPublic,
      })
      .returning();

    return created;
  }
}
