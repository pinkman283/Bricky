import { eq, desc, and } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import { expenses, type Expense, type NewExpense } from '../schema/expenses';
import { projects } from '../schema/projects';
import { suppliers } from '../schema/suppliers';
import { constructionPhases } from '../schema/projects';

export class ExpenseRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async findAll(projectId?: string): Promise<Expense[]> {
    const db = this.getDb();
    if (projectId) {
      return db
        .select()
        .from(expenses)
        .where(eq(expenses.projectId, projectId))
        .orderBy(desc(expenses.expenseDate), desc(expenses.createdAt));
    }
    return db.select().from(expenses).orderBy(desc(expenses.expenseDate), desc(expenses.createdAt));
  }

  static async findById(id: string): Promise<Expense | null> {
    const db = this.getDb();
    const [expense] = await db.select().from(expenses).where(eq(expenses.id, id)).limit(1);
    return expense || null;
  }

  static async create(data: NewExpense): Promise<Expense> {
    const db = this.getDb();
    const [expense] = await db.insert(expenses).values(data).returning();
    return expense;
  }

  static async update(id: string, data: Partial<NewExpense>): Promise<Expense> {
    const db = this.getDb();
    const [updated] = await db
      .update(expenses)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(expenses.id, id))
      .returning();
    return updated;
  }

  static async findWithRelations(id: string) {
    const db = this.getDb();
    const [result] = await db
      .select({
        expense: expenses,
        project: projects,
        phase: constructionPhases,
        supplier: suppliers,
      })
      .from(expenses)
      .innerJoin(projects, eq(expenses.projectId, projects.id))
      .leftJoin(constructionPhases, eq(expenses.phaseId, constructionPhases.id))
      .leftJoin(suppliers, eq(expenses.supplierId, suppliers.id))
      .where(eq(expenses.id, id))
      .limit(1);

    return result || null;
  }

  static async generateNextCode(): Promise<string> {
    const db = this.getDb();
    const year = new Date().getFullYear();
    const all = await db.select({ num: expenses.expenseNumber }).from(expenses);
    const existing = new Set((all as { num: string }[]).map((e) => e.num?.trim().toUpperCase()));

    let max = 0;
    for (const e of all as { num: string }[]) {
      const match = e.num?.trim().match(/EXP-\d+-(\d+)/i);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > max) max = n;
      }
    }

    let next = max + 1;
    let candidate = `EXP-${year}-${String(next).padStart(3, '0')}`;
    while (existing.has(candidate)) {
      next++;
      candidate = `EXP-${year}-${String(next).padStart(3, '0')}`;
    }
    return candidate;
  }

  static async delete(id: string): Promise<{ success: boolean; error?: string }> {
    const db = this.getDb();
    try {
      const res = await db.delete(expenses).where(eq(expenses.id, id)).returning();
      if (res.length === 0) {
        return { success: false, error: 'Expense not found.' };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to delete expense.' };
    }
  }
}

