import { pgTable, uuid, varchar, text, timestamp, numeric } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { chartOfAccounts } from './accounting';
import { supplierInvoices } from './purchases';
import { contractorBills } from './contractors';
import { users } from './users';

export const payments = pgTable('payments', {
  id: uuid('id').primaryKey().defaultRandom(),
  paymentNumber: varchar('payment_number', { length: 50 }).notNull().unique(), // e.g. "PAY-2026-0001"
  paymentDate: timestamp('payment_date', { withTimezone: true }).notNull(),
  paymentType: varchar('payment_type', { length: 50 }).notNull(),
  // 'supplier_payment' | 'contractor_payment' | 'labor_payment' | 'expense_payment' | 'capital_injection' | 'owner_withdrawal' | 'bank_transfer'
  paymentMethod: varchar('payment_method', { length: 50 }).notNull().default('bank_transfer'),
  // 'cash' | 'bank_transfer' | 'cheque' | 'mobile_banking'
  fromAccountId: uuid('from_account_id').notNull().references(() => chartOfAccounts.id, { onDelete: 'restrict' }),
  toAccountId: uuid('to_account_id').references(() => chartOfAccounts.id, { onDelete: 'restrict' }),
  payeeType: varchar('payee_type', { length: 50 }),
  // 'supplier' | 'contractor' | 'worker' | 'owner' | 'other'
  payeeId: uuid('payee_id'),
  payeeName: varchar('payee_name', { length: 255 }).notNull(),
  totalAmount: numeric('total_amount', { precision: 18, scale: 4 }).notNull(),
  referenceNumber: varchar('reference_number', { length: 100 }), // Cheque number / Transaction ID
  notes: text('notes'),
  receiptUrl: text('receipt_url'),
  journalEntryId: uuid('journal_entry_id'),
  createdById: uuid('created_by_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const paymentAllocations = pgTable('payment_allocations', {
  id: uuid('id').primaryKey().defaultRandom(),
  paymentId: uuid('payment_id').notNull().references(() => payments.id, { onDelete: 'cascade' }),
  invoiceId: uuid('invoice_id').references(() => supplierInvoices.id, { onDelete: 'cascade' }),
  contractorBillId: uuid('contractor_bill_id').references(() => contractorBills.id, { onDelete: 'cascade' }),
  allocatedAmount: numeric('allocated_amount', { precision: 18, scale: 4 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const paymentsRelations = relations(payments, ({ one, many }) => ({
  fromAccount: one(chartOfAccounts, {
    fields: [payments.fromAccountId],
    references: [chartOfAccounts.id],
  }),
  toAccount: one(chartOfAccounts, {
    fields: [payments.toAccountId],
    references: [chartOfAccounts.id],
  }),
  allocations: many(paymentAllocations),
}));

export const paymentAllocationsRelations = relations(paymentAllocations, ({ one }) => ({
  payment: one(payments, {
    fields: [paymentAllocations.paymentId],
    references: [payments.id],
  }),
  invoice: one(supplierInvoices, {
    fields: [paymentAllocations.invoiceId],
    references: [supplierInvoices.id],
  }),
  contractorBill: one(contractorBills, {
    fields: [paymentAllocations.contractorBillId],
    references: [contractorBills.id],
  }),
}));

export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;
export type PaymentAllocation = typeof paymentAllocations.$inferSelect;
export type NewPaymentAllocation = typeof paymentAllocations.$inferInsert;
