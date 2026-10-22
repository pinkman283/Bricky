import { eq, desc } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import { auditLogs, type AuditLog, type NewAuditLog } from '../schema/audit-logs';

export class AuditLogRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async log(data: {
    userId?: string;
    userEmail?: string;
    action: string;
    entityType: string;
    entityId?: string;
    oldValues?: Record<string, unknown> | null;
    newValues?: Record<string, unknown> | null;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<AuditLog> {
    const db = this.getDb();
    const [entry] = await db
      .insert(auditLogs)
      .values({
        userId: data.userId,
        userEmail: data.userEmail,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        oldValues: data.oldValues || null,
        newValues: data.newValues || null,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      })
      .returning();
    return entry;
  }

  static async findAll(limit: number = 50, offset: number = 0): Promise<AuditLog[]> {
    const db = this.getDb();
    return db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit)
      .offset(offset);
  }
}
