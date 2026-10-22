import { pgTable, uuid, varchar, text, timestamp, numeric, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const suppliers = pgTable('suppliers', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 50 }).notNull().unique(), // e.g. "SUP-001"
  name: varchar('name', { length: 255 }).notNull(),
  contactPerson: varchar('contact_person', { length: 255 }),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  address: text('address'),
  category: varchar('category', { length: 100 }).notNull().default('materials'),
  // 'cement' | 'steel' | 'bricks' | 'aggregates' | 'plumbing' | 'electrical' | 'finishing' | 'general'
  taxNumber: varchar('tax_number', { length: 100 }),
  bankDetails: text('bank_details'),
  notes: text('notes'),
  outstandingBalance: numeric('outstanding_balance', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type Supplier = typeof suppliers.$inferSelect;
export type NewSupplier = typeof suppliers.$inferInsert;
