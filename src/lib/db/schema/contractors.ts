import { pgTable, uuid, varchar, text, timestamp, numeric, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { projects, constructionPhases } from './projects';
import { users } from './users';

export const contractors = pgTable('contractors', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 50 }).notNull().unique(), // e.g. "CON-001"
  name: varchar('name', { length: 255 }).notNull(),
  contactPerson: varchar('contact_person', { length: 255 }),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  trade: varchar('trade', { length: 100 }).notNull(), 
  // 'civil' | 'electrical' | 'plumbing' | 'masonry' | 'carpentry' | 'painting' | 'tiles' | 'roofing'
  address: text('address'),
  taxNumber: varchar('tax_number', { length: 100 }),
  bankDetails: text('bank_details'),
  outstandingBalance: numeric('outstanding_balance', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  totalAdvancePaid: numeric('total_advance_paid', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  totalRetentionWithheld: numeric('total_retention_withheld', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  isActive: boolean('is_active').notNull().default(true),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const contracts = pgTable('contracts', {
  id: uuid('id').primaryKey().defaultRandom(),
  contractNumber: varchar('contract_number', { length: 50 }).notNull().unique(),
  contractorId: uuid('contractor_id').notNull().references(() => contractors.id, { onDelete: 'cascade' }),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  agreedAmount: numeric('agreed_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  advanceAmount: numeric('advance_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  retentionPercent: numeric('retention_percent', { precision: 5, scale: 2 }).notNull().default('5.00'), // e.g. 5% or 10%
  status: varchar('status', { length: 50 }).notNull().default('active'),
  // 'draft' | 'active' | 'completed' | 'terminated'
  startDate: timestamp('start_date', { withTimezone: true }),
  endDate: timestamp('end_date', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const contractMilestones = pgTable('contract_milestones', {
  id: uuid('id').primaryKey().defaultRandom(),
  contractId: uuid('contractId').notNull().references(() => contracts.id, { onDelete: 'cascade' }),
  phaseId: uuid('phase_id').references(() => constructionPhases.id, { onDelete: 'set null' }),
  title: varchar('title', { length: 255 }).notNull(),
  plannedAmount: numeric('planned_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  completionPercent: numeric('completion_percent', { precision: 5, scale: 2 }).notNull().default('0.00'),
  status: varchar('status', { length: 50 }).notNull().default('pending'),
  // 'pending' | 'in_progress' | 'completed' | 'approved'
  dueDate: timestamp('due_date', { withTimezone: true }),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const contractorBills = pgTable('contractor_bills', {
  id: uuid('id').primaryKey().defaultRandom(),
  billNumber: varchar('bill_number', { length: 50 }).notNull().unique(), // e.g. "CB-2026-001"
  contractId: uuid('contract_id').notNull().references(() => contracts.id, { onDelete: 'cascade' }),
  milestoneId: uuid('milestone_id').references(() => contractMilestones.id, { onDelete: 'set null' }),
  billDate: timestamp('bill_date', { withTimezone: true }).notNull(),
  grossAmount: numeric('gross_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  advanceDeduction: numeric('advance_deduction', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  retentionDeduction: numeric('retention_deduction', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  netPayable: numeric('net_payable', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  paidAmount: numeric('paid_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  status: varchar('status', { length: 50 }).notNull().default('approved'),
  // 'draft' | 'approved' | 'partially_paid' | 'paid' | 'void'
  journalEntryId: uuid('journal_entry_id'),
  approvedById: uuid('approved_by_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const laborRecords = pgTable('labor_records', {
  id: uuid('id').primaryKey().defaultRandom(),
  recordNumber: varchar('record_number', { length: 50 }).notNull().unique(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  phaseId: uuid('phase_id').references(() => constructionPhases.id, { onDelete: 'set null' }),
  workerName: varchar('worker_name', { length: 255 }).notNull(),
  trade: varchar('trade', { length: 100 }).notNull(),
  workDate: timestamp('work_date', { withTimezone: true }).notNull(),
  workType: varchar('work_type', { length: 50 }).notNull().default('daily'),
  // 'daily' | 'hourly' | 'piecework'
  quantity: numeric('quantity', { precision: 10, scale: 2 }).notNull().default('1.00'), // e.g. 1 day, 8 hours
  rate: numeric('rate', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  grossAmount: numeric('gross_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  advancePaid: numeric('advance_paid', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  netPaid: numeric('net_paid', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  paymentStatus: varchar('payment_status', { length: 50 }).notNull().default('paid'),
  // 'unpaid' | 'paid'
  journalEntryId: uuid('journal_entry_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const contractorsRelations = relations(contractors, ({ many }) => ({
  contracts: many(contracts),
}));

export const contractsRelations = relations(contracts, ({ one, many }) => ({
  contractor: one(contractors, {
    fields: [contracts.contractorId],
    references: [contractors.id],
  }),
  project: one(projects, {
    fields: [contracts.projectId],
    references: [projects.id],
  }),
  milestones: many(contractMilestones),
  bills: many(contractorBills),
}));

export const contractMilestonesRelations = relations(contractMilestones, ({ one }) => ({
  contract: one(contracts, {
    fields: [contractMilestones.contractId],
    references: [contracts.id],
  }),
}));

export const contractorBillsRelations = relations(contractorBills, ({ one }) => ({
  contract: one(contracts, {
    fields: [contractorBills.contractId],
    references: [contracts.id],
  }),
  milestone: one(contractMilestones, {
    fields: [contractorBills.milestoneId],
    references: [contractMilestones.id],
  }),
}));

export type Contractor = typeof contractors.$inferSelect;
export type NewContractor = typeof contractors.$inferInsert;
export type Contract = typeof contracts.$inferSelect;
export type NewContract = typeof contracts.$inferInsert;
export type ContractMilestone = typeof contractMilestones.$inferSelect;
export type NewContractMilestone = typeof contractMilestones.$inferInsert;
export type ContractorBill = typeof contractorBills.$inferSelect;
export type NewContractorBill = typeof contractorBills.$inferInsert;
export type LaborRecord = typeof laborRecords.$inferSelect;
export type NewLaborRecord = typeof laborRecords.$inferInsert;
