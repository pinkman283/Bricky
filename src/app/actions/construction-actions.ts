'use server';

import { AuthService } from '@/lib/auth/auth-service';
import { ProjectRepository } from '@/lib/db/repositories/project-repository';
import { ExpenseRepository } from '@/lib/db/repositories/expense-repository';
import { PurchaseRepository } from '@/lib/db/repositories/purchase-repository';
import { PaymentRepository } from '@/lib/db/repositories/payment-repository';
import { SupplierRepository } from '@/lib/db/repositories/supplier-repository';
import { ContractorRepository } from '@/lib/db/repositories/contractor-repository';
import { InventoryRepository } from '@/lib/db/repositories/inventory-repository';
import { AccountingService } from '@/lib/accounting/accounting-service';
import { AuditLogRepository } from '@/lib/db/repositories/audit-repository';
import { revalidatePath } from 'next/cache';
import { Money } from '@/lib/accounting/decimal-math';

export async function createProjectAction(formData: FormData): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'project_owner']);

  const name = formData.get('name') as string;
  const code = formData.get('code') as string;
  const description = formData.get('description') as string;
  const location = formData.get('location') as string;
  const budget = formData.get('totalBudget') as string;
  const startDate = formData.get('startDate') as string;
  const plannedCompletionDate = formData.get('plannedCompletionDate') as string;

  const project = await ProjectRepository.create({
    name,
    code,
    description,
    location,
    totalBudget: Money.from(budget || 0).toDbPrecision(),
    currency: 'BDT',
    startDate: startDate ? new Date(startDate) : undefined,
    plannedCompletionDate: plannedCompletionDate ? new Date(plannedCompletionDate) : undefined,
    createdById: user.id,
  });

  // Automatically seed the 12 standard residential phases for this new project
  const standardPhases = [
    { seq: 1, code: 'PH-01', name: 'Site Preparation & Boundary Wall', budget: '0.0000' },
    { seq: 2, code: 'PH-02', name: 'Soil Excavation & Earthwork', budget: '0.0000' },
    { seq: 3, code: 'PH-03', name: 'Cast-in-Situ Foundation & Piling', budget: '0.0000' },
    { seq: 4, code: 'PH-04', name: 'Ground & Upper Floor RCC Structural Frame', budget: '0.0000' },
    { seq: 5, code: 'PH-05', name: 'Exterior & Interior Brickwork', budget: '0.0000' },
    { seq: 6, code: 'PH-06', name: 'Roof Slab Casting & Waterproofing', budget: '0.0000' },
    { seq: 7, code: 'PH-07', name: 'Concealed Plumbing & Sanitary Rough-in', budget: '0.0000' },
    { seq: 8, code: 'PH-08', name: 'Concealed Electrical Conduit & Wiring', budget: '0.0000' },
    { seq: 9, code: 'PH-09', name: 'Wall & Ceiling Cement Plastering', budget: '0.0000' },
    { seq: 10, code: 'PH-10', name: 'Vitrified Tile & Marble Flooring', budget: '0.0000' },
    { seq: 11, code: 'PH-11', name: 'Interior & Exterior Putty & Painting', budget: '0.0000' },
    { seq: 12, code: 'PH-12', name: 'Architectural Finishing, Glass & Fixtures', budget: '0.0000' },
  ];

  for (const ph of standardPhases) {
    await ProjectRepository.createPhase({
      projectId: project.id,
      sequenceOrder: ph.seq,
      code: ph.code,
      name: ph.name,
      plannedBudget: ph.budget,
    });
  }

  await AuditLogRepository.log({
    userId: user.id,
    userEmail: user.email,
    action: 'CREATE',
    entityType: 'project',
    entityId: project.id,
  });

  revalidatePath('/projects');
}

