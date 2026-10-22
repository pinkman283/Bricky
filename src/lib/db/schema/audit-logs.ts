import { pgTable, uuid, varchar, text, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { users } from './users';

export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  userEmail: varchar('user_email', { length: 255 }),
  action: varchar('action', { length: 100 }).notNull(),
  // 'CREATE' | 'UPDATE' | 'DELETE' | 'POST_TRANSACTION' | 'REVERSE_TRANSACTION' | 'SWITCH_DATABASE' | 'UPDATE_BRANDING' | 'USER_ROLE_CHANGE'
  entityType: varchar('entity_type', { length: 100 }).notNull(),
  // 'project' | 'expense' | 'purchase' | 'payment' | 'journal_entry' | 'user' | 'branding' | 'database' | 'settings'
  entityId: varchar('entity_id', { length: 255 }),
  oldValues: jsonb('old_values'),
  newValues: jsonb('new_values'),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;
