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

export class ProjectRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async findAll(): Promise<Project[]> {
    const db = this.getDb();
    return db.select().from(projects).orderBy(desc(projects.createdAt));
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
}
