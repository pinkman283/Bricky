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

  it('rejects posting journal entries into a closed fiscal period', async () => {
    const db = DatabaseFactory.getDatabase();
    const { AccountingService } = await import('../../accounting/accounting-service');
    const { chartOfAccounts, fiscalPeriods } = await import('../../db/schema/accounting');

    // Ensure at least 2 accounts exist
    let accs = await db.select().from(chartOfAccounts).limit(2);
    if (accs.length < 2) {
      await db.insert(chartOfAccounts).values([
        { code: 'TEST-1001', name: 'Cash On Hand', type: 'asset', subType: 'current_asset', currency: 'BDT' },
        { code: 'TEST-2001', name: 'Accounts Payable', type: 'liability', subType: 'current_liability', currency: 'BDT' },
      ]);
      accs = await db.select().from(chartOfAccounts).limit(2);
    }
    expect(accs.length).toBeGreaterThanOrEqual(2);

    // Create a closed fiscal period in DB
    await db
      .insert(fiscalPeriods)
      .values({
        name: '2025-Q4 (Audited & Closed)',
        startDate: new Date('2025-10-01T00:00:00Z'),
        endDate: new Date('2025-12-31T23:59:59Z'),
        isClosed: true,
        closedAt: new Date(),
      });

    // Attempt to post an entry dated inside the closed period
    await expect(
      AccountingService.postJournalEntry({
        entryDate: new Date('2025-11-15T12:00:00Z'),
        description: 'Test Backdated Entry to Closed Period',
        lines: [
          { accountId: accs[0].id, debitAmount: '1000.0000', creditAmount: '0' },
          { accountId: accs[1].id, debitAmount: '0', creditAmount: '1000.0000' },
        ],
      })
    ).rejects.toThrow(/Accounting Restriction: Cannot post transactions into closed fiscal period/);
  });

  it('prohibits database connection testing against internal network addresses (SSRF mitigation)', async () => {
    // In production mode, connecting to 169.254.169.254 or private IPs should be blocked
    const originalEnv = process.env.NODE_ENV;
    (process.env as Record<string, string | undefined>).NODE_ENV = 'production';

    try {
      const metadataResult = await DatabaseFactory.testConnection(
        'supabase',
        'postgresql://postgres:secret@169.254.169.254:5432/postgres'
      );
      expect(metadataResult.success).toBe(false);
      expect(metadataResult.message).toContain('Connecting to private or internal network addresses is prohibited');

      const loopbackResult = await DatabaseFactory.testConnection(
        'supabase',
        'postgresql://postgres:secret@127.0.0.1:5432/postgres'
      );
      expect(loopbackResult.success).toBe(false);
      expect(loopbackResult.message).toContain('Connecting to private or internal network addresses is prohibited');
    } finally {
      (process.env as Record<string, string | undefined>).NODE_ENV = originalEnv;
    }
  });

  it('scopes notifications properly by user in NotificationRepository', async () => {
    const { NotificationRepository } = await import('../../db/repositories/notification-repository');
    const { notifications } = await import('../../db/schema/notifications');
    const db = DatabaseFactory.getDatabase();

    const user1 = await localAuth.signUp('notif_user_1@bricky.test', 'P@ssword123!', 'Notif User 1');
    const user2 = await localAuth.signUp('notif_user_2@bricky.test', 'P@ssword123!', 'Notif User 2');

    // Insert private notification for User 1
    await db.insert(notifications).values({
      userId: user1.id,
      title: 'Private Alert for User 1',
      message: 'Confidential project notice',
      type: 'info',
      isRead: false,
    });

    const user1Notifs = await NotificationRepository.getNotifications(20, user1.id);
    expect(user1Notifs.some((n) => n.title === 'Private Alert for User 1')).toBe(true);

    const user2Notifs = await NotificationRepository.getNotifications(20, user2.id);
    expect(user2Notifs.some((n) => n.title === 'Private Alert for User 1')).toBe(false);
  });
});
