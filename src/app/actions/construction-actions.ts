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
  const template = (formData.get('phaseTemplate') as string) || 'streamlined_6';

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

  // Dynamic phase templates depending on project scale
  let phasesToCreate: { seq: number; code: string; name: string; budget: string }[] = [];

  if (template === 'streamlined_6') {
    // Ideal for Single Building, Villas, Houses & Fast-track projects
    phasesToCreate = [
      { seq: 1, code: 'PH-01', name: 'Site Preparation & Foundation Earthwork', budget: '0.0000' },
      { seq: 2, code: 'PH-02', name: 'Structural Superstructure & RCC Columns', budget: '0.0000' },
      { seq: 3, code: 'PH-03', name: 'Masonry, Brickwork & Enclosure', budget: '0.0000' },
      { seq: 4, code: 'PH-04', name: 'Plumbing, Electrical & Mechanical Rough-in', budget: '0.0000' },
      { seq: 5, code: 'PH-05', name: 'Interior Plaster, Tiles, Paint & Fixtures', budget: '0.0000' },
      { seq: 6, code: 'PH-06', name: 'Final Inspection, Testing & Handover', budget: '0.0000' },
    ];
  } else if (template === 'renovation_4') {
    // Ideal for Renovation, Fit-Outs & Remodeling projects
    phasesToCreate = [
      { seq: 1, code: 'PH-01', name: 'Demolition, Site Safety & Clearing', budget: '0.0000' },
      { seq: 2, code: 'PH-02', name: 'Civil Modifications & Utility Rough-ins', budget: '0.0000' },
      { seq: 3, code: 'PH-03', name: 'Drywall, Ceilings, Painting & Flooring', budget: '0.0000' },
      { seq: 4, code: 'PH-04', name: 'Fixture Installation, Detailing & Handover', budget: '0.0000' },
    ];
  } else if (template === 'custom') {
    // Blank slate for custom project setup
    phasesToCreate = [
      { seq: 1, code: 'PH-01', name: 'Phase 1 - General Execution', budget: '0.0000' },
    ];
  } else {
    // Comprehensive 12 phases for Large Multi-Storey / Commercial Developments
    phasesToCreate = [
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
  }

  for (const ph of phasesToCreate) {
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
  revalidatePath('/phases');
  revalidatePath('/dashboard');
}

export async function createPhaseAction(formData: FormData): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'project_owner', 'accountant']);

  const projectId = formData.get('projectId') as string;
  const name = formData.get('name') as string;
  const code = formData.get('code') as string;
  const budget = formData.get('plannedBudget') as string;
  const seqStr = formData.get('sequenceOrder') as string;

  const existingPhases = await ProjectRepository.findPhases(projectId);
  const nextSeq = seqStr ? parseInt(seqStr, 10) : existingPhases.length + 1;

  await ProjectRepository.createPhase({
    projectId,
    name,
    code: code || `PH-${String(nextSeq).padStart(2, '0')}`,
    sequenceOrder: nextSeq,
    plannedBudget: Money.from(budget || 0).toDbPrecision(),
    status: 'pending',
  });

  revalidatePath('/phases');
  revalidatePath('/projects');
  revalidatePath('/dashboard');
}

export async function updatePhaseStatusAction(formData: FormData): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'project_owner', 'accountant']);

  const phaseId = formData.get('phaseId') as string;
  const status = formData.get('status') as string;

  await ProjectRepository.updatePhase(phaseId, { status });

  revalidatePath('/phases');
  revalidatePath('/projects');
  revalidatePath('/dashboard');
}

