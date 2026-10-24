import { eq, and, lte, gte } from 'drizzle-orm';
import { DatabaseFactory } from '../db/factory';
import {
  chartOfAccounts,
  fiscalPeriods,
  journalEntries,
  journalEntryLines,
  type Account,
} from '../db/schema/accounting';
import { Money } from './decimal-math';

export interface JournalLineInput {
  accountId: string;
  description?: string;
  debitAmount: number | string;
  creditAmount: number | string;
  projectId?: string;
  phaseId?: string;
}

export interface PostJournalInput {
  entryNumber?: string;
  entryDate: Date;
  description: string;
  referenceType?: string;
  referenceId?: string;
  createdById?: string;
  lines: JournalLineInput[];
}

export class AccountingService {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  /**
   * Strictly validates that total debits equal total credits
   */
  public static validateBalance(lines: JournalLineInput[]): {
    isBalanced: boolean;
    totalDebit: string;
    totalCredit: string;
    difference: string;
  } {
    let sumDebit = Money.from(0);
    let sumCredit = Money.from(0);

    for (const line of lines) {
      sumDebit = sumDebit.add(line.debitAmount || 0);
      sumCredit = sumCredit.add(line.creditAmount || 0);
    }

    const difference = sumDebit.sub(sumCredit);
    const isBalanced = difference.isZero();

    return {
      isBalanced,
      totalDebit: sumDebit.toDbPrecision(),
      totalCredit: sumCredit.toDbPrecision(),
      difference: difference.toDbPrecision(),
    };
  }

  /**
   * Find account by code
   */
  public static async getAccountByCode(code: string): Promise<Account> {
    const db = this.getDb();
    const [acc] = await db
      .select()
      .from(chartOfAccounts)
      .where(eq(chartOfAccounts.code, code))
      .limit(1);

    if (!acc) {
      throw new Error(`Account code '${code}' not found in Chart of Accounts`);
    }
    return acc;
  }

