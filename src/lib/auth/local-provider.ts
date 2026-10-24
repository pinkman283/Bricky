import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { eq, and, gt, lt } from 'drizzle-orm';
import { DatabaseFactory } from '../db/factory';
import { users, sessions } from '../db/schema/users';
import type { IAuthProvider, AuthUser, SessionData, UserRole } from './types';

export class LocalAuthProvider implements IAuthProvider {
  private getDb() {
    return DatabaseFactory.getDatabase();
  }

  async signIn(email: string, password: string): Promise<SessionData> {
    const db = this.getDb();
    const normalizedEmail = email.trim().toLowerCase();

    const [user] = await db
      .select()
      .from(users)
      .where(and(eq(users.email, normalizedEmail), eq(users.isActive, true)))
      .limit(1);

    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      throw new Error('Invalid email or password');
    }

    // Opportunistically prune expired sessions to maintain database hygiene
    await db.delete(sessions).where(lt(sessions.expiresAt, new Date())).catch(() => {});

    // Generate secure session token (32 bytes hex = 64 characters)
    const sessionToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await db.insert(sessions).values({
      userId: user.id,
      sessionToken,
      expiresAt,
    });

    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role as UserRole,
      isActive: user.isActive,
      avatarUrl: user.avatarUrl,
    };

    return {
      user: authUser,
      token: sessionToken,
      expiresAt: expiresAt.toISOString(),
    };
  }

  async signUp(
    email: string,
    password: string,
    fullName: string,
    role: UserRole = 'data_entry'
  ): Promise<AuthUser> {
    const db = this.getDb();
    const normalizedEmail = email.trim().toLowerCase();

    // Check if user already exists
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existing) {
      throw new Error('User with this email already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const [newUser] = await db
      .insert(users)
      .values({
        email: normalizedEmail,
        passwordHash,
        fullName: fullName.trim(),
        role,
        isActive: true,
      })
      .returning();

    return {
      id: newUser.id,
      email: newUser.email,
      fullName: newUser.fullName,
      role: newUser.role as UserRole,
      isActive: newUser.isActive,
      avatarUrl: newUser.avatarUrl,
    };
  }

  async signOut(token: string): Promise<void> {
    const db = this.getDb();
    await db.delete(sessions).where(eq(sessions.sessionToken, token));
  }

  async validateSession(token: string): Promise<AuthUser | null> {
    if (!token) return null;
    const db = this.getDb();
    const now = new Date();

    const result = await db
      .select({
        user: users,
        session: sessions,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(eq(sessions.sessionToken, token), gt(sessions.expiresAt, now), eq(users.isActive, true)))
      .limit(1);

    if (!result || result.length === 0) {
      return null;
    }

    const { user } = result[0];
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role as UserRole,
      isActive: user.isActive,
      avatarUrl: user.avatarUrl,
    };
  }
}