export async function deletePhaseAction(formData: FormData): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'project_owner', 'accountant']);

  const phaseId = formData.get('phaseId') as string;
  if (!phaseId) return;

  await ProjectRepository.deletePhase(phaseId);

  revalidatePath('/phases');
  revalidatePath('/projects');
  revalidatePath('/dashboard');
  revalidatePath('/budgets');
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
  let invoiceNumber = (formData.get('invoiceNumber') as string)?.trim();
  const totalAmountStr = formData.get('totalAmount') as string;
  const invoiceDateStr = formData.get('invoiceDate') as string;
  const dueDateStr = formData.get('dueDate') as string;
  const purchaseOrderId = (formData.get('purchaseOrderId') as string)?.trim() || undefined;
  const receiptUrl = (formData.get('receiptUrl') as string)?.trim() || undefined;

  const supplier = await SupplierRepository.findById(supplierId);
  if (!supplier) throw new Error('Supplier not found');

  if (!invoiceNumber) {
    invoiceNumber = await PurchaseRepository.generateNextInvoiceNumber();
  }

  const total = Money.from(totalAmountStr);

  const invoice = await PurchaseRepository.createInvoice({
    invoiceNumber,
    supplierId,
    projectId,
    purchaseOrderId: purchaseOrderId || undefined,
    invoiceDate: invoiceDateStr ? new Date(invoiceDateStr) : new Date(),
    dueDate: dueDateStr ? new Date(dueDateStr) : undefined,
    totalAmount: total.toDbPrecision(),
    paidAmount: '0.0000',
    outstandingBalance: total.toDbPrecision(),
    status: 'unpaid',
    receiptUrl: receiptUrl || undefined,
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

export async function deleteSupplierInvoiceAction(formData: FormData): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await AuthService.requireRole(['super_admin', 'admin', 'accountant']);

    const invoiceId = formData.get('invoiceId') as string;
    if (!invoiceId) return { success: false, error: 'Invoice ID is required' };

    const invoiceData = await PurchaseRepository.findInvoiceById(invoiceId);
    if (!invoiceData) return { success: false, error: 'Invoice not found' };

    const inv = invoiceData.invoice;
    const paid = Money.from(inv.paidAmount);
    if (!paid.isZero()) {
      return {
        success: false,
        error: `Cannot delete invoice ${inv.invoiceNumber} with existing payments (${inv.paidAmount} BDT). Please reverse or delete associated payments first.`,
      };
    }

    // Reverse supplier balance
    const total = Money.from(inv.totalAmount);
    await SupplierRepository.adjustBalance(inv.supplierId, total.mul(-1).toDbPrecision());

    // Reverse journal entry by reference
    try {
      await AccountingService.reverseJournalEntryByReference(
        'purchase_invoice',
        inv.id,
        `Reversal: Supplier invoice ${inv.invoiceNumber} deleted`,
        user.id
      );
    } catch {
      // Safe fallback if journal entry was not posted
    }

    // Delete invoice
    await PurchaseRepository.deleteInvoice(inv.id);

    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'DELETE',
      entityType: 'supplier_invoice',
      entityId: inv.id,
    });

    revalidatePath('/purchases');
    revalidatePath('/suppliers');
    revalidatePath('/dashboard');
    revalidatePath('/accounting/journals');
    revalidatePath('/accounting/ledger');

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to delete supplier invoice' };
  }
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
  let paymentNumber = (formData.get('paymentNumber') as string)?.trim();
  if (!paymentNumber) {
    paymentNumber = await PaymentRepository.generateNextPaymentNumber();
  }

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

  try {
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
  } catch (mutationErr) {
    // Compensating rollback: Clean up payment and invoice state if downstream accounting fails
    await PaymentRepository.delete(payment.id).catch(() => {});
    if (invoiceId) {
      await PurchaseRepository.revertInvoicePayment(invoiceId, paymentAmount.toDbPrecision()).catch(() => {});
    }
    await SupplierRepository.adjustBalance(supplierId, paymentAmount.toDbPrecision()).catch(() => {});
    throw mutationErr;
  }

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

export async function deletePaymentAction(formData: FormData): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await AuthService.requireRole(['super_admin', 'admin', 'accountant']);

    const paymentId = formData.get('paymentId') as string;
    if (!paymentId) return { success: false, error: 'Payment ID is required' };

    const payment = await PaymentRepository.findById(paymentId);
    if (!payment) return { success: false, error: 'Payment not found' };

    // Revert allocated invoices
    if (payment.allocations && payment.allocations.length > 0) {
      for (const alloc of payment.allocations) {
        if (alloc.invoiceId) {
          await PurchaseRepository.revertInvoicePayment(alloc.invoiceId, alloc.allocatedAmount);
        }
      }
    }

    // Revert supplier balance if payee is supplier
    if (payment.payeeType === 'supplier' && payment.payeeId) {
      const paymentAmount = Money.from(payment.totalAmount);
      await SupplierRepository.adjustBalance(payment.payeeId, paymentAmount.toDbPrecision());
    }

    // Reverse journal entry by reference
    try {
      await AccountingService.reverseJournalEntryByReference(
        'payment',
        payment.id,
        `Reversal: Payment ${payment.paymentNumber} deleted`,
        user.id
      );
    } catch {
      // Safe fallback
    }

    // Delete payment record
    await PaymentRepository.delete(payment.id);

    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'DELETE',
      entityType: 'payment',
      entityId: payment.id,
    });

    revalidatePath('/payments');
    revalidatePath('/purchases');
    revalidatePath('/suppliers');
    revalidatePath('/dashboard');
    revalidatePath('/accounting/journals');
    revalidatePath('/accounting/ledger');

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to delete payment' };
  }
}

