import { pgTable, uuid, varchar, text, timestamp, numeric } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { projects, constructionPhases } from './projects';
import { materials } from './materials';
import { users } from './users';

export const inventoryItems = pgTable('inventory_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  materialId: uuid('material_id').notNull().references(() => materials.id, { onDelete: 'cascade' }),
  currentQuantity: numeric('current_quantity', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  averageUnitCost: numeric('average_unit_cost', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  totalValue: numeric('total_value', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  location: varchar('location', { length: 255 }), // e.g. "Main Site Yard", "Storage Shed A"
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const inventoryMovements = pgTable('inventory_movements', {
  id: uuid('id').primaryKey().defaultRandom(),
  movementNumber: varchar('movement_number', { length: 50 }).notNull().unique(), // e.g. "MOV-2026-0001"
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  phaseId: uuid('phase_id').references(() => constructionPhases.id, { onDelete: 'set null' }),
  materialId: uuid('material_id').notNull().references(() => materials.id, { onDelete: 'restrict' }),
  movementType: varchar('movement_type', { length: 50 }).notNull(),
  // 'receipt' | 'consumption' | 'return_to_supplier' | 'adjustment' | 'site_transfer'
  quantity: numeric('quantity', { precision: 18, scale: 4 }).notNull(),
  unitCost: numeric('unit_cost', { precision: 18, scale: 4 }).notNull(),
  totalCost: numeric('total_cost', { precision: 18, scale: 4 }).notNull(),
  movementDate: timestamp('movement_date', { withTimezone: true }).notNull(),
  referenceType: varchar('reference_type', { length: 50 }),
  // 'goods_receipt' | 'phase_requisition' | 'manual_adjustment'
  referenceId: uuid('reference_id'),
  journalEntryId: uuid('journal_entry_id'),
  notes: text('notes'),
  createdById: uuid('created_by_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const inventoryItemsRelations = relations(inventoryItems, ({ one }) => ({
  project: one(projects, {
    fields: [inventoryItems.projectId],
    references: [projects.id],
  }),
  material: one(materials, {
    fields: [inventoryItems.materialId],
    references: [materials.id],
  }),
}));

export const inventoryMovementsRelations = relations(inventoryMovements, ({ one }) => ({
  project: one(projects, {
    fields: [inventoryMovements.projectId],
    references: [projects.id],
  }),
  phase: one(constructionPhases, {
    fields: [inventoryMovements.phaseId],
    references: [constructionPhases.id],
  }),
  material: one(materials, {
    fields: [inventoryMovements.materialId],
    references: [materials.id],
  }),
  creator: one(users, {
    fields: [inventoryMovements.createdById],
    references: [users.id],
  }),
}));

export type InventoryItem = typeof inventoryItems.$inferSelect;
export type NewInventoryItem = typeof inventoryItems.$inferInsert;
export type InventoryMovement = typeof inventoryMovements.$inferSelect;
export type NewInventoryMovement = typeof inventoryMovements.$inferInsert;
