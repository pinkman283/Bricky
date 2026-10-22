import { pgTable, uuid, varchar, text, timestamp, numeric } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { projects, constructionPhases } from './projects';
import { chartOfAccounts } from './accounting';

export const budgets = pgTable('budgets', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  fiscalYear: varchar('fiscal_year', { length: 50 }).notNull().default('2026'),
  totalPlanned: numeric('total_planned', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  totalActual: numeric('total_actual', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  totalCommitted: numeric('total_committed', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  status: varchar('status', { length: 50 }).notNull().default('active'),
  // 'draft' | 'active' | 'revised' | 'closed'
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const budgetLines = pgTable('budget_lines', {
  id: uuid('id').primaryKey().defaultRandom(),
  budgetId: uuid('budget_id').notNull().references(() => budgets.id, { onDelete: 'cascade' }),
  phaseId: uuid('phase_id').references(() => constructionPhases.id, { onDelete: 'set null' }),
  accountId: uuid('account_id').references(() => chartOfAccounts.id, { onDelete: 'set null' }),
  category: varchar('category', { length: 100 }).notNull(),
  // 'material' | 'labor' | 'subcontractor' | 'equipment' | 'permits' | 'contingency' | 'overhead'
  plannedAmount: numeric('planned_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  actualAmount: numeric('actual_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  committedAmount: numeric('committed_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const budgetsRelations = relations(budgets, ({ one, many }) => ({
  project: one(projects, {
    fields: [budgets.projectId],
    references: [projects.id],
  }),
  lines: many(budgetLines),
}));

export const budgetLinesRelations = relations(budgetLines, ({ one }) => ({
  budget: one(budgets, {
    fields: [budgetLines.budgetId],
    references: [budgets.id],
  }),
  phase: one(constructionPhases, {
    fields: [budgetLines.phaseId],
    references: [constructionPhases.id],
  }),
  account: one(chartOfAccounts, {
    fields: [budgetLines.accountId],
    references: [chartOfAccounts.id],
  }),
}));

export type Budget = typeof budgets.$inferSelect;
export type NewBudget = typeof budgets.$inferInsert;
export type BudgetLine = typeof budgetLines.$inferSelect;
export type NewBudgetLine = typeof budgetLines.$inferInsert;