export async function updatePhaseBudgetAction(formData: FormData): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'project_owner']);

  const phaseId = formData.get('phaseId') as string;
  const plannedBudgetStr = formData.get('plannedBudget') as string;
  if (!phaseId) throw new Error('Phase ID is required');

  const planned = Money.from(plannedBudgetStr || 0);

  await ProjectRepository.updatePhase(phaseId, {
    plannedBudget: planned.toDbPrecision(),
  });

  await AuditLogRepository.log({
    userId: user.id,
    userEmail: user.email,
    action: 'UPDATE_PHASE_BUDGET',
    entityType: 'construction_phase',
    entityId: phaseId,
  });

  revalidatePath('/budgets');
  revalidatePath('/phases');
  revalidatePath('/dashboard');
  revalidatePath('/reports');
}

export async function updateExpenseAction(formData: FormData): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await AuthService.requireRole(['super_admin', 'admin', 'project_owner', 'accountant']);

    const expenseId = formData.get('expenseId') as string;
    const amountStr = formData.get('amount') as string;
    const payeeName = (formData.get('payeeName') as string)?.trim();
    const category = (formData.get('category') as string)?.trim();
    const description = (formData.get('description') as string)?.trim();

    if (!expenseId) return { success: false, error: 'Expense ID is required' };
    if (!amountStr) return { success: false, error: 'Amount is required' };

    const oldExpense = await ExpenseRepository.findById(expenseId);
    if (!oldExpense) return { success: false, error: 'Expense not found' };

    const oldAmt = Money.from(oldExpense.totalAmount);
    const newAmt = Money.from(amountStr);
    const diff = newAmt.sub(oldAmt);

    // If linked to phase, adjust phase actual cost by the difference
    if (oldExpense.phaseId && !diff.isZero()) {
      try {
        await ProjectRepository.incrementPhaseCost(oldExpense.phaseId, diff.toDbPrecision());
      } catch {
        // Safe fallback
      }
    }

    await ExpenseRepository.update(expenseId, {
      amount: newAmt.toDbPrecision(),
      totalAmount: newAmt.toDbPrecision(),
      payeeName: payeeName || oldExpense.payeeName,
      category: category || oldExpense.category,
      description: description !== undefined ? description : oldExpense.description,
    });

    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE',
      entityType: 'expense',
      entityId: expenseId,
    });

    revalidatePath('/reports');
    revalidatePath('/expenses');
    revalidatePath('/phases');
    revalidatePath('/budgets');
    revalidatePath('/dashboard');

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update expense' };
  }
}