export async function createExpenseAction(formData: FormData): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'accountant', 'data_entry']);

  const projectId = formData.get('projectId') as string;
  const phaseId = formData.get('phaseId') as string;
  const category = formData.get('category') as string;
  const payeeName = formData.get('payeeName') as string;
  const description = formData.get('description') as string;
  const amountStr = formData.get('amount') as string;
  const taxStr = formData.get('taxAmount') as string;
  const paymentMethod = (formData.get('paymentMethod') as string) || 'cash';
  const expenseDate = formData.get('expenseDate') as string;
  const receiptUrl = formData.get('receiptUrl') as string;

  const netAmount = Money.from(amountStr);
  const taxAmount = Money.from(taxStr || 0);
  const totalAmount = netAmount.add(taxAmount);

  const expenseNumber = `EXP-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;

  // 1. Create Expense Record
  const expense = await ExpenseRepository.create({
    expenseNumber,
    projectId,
    phaseId: phaseId || undefined,
    category,
    payeeName,
    description,
    amount: netAmount.toDbPrecision(),
    taxAmount: taxAmount.toDbPrecision(),
    totalAmount: totalAmount.toDbPrecision(),
    expenseDate: expenseDate ? new Date(expenseDate) : new Date(),
    paymentMethod,
    paymentStatus: 'paid',
    approvalStatus: 'approved',
    receiptUrl: receiptUrl || undefined,
    createdById: user.id,
  });

  // 2. Automatically Post Balanced Journal Entry into General Ledger
  const accountCode =
    category === 'labor'
      ? '5020'
      : category === 'equipment_rental'
      ? '5040'
      : category === 'transport'
      ? '5050'
      : category === 'permits_fees'
      ? '5060'
      : category === 'utilities'
      ? '5070'
      : '5080';

  const journal = await AccountingService.postDirectExpenseJournal({
    expenseId: expense.id,
    expenseNumber: expense.expenseNumber,
    amount: totalAmount.toDbPrecision(),
    paymentMethod,
    expenseAccountCode: accountCode,
    description: `${payeeName} - ${description}`,
    projectId,
    phaseId: phaseId || undefined,
    userId: user.id,
  });

  await ExpenseRepository.update(expense.id, { journalEntryId: journal.id });

  await AuditLogRepository.log({
    userId: user.id,
    userEmail: user.email,
    action: 'CREATE_EXPENSE_AND_POST',
    entityType: 'expense',
    entityId: expense.id,
  });

  revalidatePath('/expenses');
  revalidatePath('/dashboard');
  revalidatePath('/accounting/journals');
  revalidatePath('/accounting/ledger');
}

export async function createSupplierInvoiceAction(formData: FormData): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'accountant', 'data_entry']);

  const supplierId = formData.get('supplierId') as string;
  const projectId = formData.get('projectId') as string;
  const invoiceNumber = formData.get('invoiceNumber') as string;
  const totalAmountStr = formData.get('totalAmount') as string;
  const invoiceDateStr = formData.get('invoiceDate') as string;
  const dueDateStr = formData.get('dueDate') as string;

  const supplier = await SupplierRepository.findById(supplierId);
  if (!supplier) throw new Error('Supplier not found');

  const total = Money.from(totalAmountStr);

  const invoice = await PurchaseRepository.createInvoice({
    invoiceNumber,
    supplierId,
    projectId,
    invoiceDate: invoiceDateStr ? new Date(invoiceDateStr) : new Date(),
    dueDate: dueDateStr ? new Date(dueDateStr) : undefined,
    totalAmount: total.toDbPrecision(),
    paidAmount: '0.0000',
    outstandingBalance: total.toDbPrecision(),
    status: 'unpaid',
    createdById: user.id,
  });

  await SupplierRepository.adjustBalance(supplierId, total.toDbPrecision());

  await AccountingService.postSupplierInvoiceJournal({
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    supplierName: supplier.name,
    amount: total.toDbPrecision(),
    description: `Billed materials on ${invoice.invoiceNumber}`,
    projectId,
    userId: user.id,
  });

  await AuditLogRepository.log({
    userId: user.id,
    userEmail: user.email,
    action: 'CREATE_SUPPLIER_INVOICE',
    entityType: 'supplier_invoice',
    entityId: invoice.id,
  });

  revalidatePath('/purchases');
  revalidatePath('/suppliers');
  revalidatePath('/dashboard');
}

export async function createSupplierPaymentAction(formData: FormData): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'accountant']);

  const supplierId = formData.get('supplierId') as string;
  const invoiceId = formData.get('invoiceId') as string;
  const amountStr = formData.get('amount') as string;
  const paymentMethod = (formData.get('paymentMethod') as string) || 'bank_transfer';
  const referenceNumber = formData.get('referenceNumber') as string;
  const notes = formData.get('notes') as string;

  const supplier = await SupplierRepository.findById(supplierId);
  if (!supplier) throw new Error('Supplier not found');

  const paymentAmount = Money.from(amountStr);
  const paymentNumber = `PAY-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;

  const paymentAccCode = paymentMethod === 'cash' ? '1010' : '1020';
  const fromAccount = await AccountingService.getAccountByCode(paymentAccCode);

  const payment = await PaymentRepository.create(
    {
      paymentNumber,
      paymentDate: new Date(),
      paymentType: 'supplier_payment',
      paymentMethod,
      fromAccountId: fromAccount.id,
      payeeType: 'supplier',
      payeeId: supplierId,
      payeeName: supplier.name,
      totalAmount: paymentAmount.toDbPrecision(),
      referenceNumber,
      notes,
      createdById: user.id,
    },
    invoiceId ? [{ invoiceId, allocatedAmount: paymentAmount.toDbPrecision() }] : []
  );

  if (invoiceId) {
    await PurchaseRepository.applyPaymentToInvoice(invoiceId, paymentAmount.toDbPrecision());
  }

  await SupplierRepository.adjustBalance(supplierId, paymentAmount.mul(-1).toDbPrecision());

  await AccountingService.postSupplierPaymentJournal({
    paymentId: payment.id,
    paymentNumber: payment.paymentNumber,
    supplierName: supplier.name,
    amount: paymentAmount.toDbPrecision(),
    paymentMethod,
    userId: user.id,
  });

  await AuditLogRepository.log({
    userId: user.id,
    userEmail: user.email,
    action: 'CREATE_PAYMENT',
    entityType: 'payment',
    entityId: payment.id,
  });

  revalidatePath('/payments');
  revalidatePath('/purchases');
  revalidatePath('/suppliers');
  revalidatePath('/dashboard');
}

