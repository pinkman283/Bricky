import { eq, desc, and, count } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import { users, type User, type NewUser } from '../schema/users';
import type { UserRole } from '../../auth/types';

export class UserManagementRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async findAll(): Promise<Omit<User, 'passwordHash'>[]> {
    const db = this.getDb();
    const rows = await db.select().from(users).orderBy(desc(users.createdAt));
    return (rows as User[]).map(({ passwordHash, ...rest }) => rest);
  }

  static async findById(id: string): Promise<Omit<User, 'passwordHash'> | null> {
    const db = this.getDb();
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!user) return null;
    const { passwordHash, ...rest } = user;
    return rest;
  }

  static async updateRole(id: string, newRole: UserRole): Promise<Omit<User, 'passwordHash'>> {
    const db = this.getDb();
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!user) throw new Error('User not found');

    // If downgrading a super_admin, verify another super_admin exists
    if (user.role === 'super_admin' && newRole !== 'super_admin') {
      const [superAdminCount] = await db
        .select({ count: count() })
        .from(users)
        .where(and(eq(users.role, 'super_admin'), eq(users.isActive, true)));

      if (Number(superAdminCount.count) <= 1) {
        throw new Error('Cannot downgrade the only active Super Administrator');
      }
    }

    const [updated] = await db
      .update(users)
      .set({ role: newRole, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();

    const { passwordHash, ...rest } = updated;
    return rest;
  }

  static async toggleActive(id: string, isActive: boolean): Promise<Omit<User, 'passwordHash'>> {
    const db = this.getDb();
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!user) throw new Error('User not found');

    // Protection against deactivating the last active super administrator
    if (user.role === 'super_admin' && !isActive) {
      const [superAdminCount] = await db
        .select({ count: count() })
        .from(users)
        .where(and(eq(users.role, 'super_admin'), eq(users.isActive, true)));

      if (Number(superAdminCount.count) <= 1) {
        throw new Error('Cannot deactivate the last active Super Administrator');
      }
    }

    const [updated] = await db
      .update(users)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();

    const { passwordHash, ...rest } = updated;
    return rest;
  }
}