export async function updateSupplierInvoiceAction(formData: FormData): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await AuthService.requireRole(['super_admin', 'admin', 'accountant']);

    const invoiceId = formData.get('invoiceId') as string;
    const totalAmountStr = formData.get('totalAmount') as string;
    const invoiceNumber = (formData.get('invoiceNumber') as string)?.trim();
    const invoiceDateStr = formData.get('invoiceDate') as string;
    const dueDateStr = formData.get('dueDate') as string;

    if (!invoiceId) return { success: false, error: 'Invoice ID is required' };
    if (!totalAmountStr) return { success: false, error: 'Total amount is required' };

    const invoiceData = await PurchaseRepository.findInvoiceById(invoiceId);
    if (!invoiceData) return { success: false, error: 'Invoice not found' };

    const oldInv = invoiceData.invoice;
    const oldTotal = Money.from(oldInv.totalAmount);
    const newTotal = Money.from(totalAmountStr);
    const paidAmount = Money.from(oldInv.paidAmount);

    if (newTotal.sub(paidAmount).isNegative()) {
      return {
        success: false,
        error: `New invoice amount (${newTotal.toFixed(2)}) cannot be lower than already paid amount (${paidAmount.toFixed(2)}).`,
      };
    }

    const diff = newTotal.sub(oldTotal);
    const newOutstanding = newTotal.sub(paidAmount);

    // Update supplier liability balance
    if (!diff.isZero()) {
      await SupplierRepository.adjustBalance(oldInv.supplierId, diff.toDbPrecision());
    }

    let status = 'unpaid';
    if (paidAmount.isPositive()) {
      status = newOutstanding.isZero() ? 'paid' : 'partially_paid';
    }

    await PurchaseRepository.updateInvoice(invoiceId, {
      totalAmount: newTotal.toDbPrecision(),
      outstandingBalance: newOutstanding.toDbPrecision(),
      status,
      invoiceNumber: invoiceNumber || oldInv.invoiceNumber,
      invoiceDate: invoiceDateStr ? new Date(invoiceDateStr) : oldInv.invoiceDate,
      dueDate: dueDateStr ? new Date(dueDateStr) : oldInv.dueDate,
    });

    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE',
      entityType: 'supplier_invoice',
      entityId: invoiceId,
    });

    revalidatePath('/reports');
    revalidatePath('/purchases');
    revalidatePath('/suppliers');
    revalidatePath('/dashboard');

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update supplier invoice' };
  }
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

export async function deleteProjectAction(formData: FormData): Promise<void> {
  const user = await AuthService.requireRole(['super_admin', 'admin']);
  const projectId = formData.get('projectId') as string;
  if (!projectId) return;

  await ProjectRepository.delete(projectId);

  await AuditLogRepository.log({
    userId: user.id,
    userEmail: user.email,
    action: 'DELETE',
    entityType: 'project',
    entityId: projectId,
  });

  revalidatePath('/projects');
  revalidatePath('/phases');
  revalidatePath('/dashboard');
}

export async function deleteMaterialAction(formData: FormData): Promise<{ success: boolean; error?: string }> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'project_owner', 'accountant']);

  const materialId = formData.get('materialId') as string;
  if (!materialId) return { success: false, error: 'Material ID is required' };

  const result = await InventoryRepository.deleteMaterial(materialId);

  if (result.success) {
    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'DELETE',
      entityType: 'material',
      entityId: materialId,
    });

    revalidatePath('/materials');
    revalidatePath('/inventory');
    revalidatePath('/dashboard');
  }

  return result;
}

export async function deleteSupplierAction(formData: FormData): Promise<{ success: boolean; error?: string }> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'project_owner', 'accountant']);

  const supplierId = formData.get('supplierId') as string;
  if (!supplierId) return { success: false, error: 'Supplier ID is required' };

  const result = await SupplierRepository.delete(supplierId);

  if (result.success) {
    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'DELETE',
      entityType: 'supplier',
      entityId: supplierId,
    });

    revalidatePath('/suppliers');
    revalidatePath('/purchases');
    revalidatePath('/dashboard');
  }

  return result;
}

