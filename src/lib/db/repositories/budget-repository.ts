import { eq, desc } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import {
  budgets,
  budgetLines,
  type Budget,
  type NewBudget,
  type BudgetLine,
  type NewBudgetLine,
} from '../schema/budgets';
import { projects } from '../schema/projects';
import { constructionPhases } from '../schema/projects';
import { chartOfAccounts } from '../schema/accounting';

export class BudgetRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async findByProject(projectId: string) {
    const db = this.getDb();
    const [budget] = await db
      .select()
      .from(budgets)
      .where(eq(budgets.projectId, projectId))
      .orderBy(desc(budgets.createdAt))
      .limit(1);

    if (!budget) return null;

    const lines = await db
      .select({
        line: budgetLines,
        phase: constructionPhases,
        account: chartOfAccounts,
      })
      .from(budgetLines)
      .leftJoin(constructionPhases, eq(budgetLines.phaseId, constructionPhases.id))
      .leftJoin(chartOfAccounts, eq(budgetLines.accountId, chartOfAccounts.id))
      .where(eq(budgetLines.budgetId, budget.id));

    return {
      ...budget,
      lines,
    };
  }

  static async createBudget(data: NewBudget): Promise<Budget> {
    const db = this.getDb();
    const [budget] = await db.insert(budgets).values(data).returning();
    return budget;
  }

  static async addBudgetLine(data: NewBudgetLine): Promise<BudgetLine> {
    const db = this.getDb();
    const [line] = await db.insert(budgetLines).values(data).returning();
    return line;
  }
}
