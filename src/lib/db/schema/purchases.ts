import { pgTable, uuid, varchar, text, timestamp, numeric } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { projects } from './projects';
import { suppliers } from './suppliers';
import { materials } from './materials';
import { users } from './users';

export const purchaseOrders = pgTable('purchase_orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  poNumber: varchar('po_number', { length: 50 }).notNull().unique(), // e.g. "PO-2026-0001"
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  supplierId: uuid('supplier_id').notNull().references(() => suppliers.id, { onDelete: 'restrict' }),
  orderDate: timestamp('order_date', { withTimezone: true }).notNull(),
  expectedDeliveryDate: timestamp('expected_delivery_date', { withTimezone: true }),
  subtotal: numeric('subtotal', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  taxAmount: numeric('tax_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  additionalCharges: numeric('additional_charges', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  totalAmount: numeric('total_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  status: varchar('status', { length: 50 }).notNull().default('ordered'),
  // 'draft' | 'ordered' | 'partially_received' | 'received' | 'cancelled'
  notes: text('notes'),
  createdById: uuid('created_by_id').references(() => users.id, { onDelete: 'set null' }),
  approvedById: uuid('approved_by_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const purchaseOrderItems = pgTable('purchase_order_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  purchaseOrderId: uuid('purchase_order_id').notNull().references(() => purchaseOrders.id, { onDelete: 'cascade' }),
  materialId: uuid('material_id').notNull().references(() => materials.id, { onDelete: 'restrict' }),
  description: text('description'),
  quantityOrdered: numeric('quantity_ordered', { precision: 18, scale: 4 }).notNull(),
  quantityReceived: numeric('quantity_received', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  unitPrice: numeric('unit_price', { precision: 18, scale: 4 }).notNull(),
  totalPrice: numeric('total_price', { precision: 18, scale: 4 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const supplierInvoices = pgTable('supplier_invoices', {
  id: uuid('id').primaryKey().defaultRandom(),
  invoiceNumber: varchar('invoice_number', { length: 50 }).notNull().unique(), // e.g. "INV-SUP-2026-001"
  supplierId: uuid('supplier_id').notNull().references(() => suppliers.id, { onDelete: 'restrict' }),
  purchaseOrderId: uuid('purchase_order_id').references(() => purchaseOrders.id, { onDelete: 'set null' }),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  invoiceDate: timestamp('invoice_date', { withTimezone: true }).notNull(),
  dueDate: timestamp('due_date', { withTimezone: true }),
  totalAmount: numeric('total_amount', { precision: 18, scale: 4 }).notNull(),
  paidAmount: numeric('paid_amount', { precision: 18, scale: 4 }).notNull().default('0.0000'),
  outstandingBalance: numeric('outstanding_balance', { precision: 18, scale: 4 }).notNull(),
  status: varchar('status', { length: 50 }).notNull().default('unpaid'),
  // 'unpaid' | 'partially_paid' | 'paid' | 'overdue'
  receiptUrl: text('receipt_url'),
  journalEntryId: uuid('journal_entry_id'),
  createdById: uuid('created_by_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const purchaseOrdersRelations = relations(purchaseOrders, ({ one, many }) => ({
  project: one(projects, {
    fields: [purchaseOrders.projectId],
    references: [projects.id],
  }),
  supplier: one(suppliers, {
    fields: [purchaseOrders.supplierId],
    references: [suppliers.id],
  }),
  items: many(purchaseOrderItems),
  invoices: many(supplierInvoices),
}));

export const purchaseOrderItemsRelations = relations(purchaseOrderItems, ({ one }) => ({
  purchaseOrder: one(purchaseOrders, {
    fields: [purchaseOrderItems.purchaseOrderId],
    references: [purchaseOrders.id],
  }),
  material: one(materials, {
    fields: [purchaseOrderItems.materialId],
    references: [materials.id],
  }),
}));

export const supplierInvoicesRelations = relations(supplierInvoices, ({ one }) => ({
  supplier: one(suppliers, {
    fields: [supplierInvoices.supplierId],
    references: [suppliers.id],
  }),
  purchaseOrder: one(purchaseOrders, {
    fields: [supplierInvoices.purchaseOrderId],
    references: [purchaseOrders.id],
  }),
  project: one(projects, {
    fields: [supplierInvoices.projectId],
    references: [projects.id],
  }),
}));

export type PurchaseOrder = typeof purchaseOrders.$inferSelect;
export type NewPurchaseOrder = typeof purchaseOrders.$inferInsert;
export type PurchaseOrderItem = typeof purchaseOrderItems.$inferSelect;
export type NewPurchaseOrderItem = typeof purchaseOrderItems.$inferInsert;
export type SupplierInvoice = typeof supplierInvoices.$inferSelect;
export type NewSupplierInvoice = typeof supplierInvoices.$inferInsert;
