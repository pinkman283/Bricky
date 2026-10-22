import { eq, desc } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import { suppliers, type Supplier, type NewSupplier } from '../schema/suppliers';
import { Money } from '../../accounting/decimal-math';

export class SupplierRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async findAll(): Promise<Supplier[]> {
    const db = this.getDb();
    return db.select().from(suppliers).orderBy(suppliers.name);
  }

  static async findById(id: string): Promise<Supplier | null> {
    const db = this.getDb();
    const [supplier] = await db.select().from(suppliers).where(eq(suppliers.id, id)).limit(1);
    return supplier || null;
  }

  static async create(data: NewSupplier): Promise<Supplier> {
    const db = this.getDb();
    const [supplier] = await db.insert(suppliers).values(data).returning();
    return supplier;
  }

  static async update(id: string, data: Partial<NewSupplier>): Promise<Supplier> {
    const db = this.getDb();
    const [updated] = await db
      .update(suppliers)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(suppliers.id, id))
      .returning();
    return updated;
  }

  static async adjustBalance(id: string, deltaAmount: number | string): Promise<Supplier> {
    const db = this.getDb();
    const [supplier] = await db.select().from(suppliers).where(eq(suppliers.id, id)).limit(1);
    if (!supplier) throw new Error('Supplier not found');

    const newBalance = Money.from(supplier.outstandingBalance).add(deltaAmount).toDbPrecision();

    const [updated] = await db
      .update(suppliers)
      .set({ outstandingBalance: newBalance, updatedAt: new Date() })
      .where(eq(suppliers.id, id))
      .returning();

    return updated;
  }
}
