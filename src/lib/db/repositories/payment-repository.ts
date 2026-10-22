import { eq, desc } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import {
  payments,
  paymentAllocations,
  type Payment,
  type NewPayment,
  type PaymentAllocation,
  type NewPaymentAllocation,
} from '../schema/payments';
import { chartOfAccounts } from '../schema/accounting';

export class PaymentRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async findAll(limit: number = 50) {
    const db = this.getDb();
    return db
      .select({
        payment: payments,
        fromAccount: chartOfAccounts,
      })
      .from(payments)
      .innerJoin(chartOfAccounts, eq(payments.fromAccountId, chartOfAccounts.id))
      .orderBy(desc(payments.paymentDate), desc(payments.createdAt))
      .limit(limit);
  }

  static async findById(id: string) {
    const db = this.getDb();
    const [result] = await db
      .select({
        payment: payments,
        fromAccount: chartOfAccounts,
      })
      .from(payments)
      .innerJoin(chartOfAccounts, eq(payments.fromAccountId, chartOfAccounts.id))
      .where(eq(payments.id, id))
      .limit(1);

    if (!result) return null;

    const allocations = await db
      .select()
      .from(paymentAllocations)
      .where(eq(paymentAllocations.paymentId, id));

    return {
      ...result.payment,
      fromAccount: result.fromAccount,
      allocations,
    };
  }

  static async create(
    paymentData: NewPayment,
    allocationsData: Array<{ invoiceId?: string; contractorBillId?: string; allocatedAmount: string | number }> = []
  ): Promise<Payment> {
    const db = this.getDb();

    return await (db as any).transaction(async (tx: any) => {
      const [payment] = await tx.insert(payments).values(paymentData).returning();

      for (const alloc of allocationsData) {
        await tx.insert(paymentAllocations).values({
          paymentId: payment.id,
          invoiceId: alloc.invoiceId,
          contractorBillId: alloc.contractorBillId,
          allocatedAmount: alloc.allocatedAmount.toString(),
        });
      }

      return payment;
    });
  }
}