export async function createContractorBillAction(formData: FormData): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'accountant']);

  const contractId = formData.get('contractId') as string;
  const billNumber = formData.get('billNumber') as string;
  const grossAmountStr = formData.get('grossAmount') as string;
  const retentionAmountStr = (formData.get('retentionAmount') as string) || '0';
  const advanceDeductionStr = (formData.get('advanceDeduction') as string) || '0';

  const gross = Money.from(grossAmountStr);
  const retention = Money.from(retentionAmountStr);
  const advance = Money.from(advanceDeductionStr);
  const netPayable = gross.sub(retention).sub(advance);

  const [contractData] = await ContractorRepository.findContracts(undefined, undefined);
  const contractorName = contractData?.contractor?.name || 'Contractor';

  const bill = await ContractorRepository.createBill({
    billNumber,
    contractId,
    billDate: new Date(),
    grossAmount: gross.toDbPrecision(),
    retentionDeduction: retention.toDbPrecision(),
    advanceDeduction: advance.toDbPrecision(),
    netPayable: netPayable.toDbPrecision(),
    status: 'approved',
    approvedById: user.id,
  });

  await AccountingService.postContractorBillJournal({
    billId: bill.id,
    billNumber: bill.billNumber,
    contractorName,
    grossAmount: gross.toDbPrecision(),
    retentionAmount: retention.toDbPrecision(),
    advanceDeduction: advance.toDbPrecision(),
    netPayable: netPayable.toDbPrecision(),
    userId: user.id,
  });

  await AuditLogRepository.log({
    userId: user.id,
    userEmail: user.email,
    action: 'CREATE_CONTRACTOR_BILL',
    entityType: 'contractor_bill',
    entityId: bill.id,
  });

  revalidatePath('/contractors');
  revalidatePath('/dashboard');
}

export async function reverseJournalEntryAction(journalEntryId: string, reason: string): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'accountant']);

  const reversal = await AccountingService.reverseJournalEntry(journalEntryId, reason, user.id);

  await AuditLogRepository.log({
    userId: user.id,
    userEmail: user.email,
    action: 'REVERSE_TRANSACTION',
    entityType: 'journal_entry',
    entityId: journalEntryId,
    newValues: { reversalId: reversal.id, reason },
  });

  revalidatePath('/accounting/journals');
  revalidatePath('/accounting/ledger');
  revalidatePath('/accounting/trial-balance');
  revalidatePath('/dashboard');
}
