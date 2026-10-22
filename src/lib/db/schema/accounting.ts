import { pgTable, uuid, varchar, text, timestamp, numeric, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './users';
import { projects, constructionPhases } from './projects';

export const chartOfAccounts = pgTable('chart_of_accounts', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 20 }).notNull().unique(), // e.g. "1010", "2010"
  name: varchar('name', { length: 255 }).notNull(),
  type: varchar('type', { length: 50 }).notNull(), 
  // 'asset' | 'liability' | 'equity' | 'revenue' | 'expense'
  subType: varchar('sub_type', { length: 100 }).notNull(),
  // e.g. 'cash', 'bank', 'accounts_payable', 'inventory', 'construction_expense', 'owner_equity'
  currency: varchar('currency', { length: 10 }).notNull().default('BDT'),
  isSystem: boolean('is_system').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const fiscalPeriods = pgTable('fiscal_periods', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }).notNull(), // e.g. "FY 2026", "2026-Q1"
  startDate: timestamp('start_date', { withTimezone: true }).notNull(),
  endDate: timestamp('end_date', { withTimezone: true }).notNull(),
  isClosed: boolean('is_closed').notNull().default(false),
  closedAt: timestamp('closed_at', { withTimezone: true }),
  closedById: uuid('closed_by_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const journalEntries = pgTable('journal_entries', {
  id: uuid('id').primaryKey().defaultRandom(),
  entryNumber: varchar('entry_number', { length: 50 }).notNull().unique(), // e.g. "JE-2026-0001"
  entryDate: timestamp('entry_date', { withTimezone: true }).notNull(),
  description: text('description').notNull(),
  referenceType: varchar('reference_type', { length: 50 }),
  // 'expense' | 'purchase_invoice' | 'payment' | 'contractor_bill' | 'labor' | 'inventory_consumption' | 'capital' | 'manual'
  referenceId: uuid('reference_id'),
  status: varchar('status', { length: 50 }).notNull().default('draft'),
  // 'draft' | 'posted' | 'reversed'
  totalDebit: numeric('total_debit', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  totalCredit: numeric('total_credit', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  reversedById: uuid('reversed_by_id'),
  createdById: uuid('created_by_id').references(() => users.id, { onDelete: 'set null' }),
  postedAt: timestamp('posted_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const journalEntryLines = pgTable('journal_entry_lines', {
  id: uuid('id').primaryKey().defaultRandom(),
  journalEntryId: uuid('journal_entry_id').notNull().references(() => journalEntries.id, { onDelete: 'cascade' }),
  accountId: uuid('account_id').notNull().references(() => chartOfAccounts.id, { onDelete: 'restrict' }),
  description: text('description'),
  debitAmount: numeric('debit_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  creditAmount: numeric('credit_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  projectId: uuid('project_id').references(() => projects.id, { onDelete: 'set null' }),
  phaseId: uuid('phase_id').references(() => constructionPhases.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const chartOfAccountsRelations = relations(chartOfAccounts, ({ many }) => ({
  lines: many(journalEntryLines),
}));

export const journalEntriesRelations = relations(journalEntries, ({ one, many }) => ({
  lines: many(journalEntryLines),
  creator: one(users, {
    fields: [journalEntries.createdById],
    references: [users.id],
  }),
}));

export const journalEntryLinesRelations = relations(journalEntryLines, ({ one }) => ({
  journalEntry: one(journalEntries, {
    fields: [journalEntryLines.journalEntryId],
    references: [journalEntries.id],
  }),
  account: one(chartOfAccounts, {
    fields: [journalEntryLines.accountId],
    references: [chartOfAccounts.id],
  }),
  project: one(projects, {
    fields: [journalEntryLines.projectId],
    references: [projects.id],
  }),
  phase: one(constructionPhases, {
    fields: [journalEntryLines.phaseId],
    references: [constructionPhases.id],
  }),
}));

export type Account = typeof chartOfAccounts.$inferSelect;
export type NewAccount = typeof chartOfAccounts.$inferInsert;
export type FiscalPeriod = typeof fiscalPeriods.$inferSelect;
export type NewFiscalPeriod = typeof fiscalPeriods.$inferInsert;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type NewJournalEntry = typeof journalEntries.$inferInsert;
export type JournalEntryLine = typeof journalEntryLines.$inferSelect;
export type NewJournalEntryLine = typeof journalEntryLines.$inferInsert;