  /**
   * Generate sequential entry number
   */
  public static async generateEntryNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `JE-${year}-${Date.now().toString().slice(-4)}${randomSuffix}`;
  }

  /**
   * Post a balanced journal entry within a database transaction
   */
  public static async postJournalEntry(input: PostJournalInput) {
    if (!input.lines || input.lines.length < 2) {
      throw new Error('A journal entry must contain at least two line items');
    }

    const balanceCheck = this.validateBalance(input.lines);
    if (!balanceCheck.isBalanced) {
      throw new Error(
        `Unbalanced Journal Entry: Debits (${balanceCheck.totalDebit}) do not equal Credits (${balanceCheck.totalCredit}). Difference: ${balanceCheck.difference}`
      );
    }

    const db = this.getDb();

    // Verify that the entry date does not fall within a closed fiscal period
    try {
      const [closedPeriod] = await db
        .select()
        .from(fiscalPeriods)
        .where(
          and(
            eq(fiscalPeriods.isClosed, true),
            lte(fiscalPeriods.startDate, input.entryDate),
            gte(fiscalPeriods.endDate, input.entryDate)
          )
        )
        .limit(1);

      if (closedPeriod) {
        throw new Error(
          `Accounting Restriction: Cannot post transactions into closed fiscal period '${closedPeriod.name}'.`
        );
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.message.startsWith('Accounting Restriction:')) {
        throw err;
      }
      // Continue if table doesn't exist yet
    }

    const entryNumber = input.entryNumber || (await this.generateEntryNumber());

    return await (db as any).transaction(async (tx: any) => {
      const [entry] = await tx
        .insert(journalEntries)
        .values({
          entryNumber,
          entryDate: input.entryDate,
          description: input.description,
          referenceType: input.referenceType,
          referenceId: input.referenceId,
          status: 'posted',
          totalDebit: balanceCheck.totalDebit,
          totalCredit: balanceCheck.totalCredit,
          createdById: input.createdById,
          postedAt: new Date(),
        })
        .returning();

      for (const line of input.lines) {
        await tx.insert(journalEntryLines).values({
          journalEntryId: entry.id,
          accountId: line.accountId,
          description: line.description || input.description,
          debitAmount: Money.from(line.debitAmount).toDbPrecision(),
          creditAmount: Money.from(line.creditAmount).toDbPrecision(),
          projectId: line.projectId,
          phaseId: line.phaseId,
        });
      }

      return entry;
    });
  }

  /**
   * Reverse an existing posted journal entry
   */
  public static async reverseJournalEntry(
    journalEntryId: string,
    reversalReason: string,
    userId?: string
  ) {
    const db = this.getDb();

    return await (db as any).transaction(async (tx: any) => {
      const [original] = await tx
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.id, journalEntryId))
        .limit(1);

      if (!original) {
        throw new Error(`Journal entry ${journalEntryId} not found`);
      }

      if (original.status !== 'posted') {
        throw new Error(`Cannot reverse entry in status '${original.status}'. Only posted entries can be reversed.`);
      }

      const lines = await tx
        .select()
        .from(journalEntryLines)
        .where(eq(journalEntryLines.journalEntryId, journalEntryId));

      const reversalNumber = `REV-${original.entryNumber}`;

      // Invert debits and credits
      const reversedLines: JournalLineInput[] = lines.map((line: any) => ({
        accountId: line.accountId,
        description: `Reversal: ${line.description || original.description}`,
        debitAmount: line.creditAmount, // Inverted!
        creditAmount: line.debitAmount, // Inverted!
        projectId: line.projectId || undefined,
        phaseId: line.phaseId || undefined,
      }));

      const balanceCheck = this.validateBalance(reversedLines);

      const [reversalEntry] = await tx
        .insert(journalEntries)
        .values({
          entryNumber: reversalNumber,
          entryDate: new Date(),
          description: `Reversal of ${original.entryNumber}: ${reversalReason}`,
          referenceType: 'reversal',
          referenceId: original.id,
          status: 'posted',
          totalDebit: balanceCheck.totalDebit,
          totalCredit: balanceCheck.totalCredit,
          createdById: userId,
          postedAt: new Date(),
        })
        .returning();

      for (const rLine of reversedLines) {
        await tx.insert(journalEntryLines).values({
          journalEntryId: reversalEntry.id,
          accountId: rLine.accountId,
          description: rLine.description,
          debitAmount: rLine.debitAmount.toString(),
          creditAmount: rLine.creditAmount.toString(),
          projectId: rLine.projectId,
          phaseId: rLine.phaseId,
        });
      }

      // Mark original entry as reversed with pointer
      await tx
        .update(journalEntries)
        .set({
          status: 'reversed',
          reversedById: reversalEntry.id,
          updatedAt: new Date(),
        })
        .where(eq(journalEntries.id, original.id));

      return reversalEntry;
    });
  }

  /**
   * Reverse a journal entry by its source reference (e.g. purchase_invoice, payment, expense)
   */
  public static async reverseJournalEntryByReference(
    referenceType: string,
    referenceId: string,
    reversalReason: string,
    userId?: string
  ) {
    const db = this.getDb();
    const [entry] = await db
      .select()
      .from(journalEntries)
      .where(and(eq(journalEntries.referenceType, referenceType), eq(journalEntries.referenceId, referenceId)))
      .limit(1);

    if (entry && entry.status === 'posted') {
      return await this.reverseJournalEntry(entry.id, reversalReason, userId);
    }
    return null;
  }

  /**
   * Automated Journal: Direct Site Expense
   * Dr. Construction Expense (e.g. 5010/5080)
   *   Cr. Cash (1010) or Bank (1020)
   */
  public static async postDirectExpenseJournal(params: {
    expenseId: string;
    expenseNumber: string;
    amount: string | number;
    paymentMethod: string;
    expenseAccountCode: string;
    description: string;
    projectId?: string;
    phaseId?: string;
    userId?: string;
  }) {
    const expenseAcc = await this.getAccountByCode(params.expenseAccountCode);
    const paymentAccCode = params.paymentMethod === 'bank_transfer' || params.paymentMethod === 'cheque' 
      ? '1020' // Bank
      : '1010'; // Cash
    const paymentAcc = await this.getAccountByCode(paymentAccCode);

    return await this.postJournalEntry({
      entryDate: new Date(),
      description: `Expense ${params.expenseNumber}: ${params.description}`,
      referenceType: 'expense',
      referenceId: params.expenseId,
      createdById: params.userId,
      lines: [
        {
          accountId: expenseAcc.id,
          description: params.description,
          debitAmount: params.amount,
          creditAmount: 0,
          projectId: params.projectId,
          phaseId: params.phaseId,
        },
        {
          accountId: paymentAcc.id,
          description: `Disbursement for ${params.expenseNumber}`,
          debitAmount: 0,
          creditAmount: params.amount,
          projectId: params.projectId,
          phaseId: params.phaseId,
        },
      ],
    });
  }

  /**
   * Automated Journal: Supplier Invoice
   * Dr. Construction Material Inventory (1030) or Material Expense (5010)
   *   Cr. Accounts Payable - Material Suppliers (2010)
   */
  public static async postSupplierInvoiceJournal(params: {
    invoiceId: string;
    invoiceNumber: string;
    supplierName: string;
    amount: string | number;
    description: string;
    projectId?: string;
    userId?: string;
  }) {
    const inventoryAcc = await this.getAccountByCode('1030');
    const apAcc = await this.getAccountByCode('2010');

    return await this.postJournalEntry({
      entryDate: new Date(),
      description: `Supplier Invoice ${params.invoiceNumber} - ${params.supplierName}`,
      referenceType: 'purchase_invoice',
      referenceId: params.invoiceId,
      createdById: params.userId,
      lines: [
        {
          accountId: inventoryAcc.id,
          description: `Materials received on invoice ${params.invoiceNumber}`,
          debitAmount: params.amount,
          creditAmount: 0,
          projectId: params.projectId,
        },
        {
          accountId: apAcc.id,
          description: `Payable to ${params.supplierName}`,
          debitAmount: 0,
          creditAmount: params.amount,
          projectId: params.projectId,
        },
      ],
    });
  }

  /**
   * Automated Journal: Supplier Payment
   * Dr. Accounts Payable - Material Suppliers (2010)
   *   Cr. Bank (1020) or Cash (1010)
   */
  public static async postSupplierPaymentJournal(params: {
    paymentId: string;
    paymentNumber: string;
    supplierName: string;
    amount: string | number;
    paymentMethod: string;
    projectId?: string;
    userId?: string;
  }) {
    const apAcc = await this.getAccountByCode('2010');
    const paymentAccCode = params.paymentMethod === 'bank_transfer' || params.paymentMethod === 'cheque' ? '1020' : '1010';
    const paymentAcc = await this.getAccountByCode(paymentAccCode);

    return await this.postJournalEntry({
      entryDate: new Date(),
      description: `Payment ${params.paymentNumber} to ${params.supplierName}`,
      referenceType: 'payment',
      referenceId: params.paymentId,
      createdById: params.userId,
      lines: [
        {
          accountId: apAcc.id,
          description: `Settlement of supplier payables - ${params.supplierName}`,
          debitAmount: params.amount,
          creditAmount: 0,
          projectId: params.projectId,
        },
        {
          accountId: paymentAcc.id,
          description: `Funds disbursed via ${params.paymentMethod}`,
          debitAmount: 0,
          creditAmount: params.amount,
          projectId: params.projectId,
        },
      ],
    });
  }

  /**
   * Automated Journal: Contractor Milestone Bill
   * Dr. Subcontractor Expenses (5030) - Gross Amount
   *   Cr. Contractor Payables (2020) - Net Payable
   *   Cr. Retention Money Withheld (2030) - Retention Withheld
   *   Cr. Advances to Contractors (1040) - Advance Recovery
   */
  public static async postContractorBillJournal(params: {
    billId: string;
    billNumber: string;
    contractorName: string;
    grossAmount: string | number;
    retentionAmount: string | number;
    advanceDeduction: string | number;
    netPayable: string | number;
    projectId?: string;
    phaseId?: string;
    userId?: string;
  }) {
    const expenseAcc = await this.getAccountByCode('5030'); // Subcontractor Expense
    const payableAcc = await this.getAccountByCode('2020'); // Contractor Payables
    const retentionAcc = await this.getAccountByCode('2030'); // Retention Money
    const advanceAcc = await this.getAccountByCode('1040'); // Advances to Contractors

    const lines: JournalLineInput[] = [
      {
        accountId: expenseAcc.id,
        description: `Subcontract work certified for ${params.contractorName}`,
        debitAmount: params.grossAmount,
        creditAmount: 0,
        projectId: params.projectId,
        phaseId: params.phaseId,
      },
      {
        accountId: payableAcc.id,
        description: `Net payable to ${params.contractorName} on bill ${params.billNumber}`,
        debitAmount: 0,
        creditAmount: params.netPayable,
        projectId: params.projectId,
        phaseId: params.phaseId,
      },
    ];

    if (Money.from(params.retentionAmount).isPositive()) {
      lines.push({
        accountId: retentionAcc.id,
        description: `Retention guarantee withheld on ${params.billNumber}`,
        debitAmount: 0,
        creditAmount: params.retentionAmount,
        projectId: params.projectId,
        phaseId: params.phaseId,
      });
    }

    if (Money.from(params.advanceDeduction).isPositive()) {
      lines.push({
        accountId: advanceAcc.id,
        description: `Advance recovery deduction on ${params.billNumber}`,
        debitAmount: 0,
        creditAmount: params.advanceDeduction,
        projectId: params.projectId,
        phaseId: params.phaseId,
      });
    }

    return await this.postJournalEntry({
      entryDate: new Date(),
      description: `Contractor Bill ${params.billNumber} - ${params.contractorName}`,
      referenceType: 'contractor_bill',
      referenceId: params.billId,
      createdById: params.userId,
      lines,
    });
  }

  /**
   * Automated Journal: Material Consumption
   * Dr. Construction Material Expense (5010)
   *   Cr. Construction Material Inventory (1030)
   */
  public static async postMaterialConsumptionJournal(params: {
    movementId: string;
    movementNumber: string;
    materialName: string;
    totalCost: string | number;
    phaseName?: string;
    projectId?: string;
    phaseId?: string;
    userId?: string;
  }) {
    const expenseAcc = await this.getAccountByCode('5010');
    const inventoryAcc = await this.getAccountByCode('1030');

    return await this.postJournalEntry({
      entryDate: new Date(),
      description: `Material consumption: ${params.materialName} installed into ${params.phaseName || 'structure'}`,
      referenceType: 'inventory_consumption',
      referenceId: params.movementId,
      createdById: params.userId,
      lines: [
        {
          accountId: expenseAcc.id,
          description: `Cost of ${params.materialName} installed`,
          debitAmount: params.totalCost,
          creditAmount: 0,
          projectId: params.projectId,
          phaseId: params.phaseId,
        },
        {
          accountId: inventoryAcc.id,
          description: `Inventory stock reduction for ${params.materialName}`,
          debitAmount: 0,
          creditAmount: params.totalCost,
          projectId: params.projectId,
          phaseId: params.phaseId,
        },
      ],
    });
  }

  /**
   * Automated Journal: Owner Capital Injection
   * Dr. Bank (1020) or Cash (1010)
   *   Cr. Owner's Capital Contribution (3010)
   */
  public static async postCapitalInjectionJournal(params: {
    paymentId: string;
    amount: string | number;
    targetAccountCode: string; // '1020' or '1010'
    ownerName: string;
    projectId?: string;
    userId?: string;
  }) {
    const targetAcc = await this.getAccountByCode(params.targetAccountCode);
    const equityAcc = await this.getAccountByCode('3010');

    return await this.postJournalEntry({
      entryDate: new Date(),
      description: `Capital contribution by ${params.ownerName}`,
      referenceType: 'capital',
      referenceId: params.paymentId,
      createdById: params.userId,
      lines: [
        {
          accountId: targetAcc.id,
          description: `Funds deposited from owner ${params.ownerName}`,
          debitAmount: params.amount,
          creditAmount: 0,
          projectId: params.projectId,
        },
        {
          accountId: equityAcc.id,
          description: `Equity contribution - ${params.ownerName}`,
          debitAmount: 0,
          creditAmount: params.amount,
          projectId: params.projectId,
        },
      ],
    });
  }
}
