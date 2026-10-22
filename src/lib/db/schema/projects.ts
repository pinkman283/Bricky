import { pgTable, uuid, varchar, text, timestamp, numeric, integer } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './users';

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 50 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  location: text('location'),
  status: varchar('status', { length: 50 }).notNull().default('active'),
  // 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled'
  totalBudget: numeric('total_budget', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  currency: varchar('currency', { length: 10 }).notNull().default('BDT'),
  startDate: timestamp('start_date', { withTimezone: true }),
  plannedCompletionDate: timestamp('planned_completion_date', { withTimezone: true }),
  actualCompletionDate: timestamp('actual_completion_date', { withTimezone: true }),
  createdById: uuid('created_by_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const constructionPhases = pgTable('construction_phases', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  code: varchar('code', { length: 50 }).notNull(),
  sequenceOrder: integer('sequence_order').notNull().default(1),
  status: varchar('status', { length: 50 }).notNull().default('pending'),
  // 'pending' | 'in_progress' | 'completed' | 'skipped'
  plannedBudget: numeric('planned_budget', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  actualCost: numeric('actual_cost', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  startDate: timestamp('start_date', { withTimezone: true }),
  endDate: timestamp('end_date', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const projectMembers = pgTable('project_members', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  role: varchar('role', { length: 50 }).notNull().default('member'),
  // 'owner' | 'manager' | 'accountant' | 'supervisor' | 'member'
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const projectsRelations = relations(projects, ({ one, many }) => ({
  creator: one(users, {
    fields: [projects.createdById],
    references: [users.id],
  }),
  phases: many(constructionPhases),
  members: many(projectMembers),
}));

export const constructionPhasesRelations = relations(constructionPhases, ({ one }) => ({
  project: one(projects, {
    fields: [constructionPhases.projectId],
    references: [projects.id],
  }),
}));

export const projectMembersRelations = relations(projectMembers, ({ one }) => ({
  project: one(projects, {
    fields: [projectMembers.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [projectMembers.userId],
    references: [users.id],
  }),
}));

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type ConstructionPhase = typeof constructionPhases.$inferSelect;
export type NewConstructionPhase = typeof constructionPhases.$inferInsert;
export type ProjectMember = typeof projectMembers.$inferSelect;
export type NewProjectMember = typeof projectMembers.$inferInsert;