export async function createContractorAction(formData: FormData): Promise<{ success: boolean; error?: string }> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'project_owner', 'accountant']);

  const name = formData.get('name') as string;
  const code = formData.get('code') as string;
  const trade = (formData.get('trade') as string) || 'civil';
  const contactPerson = formData.get('contactPerson') as string;
  const phone = formData.get('phone') as string;
  const email = formData.get('email') as string;
  const address = formData.get('address') as string;
  const taxNumber = formData.get('taxNumber') as string;
  const bankDetails = formData.get('bankDetails') as string;
  const notes = formData.get('notes') as string;

  if (!name || name.trim() === '') {
    return { success: false, error: 'Contractor name is required' };
  }

  const contractor = await ContractorRepository.create({
    name: name.trim(),
    code: code?.trim(),
    trade,
    contactPerson: contactPerson?.trim() || null,
    phone: phone?.trim() || null,
    email: email?.trim() || null,
    address: address?.trim() || null,
    taxNumber: taxNumber?.trim() || null,
    bankDetails: bankDetails?.trim() || null,
    notes: notes?.trim() || null,
    outstandingBalance: '0.0000',
    totalAdvancePaid: '0.0000',
    totalRetentionWithheld: '0.0000',
  });

  // Optional initial contract agreement
  const createContract = formData.get('createContract') === 'on' || formData.get('createContract') === 'true';
  const projectId = formData.get('projectId') as string;
  const contractTitle = formData.get('contractTitle') as string;
  const agreedAmount = formData.get('agreedAmount') as string;
  const retentionPercent = formData.get('retentionPercent') as string;

  if (createContract && projectId && contractTitle) {
    const contractNumber = await ContractorRepository.generateNextContractNumber();
    await ContractorRepository.createContract({
      contractNumber,
      contractorId: contractor.id,
      projectId,
      title: contractTitle.trim(),
      agreedAmount: Money.from(agreedAmount || 0).toDbPrecision(),
      advanceAmount: '0.0000',
      retentionPercent: retentionPercent || '5.00',
      status: 'active',
      startDate: new Date(),
    });
  }

  await AuditLogRepository.log({
    userId: user.id,
    userEmail: user.email,
    action: 'CREATE',
    entityType: 'contractor',
    entityId: contractor.id,
  });

  revalidatePath('/contractors');
  revalidatePath('/dashboard');

  return { success: true };
}

export async function deleteContractorAction(formData: FormData): Promise<{ success: boolean; error?: string }> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'project_owner', 'accountant']);

  const contractorId = formData.get('contractorId') as string;
  if (!contractorId) return { success: false, error: 'Contractor ID is required' };

  const result = await ContractorRepository.delete(contractorId);

  if (result.success) {
    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'DELETE',
      entityType: 'contractor',
      entityId: contractorId,
    });

    revalidatePath('/contractors');
    revalidatePath('/dashboard');
  }

  return result;
}

export async function createSupplierCategoryAction(name: string): Promise<{ success: boolean; category?: any; error?: string }> {
  await AuthService.requireRole(['super_admin', 'admin', 'project_owner', 'accountant', 'data_entry']);

  if (!name || name.trim() === '') {
    return { success: false, error: 'Category name is required' };
  }

  try {
    const category = await SupplierRepository.addCategory(name);
    revalidatePath('/suppliers');
    return { success: true, category };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to create category' };
  }
}

export async function deleteSupplierCategoryAction(value: string): Promise<{ success: boolean; error?: string }> {
  await AuthService.requireRole(['super_admin', 'admin', 'project_owner', 'accountant']);

  if (!value) return { success: false, error: 'Category value is required' };

  try {
    const result = await SupplierRepository.deleteCategory(value);
    if (result.success) {
      revalidatePath('/suppliers');
    }
    return result;
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to delete category' };
  }
}

export async function deleteExpenseAction(formData: FormData): Promise<{ success: boolean; error?: string }> {
  const user = await AuthService.requireRole(['super_admin', 'admin', 'project_owner', 'accountant']);

  const expenseId = formData.get('expenseId') as string;
  if (!expenseId) return { success: false, error: 'Expense ID is required' };

  const expense = await ExpenseRepository.findById(expenseId);
  if (!expense) return { success: false, error: 'Expense not found' };

  // 1. Revert phase actual cost if linked to a phase
  if (expense.phaseId) {
    try {
      const rollbackAmount = Money.from(expense.totalAmount).mul(-1).toDbPrecision();
      await ProjectRepository.incrementPhaseCost(expense.phaseId, rollbackAmount);
    } catch {
      // safe fallback
    }
  }

  // 2. Reverse journal entry if posted
  if (expense.journalEntryId) {
    try {
      await AccountingService.reverseJournalEntry(
        expense.journalEntryId,
        `Reversal: Deleted site expense ${expense.expenseNumber}`,
        user.id
      );
    } catch {
      // safe fallback
    }
  }

  // 3. Delete expense record
  const result = await ExpenseRepository.delete(expenseId);

  if (result.success) {
    await AuditLogRepository.log({
      userId: user.id,
      userEmail: user.email,
      action: 'DELETE',
      entityType: 'expense',
      entityId: expenseId,
    });

    revalidatePath('/expenses');
    revalidatePath('/phases');
    revalidatePath('/budgets');
    revalidatePath('/dashboard');
    revalidatePath('/accounting/journals');
    revalidatePath('/accounting/ledger');
  }

  return result;
}






