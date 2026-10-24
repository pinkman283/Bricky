import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { DatabaseFactory } from '../../db/factory';
import { LocalAuthProvider } from '../local-provider';
import { AuthService } from '../auth-service';
import { UserManagementRepository } from '../../db/repositories/user-repository';
import { users, sessions } from '../../db/schema/users';
import { eq } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';

describe('Security & Authorization Audit Tests', () => {
  const localAuth = new LocalAuthProvider();

  beforeAll(async () => {
    DatabaseFactory.setProvider('pglite');
    DatabaseFactory.getDatabase();

    const client = globalThis.__bricky_pglite_client__;
    if (client) {
      const drizzleDir = path.resolve(__dirname, '../../../../drizzle');
      for (const file of [
        '0000_organic_white_tiger.sql',
        '0001_lean_chimera.sql',
        '0002_security_rls_and_performance_indexes.sql',
      ]) {
        const filePath = path.join(drizzleDir, file);
        if (fs.existsSync(filePath)) {
          await client.exec(fs.readFileSync(filePath, 'utf-8'));
        }
      }
    }
  }, 30000);

  afterAll(async () => {
    await DatabaseFactory.close();
  });

  it('securely generates a 64-character session token with 7-day expiration', async () => {
    const email = 'audit_tester@bricky.test';
    const password = 'SuperSecurePassword2026!';
    await localAuth.signUp(email, password, 'Audit Tester', 'accountant');

    const sessionData = await localAuth.signIn(email, password);
    expect(sessionData.token).toBeDefined();
    expect(sessionData.token.length).toBe(64); // 32 bytes hex
    expect(sessionData.user.email).toBe(email);
    expect(sessionData.user.role).toBe('accountant');

    const expiresAt = new Date(sessionData.expiresAt);
    const now = new Date();
    const diffDays = (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    expect(diffDays).toBeGreaterThan(6.9);
    expect(diffDays).toBeLessThanOrEqual(7.1);
  });

  it('rejects expired sessions and invalid tokens during validation', async () => {
    const invalidValidation = await localAuth.validateSession('completely_fake_token_that_does_not_exist');
    expect(invalidValidation).toBeNull();

    // Expire the session in database
    const db = DatabaseFactory.getDatabase();
    const [user] = await db.select().from(users).where(eq(users.email, 'audit_tester@bricky.test')).limit(1);
    const expiredToken = 'expired_session_test_token_1234567890abcdef1234567890abcdef12345678';
    await db.insert(sessions).values({
      userId: user.id,
      sessionToken: expiredToken,
      expiresAt: new Date(Date.now() - 100000), // in the past
    });

    const expiredValidation = await localAuth.validateSession(expiredToken);
    expect(expiredValidation).toBeNull();
  });

  it('rejects sessions for deactivated accounts', async () => {
    const db = DatabaseFactory.getDatabase();
    const [user] = await db.select().from(users).where(eq(users.email, 'audit_tester@bricky.test')).limit(1);
    
    // Deactivate user
    await db.update(users).set({ isActive: false }).where(eq(users.id, user.id));

    // Create a fresh token
    const activeToken = 'fresh_token_for_deactivated_user_1234567890abcdef1234567890abcdef12';
    await db.insert(sessions).values({
      userId: user.id,
      sessionToken: activeToken,
      expiresAt: new Date(Date.now() + 1000000),
    });

    const validation = await localAuth.validateSession(activeToken);
    expect(validation).toBeNull();

    // Re-activate user
    await db.update(users).set({ isActive: true }).where(eq(users.id, user.id));
  });

  it('deletes session from database upon sign out', async () => {
    const email = 'audit_tester@bricky.test';
    const password = 'SuperSecurePassword2026!';
    const session = await localAuth.signIn(email, password);

    const validBefore = await localAuth.validateSession(session.token);
    expect(validBefore).not.toBeNull();

    await localAuth.signOut(session.token);

    const validAfter = await localAuth.validateSession(session.token);
    expect(validAfter).toBeNull();
  });

  it('never exposes passwordHash in UserManagementRepository queries', async () => {
    const usersList = await UserManagementRepository.findAll();
    expect(usersList.length).toBeGreaterThan(0);

    for (const u of usersList) {
      expect((u as Record<string, unknown>).passwordHash).toBeUndefined();
      expect(u.id).toBeDefined();
      expect(u.email).toBeDefined();
    }
  });

  it('properly validates role-based access control with hasRole', () => {
    const superAdminUser = {
      id: '1',
      email: 'admin@bricky.test',
      fullName: 'Super Admin',
      role: 'super_admin' as const,
      isActive: true,
    };

    const dataEntryUser = {
      id: '2',
      email: 'entry@bricky.test',
      fullName: 'Data Entry',
      role: 'data_entry' as const,
      isActive: true,
    };

    expect(AuthService.hasRole(superAdminUser, ['super_admin', 'admin'])).toBe(true);
    expect(AuthService.hasRole(dataEntryUser, ['super_admin', 'admin'])).toBe(false);
    expect(AuthService.hasRole(dataEntryUser, ['data_entry', 'accountant'])).toBe(true);
  });
});
