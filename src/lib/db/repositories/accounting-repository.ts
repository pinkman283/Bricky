import { eq, desc, and, gte, lte, sql } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import {
  chartOfAccounts,
  journalEntries,
  journalEntryLines,
  type Account,
  type NewAccount,
  type JournalEntry,
  type JournalEntryLine,
} from '../schema/accounting';
import { Money } from '../../accounting/decimal-math';

export interface TrialBalanceItem {
  accountId: string;
  code: string;
  name: string;
  type: string;
  subType: string;
  totalDebit: string;
  totalCredit: string;
  netDebit: string;
  netCredit: string;
}

export class AccountingRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async findAllAccounts(): Promise<Account[]> {
    const db = this.getDb();
    return db.select().from(chartOfAccounts).orderBy(chartOfAccounts.code);
  }

  static async findAccountById(id: string): Promise<Account | null> {
    const db = this.getDb();
    const [acc] = await db.select().from(chartOfAccounts).where(eq(chartOfAccounts.id, id)).limit(1);
    return acc || null;
  }

  static async findAccountByCode(code: string): Promise<Account | null> {
    const db = this.getDb();
    const [acc] = await db.select().from(chartOfAccounts).where(eq(chartOfAccounts.code, code)).limit(1);
    return acc || null;
  }

  static async createAccount(data: NewAccount): Promise<Account> {
    const db = this.getDb();
    const [acc] = await db.insert(chartOfAccounts).values(data).returning();
    return acc;
  }

  static async findJournalEntries(limit: number = 50, offset: number = 0): Promise<JournalEntry[]> {
    const db = this.getDb();
    return db
      .select()
      .from(journalEntries)
      .orderBy(desc(journalEntries.entryDate), desc(journalEntries.createdAt))
      .limit(limit)
      .offset(offset);
  }

  static async findJournalEntryWithLines(id: string) {
    const db = this.getDb();
    const [entry] = await db.select().from(journalEntries).where(eq(journalEntries.id, id)).limit(1);
    if (!entry) return null;

    const lines = await db
      .select({
        line: journalEntryLines,
        account: chartOfAccounts,
      })
      .from(journalEntryLines)
      .innerJoin(chartOfAccounts, eq(journalEntryLines.accountId, chartOfAccounts.id))
      .where(eq(journalEntryLines.journalEntryId, id));

    return {
      ...entry,
      lines,
    };
  }

  /**
   * Generates Trial Balance summing all posted debits and credits across chart of accounts
   */
  static async getTrialBalance(): Promise<{
    items: TrialBalanceItem[];
    totalDebit: string;
    totalCredit: string;
    isBalanced: boolean;
  }> {
    const db = this.getDb();

    const accounts = await db.select().from(chartOfAccounts).orderBy(chartOfAccounts.code);

    // Sum debits and credits grouped by account from posted journal entries
    const lineSums = await db
      .select({
        accountId: journalEntryLines.accountId,
        totalDebit: sql<string>`coalesce(sum(${journalEntryLines.debitAmount}), 0)`,
        totalCredit: sql<string>`coalesce(sum(${journalEntryLines.creditAmount}), 0)`,
      })
      .from(journalEntryLines)
      .innerJoin(journalEntries, eq(journalEntryLines.journalEntryId, journalEntries.id))
      .where(eq(journalEntries.status, 'posted'))
      .groupBy(journalEntryLines.accountId);

    const sumMap = new Map<string, { debit: string; credit: string }>();
    (lineSums as any[]).forEach((row: any) => {
      sumMap.set(row.accountId, { debit: row.totalDebit, credit: row.totalCredit });
    });

    let grandDebit = Money.from(0);
    let grandCredit = Money.from(0);

    const items: TrialBalanceItem[] = (accounts as any[]).map((acc: any) => {
      const sums = sumMap.get(acc.id) || { debit: '0.0000', credit: '0.0000' };
      const d = Money.from(sums.debit);
      const c = Money.from(sums.credit);

      grandDebit = grandDebit.add(d);
      grandCredit = grandCredit.add(c);

      // Calculate net balances based on normal account balance convention
      // Assets & Expenses: normal balance = debit
      // Liabilities, Equity, Revenue: normal balance = credit
      let netDebit = '0.00';
      let netCredit = '0.00';

      if (acc.type === 'asset' || acc.type === 'expense') {
        const net = d.sub(c);
        if (net.isPositive() || net.isZero()) {
          netDebit = net.toFixed(2);
        } else {
          netCredit = net.mul(-1).toFixed(2);
        }
      } else {
        const net = c.sub(d);
        if (net.isPositive() || net.isZero()) {
          netCredit = net.toFixed(2);
        } else {
          netDebit = net.mul(-1).toFixed(2);
        }
      }

      return {
        accountId: acc.id,
        code: acc.code,
        name: acc.name,
        type: acc.type,
        subType: acc.subType,
        totalDebit: d.toFixed(2),
        totalCredit: c.toFixed(2),
        netDebit,
        netCredit,
      };
    });

    return {
      items,
      totalDebit: grandDebit.toFixed(2),
      totalCredit: grandCredit.toFixed(2),
      isBalanced: grandDebit.equals(grandCredit),
    };
  }

  /**
   * Generates General Ledger for a specific account
   */
  static async getGeneralLedger(accountId: string, startDate?: Date, endDate?: Date) {
    const db = this.getDb();

    const [account] = await db
      .select()
      .from(chartOfAccounts)
      .where(eq(chartOfAccounts.id, accountId))
      .limit(1);

    if (!account) throw new Error('Account not found');

    const conditions = [
      eq(journalEntryLines.accountId, accountId),
      eq(journalEntries.status, 'posted'),
    ];

    if (startDate) conditions.push(gte(journalEntries.entryDate, startDate));
    if (endDate) conditions.push(lte(journalEntries.entryDate, endDate));

    const lines = await db
      .select({
        lineId: journalEntryLines.id,
        entryId: journalEntries.id,
        entryNumber: journalEntries.entryNumber,
        entryDate: journalEntries.entryDate,
        entryDescription: journalEntries.description,
        lineDescription: journalEntryLines.description,
        debitAmount: journalEntryLines.debitAmount,
        creditAmount: journalEntryLines.creditAmount,
      })
      .from(journalEntryLines)
      .innerJoin(journalEntries, eq(journalEntryLines.journalEntryId, journalEntries.id))
      .where(and(...conditions))
      .orderBy(journalEntries.entryDate, journalEntries.createdAt);

    let runningBalance = Money.from(0);
    const ledgerLines = (lines as any[]).map((l: any) => {
      const debit = Money.from(l.debitAmount);
      const credit = Money.from(l.creditAmount);

      if (account.type === 'asset' || account.type === 'expense') {
        runningBalance = runningBalance.add(debit).sub(credit);
      } else {
        runningBalance = runningBalance.add(credit).sub(debit);
      }

      return {
        ...l,
        runningBalance: runningBalance.toFixed(2),
      };
    });

    return {
      account,
      lines: ledgerLines,
      closingBalance: runningBalance.toFixed(2),
    };
  }
}
