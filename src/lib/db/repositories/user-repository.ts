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

  static async getUserWithPassword(id: string): Promise<User | null> {
    const db = this.getDb();
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user || null;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const db = this.getDb();
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email.trim().toLowerCase()))
      .limit(1);
    return user || null;
  }

  static async updateProfile(
    id: string,
    data: { fullName?: string; email?: string; avatarUrl?: string | null }
  ): Promise<Omit<User, 'passwordHash'>> {
    const db = this.getDb();
    const updateValues: Partial<User> = {
      updatedAt: new Date(),
    };

    if (data.fullName !== undefined) {
      updateValues.fullName = data.fullName.trim();
    }
    if (data.email !== undefined) {
      updateValues.email = data.email.trim().toLowerCase();
    }
    if (data.avatarUrl !== undefined) {
      updateValues.avatarUrl = data.avatarUrl;
    }

    const [updated] = await db
      .update(users)
      .set(updateValues)
      .where(eq(users.id, id))
      .returning();

    if (!updated) throw new Error('User not found');
    const { passwordHash, ...rest } = updated;
    return rest;
  }

  static async updatePassword(id: string, newPasswordHash: string): Promise<void> {
    const db = this.getDb();
    await db
      .update(users)
      .set({ passwordHash: newPasswordHash, updatedAt: new Date() })
      .where(eq(users.id, id));
  }
}

// Standalone exported helpers for direct importing and maximum bundler compatibility
export const updateProfile = UserManagementRepository.updateProfile.bind(UserManagementRepository);
export const updatePassword = UserManagementRepository.updatePassword.bind(UserManagementRepository);
export const findUserById = UserManagementRepository.findById.bind(UserManagementRepository);
export const findUserByEmail = UserManagementRepository.findByEmail.bind(UserManagementRepository);

