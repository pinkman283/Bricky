import { eq, desc, and } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import {
  projects,
  constructionPhases,
  projectMembers,
  type Project,
  type NewProject,
  type ConstructionPhase,
  type NewConstructionPhase,
} from '../schema/projects';
import { Money } from '../../accounting/decimal-math';

export interface ProjectWithStats extends Project {
  phaseCount: number;
  completedPhases: number;
  inProgressPhases: number;
  actualCost: string;
}

export class ProjectRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async findAll(): Promise<Project[]> {
    const db = this.getDb();
    return db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  static async findAllWithStats(): Promise<ProjectWithStats[]> {
    const db = this.getDb();
    const allProjects = await db.select().from(projects).orderBy(desc(projects.createdAt));
    const allPhases = await db.select().from(constructionPhases);

    return allProjects.map((p: Project) => {
      const pPhases = allPhases.filter((ph: ConstructionPhase) => ph.projectId === p.id);
      let totalActual = 0;
      let completed = 0;
      let inProgress = 0;

      for (const ph of pPhases) {
        totalActual += Number(ph.actualCost || 0);
        if (ph.status === 'completed') completed++;
        else if (ph.status === 'in_progress') inProgress++;
      }

      return {
        ...p,
        phaseCount: pPhases.length,
        completedPhases: completed,
        inProgressPhases: inProgress,
        actualCost: totalActual.toFixed(4),
      };
    });
  }

  static async findById(id: string): Promise<Project | null> {
    const db = this.getDb();
    const [project] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
    return project || null;
  }

  static async create(data: NewProject): Promise<Project> {
    const db = this.getDb();
    const [project] = await db.insert(projects).values(data).returning();
    return project;
  }

  static async update(id: string, data: Partial<NewProject>): Promise<Project> {
    const db = this.getDb();
    const [updated] = await db
      .update(projects)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }

  static async delete(id: string): Promise<boolean> {
    const db = this.getDb();
    const res = await db.delete(projects).where(eq(projects.id, id)).returning();
    return res.length > 0;
  }

  static async findPhases(projectId: string): Promise<ConstructionPhase[]> {
    const db = this.getDb();
    return db
      .select()
      .from(constructionPhases)
      .where(eq(constructionPhases.projectId, projectId))
      .orderBy(constructionPhases.sequenceOrder);
  }

  static async createPhase(data: NewConstructionPhase): Promise<ConstructionPhase> {
    const db = this.getDb();
    const [phase] = await db.insert(constructionPhases).values(data).returning();
    return phase;
  }

  static async updatePhase(id: string, data: Partial<NewConstructionPhase>): Promise<ConstructionPhase> {
    const db = this.getDb();
    const [phase] = await db
      .update(constructionPhases)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(constructionPhases.id, id))
      .returning();
    return phase;
  }

  static async deletePhase(id: string): Promise<boolean> {
    const db = this.getDb();
    const res = await db.delete(constructionPhases).where(eq(constructionPhases.id, id)).returning();
    return res.length > 0;
  }

  static async incrementPhaseCost(phaseId: string, amount: string | number): Promise<void> {
    const db = this.getDb();
    const [phase] = await db.select().from(constructionPhases).where(eq(constructionPhases.id, phaseId)).limit(1);
    if (phase) {
      const newCost = Money.from(phase.actualCost).add(amount);
      await db
        .update(constructionPhases)
        .set({
          actualCost: newCost.isNegative() ? '0.0000' : newCost.toDbPrecision(),
          updatedAt: new Date(),
        })
        .where(eq(constructionPhases.id, phaseId));
    }
  }
}
