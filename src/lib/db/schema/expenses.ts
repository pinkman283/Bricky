import { pgTable, uuid, varchar, text, timestamp, numeric } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { projects, constructionPhases } from './projects';
import { suppliers } from './suppliers';
import { users } from './users';

export const expenses = pgTable('expenses', {
  id: uuid('id').primaryKey().defaultRandom(),
  expenseNumber: varchar('expense_number', { length: 50 }).notNull().unique(), // e.g. "EXP-2026-0001"
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  phaseId: uuid('phase_id').references(() => constructionPhases.id, { onDelete: 'set null' }),
  category: varchar('category', { length: 100 }).notNull(),
  // 'material' | 'labor' | 'equipment_rental' | 'transport' | 'permits_fees' | 'utilities' | 'site_supplies' | 'general'
  supplierId: uuid('supplier_id').references(() => suppliers.id, { onDelete: 'set null' }),
  payeeName: varchar('payee_name', { length: 255 }).notNull(),
  description: text('description').notNull(),
  amount: numeric('amount', { precision: 18, scale: 4 }).notNull(),
  taxAmount: numeric('tax_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  totalAmount: numeric('total_amount', { precision: 18, scale: 4 }).notNull(),
  expenseDate: timestamp('expense_date', { withTimezone: true }).notNull(),
  paymentMethod: varchar('payment_method', { length: 50 }).notNull().default('cash'),
  // 'cash' | 'bank_transfer' | 'cheque' | 'mobile_banking' | 'credit'
  paymentStatus: varchar('payment_status', { length: 50 }).notNull().default('paid'),
  // 'unpaid' | 'paid' | 'partial'
  approvalStatus: varchar('approval_status', { length: 50 }).notNull().default('approved'),
  // 'draft' | 'submitted' | 'approved' | 'rejected'
  receiptUrl: text('receipt_url'),
  journalEntryId: uuid('journal_entry_id'),
  createdById: uuid('created_by_id').references(() => users.id, { onDelete: 'set null' }),
  approvedById: uuid('approved_by_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const expensesRelations = relations(expenses, ({ one }) => ({
  project: one(projects, {
    fields: [expenses.projectId],
    references: [projects.id],
  }),
  phase: one(constructionPhases, {
    fields: [expenses.phaseId],
    references: [constructionPhases.id],
  }),
  supplier: one(suppliers, {
    fields: [expenses.supplierId],
    references: [suppliers.id],
  }),
  creator: one(users, {
    fields: [expenses.createdById],
    references: [users.id],
  }),
}));

export type Expense = typeof expenses.$inferSelect;
export type NewExpense = typeof expenses.$inferInsert;
