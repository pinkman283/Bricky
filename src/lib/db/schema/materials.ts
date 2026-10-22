import { pgTable, uuid, varchar, text, timestamp, numeric, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const materials = pgTable('materials', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 50 }).notNull().unique(), // e.g. "MAT-CEM-01"
  name: varchar('name', { length: 255 }).notNull(),
  category: varchar('category', { length: 100 }).notNull(),
  // 'cement' | 'steel' | 'bricks' | 'sand' | 'aggregates' | 'tiles' | 'paint' | 'plumbing' | 'electrical' | 'finishing'
  unitOfMeasure: varchar('unit_of_measure', { length: 50 }).notNull(),
  // 'bags' | 'tons' | 'pcs' | 'cft' | 'sqft' | 'litres' | 'kg' | 'meters'
  standardCost: numeric('standard_cost', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  reorderLevel: numeric('reorder_level', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  description: text('description'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type Material = typeof materials.$inferSelect;
export type NewMaterial = typeof materials.$inferInsert;
