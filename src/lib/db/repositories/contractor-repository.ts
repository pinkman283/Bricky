import { eq, desc, inArray } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import {
  contractors,
  contracts,
  contractMilestones,
  contractorBills,
  laborRecords,
  type Contractor,
  type NewContractor,
  type Contract,
  type NewContract,
  type ContractMilestone,
  type NewContractMilestone,
  type ContractorBill,
  type NewContractorBill,
  type LaborRecord,
  type NewLaborRecord,
} from '../schema/contractors';
import { projects } from '../schema/projects';

export class ContractorRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async findAll(): Promise<Contractor[]> {
    const db = this.getDb();
    return db.select().from(contractors).orderBy(contractors.name);
  }

  static async findById(id: string): Promise<Contractor | null> {
    const db = this.getDb();
    const [contractor] = await db.select().from(contractors).where(eq(contractors.id, id)).limit(1);
    return contractor || null;
  }

  /**
   * Generates next sequential unique contractor code (e.g. CON-001, CON-002, ...)
   */
  static async generateNextCode(): Promise<string> {
    const db = this.getDb();
    const all = await db.select({ code: contractors.code }).from(contractors);
    const existing = new Set((all as { code: string }[]).map((c) => c.code?.trim().toUpperCase()));

    let max = 0;
    for (const c of all as { code: string }[]) {
      const match = c.code?.trim().match(/^CON-(\d+)$/i);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > max) max = n;
      }
    }

    let next = max + 1;
    let candidate = `CON-${String(next).padStart(3, '0')}`;
    while (existing.has(candidate)) {
      next++;
      candidate = `CON-${String(next).padStart(3, '0')}`;
    }
    return candidate;
  }

  /**
   * Generates next sequential unique contract agreement number (e.g. CTR-2026-001, CTR-2026-002, ...)
   */
  static async generateNextContractNumber(): Promise<string> {
    const db = this.getDb();
    const all = await db.select({ num: contracts.contractNumber }).from(contracts);
    const existing = new Set((all as { num: string }[]).map((c) => c.num?.trim().toUpperCase()));

    const year = new Date().getFullYear();
    let max = 0;
    for (const c of all as { num: string }[]) {
      const match = c.num?.trim().match(/CTR-\d+-(\d+)/i);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > max) max = n;
      }
    }

    let next = max + 1;
    let candidate = `CTR-${year}-${String(next).padStart(3, '0')}`;
    while (existing.has(candidate)) {
      next++;
      candidate = `CTR-${year}-${String(next).padStart(3, '0')}`;
    }
    return candidate;
  }

  static async create(data: NewContractor): Promise<Contractor> {
    const db = this.getDb();

    let candidateCode = data.code?.trim().toUpperCase();
    if (!candidateCode) {
      candidateCode = await this.generateNextCode();
    } else {
      const existing = await db
        .select({ id: contractors.id })
        .from(contractors)
        .where(eq(contractors.code, candidateCode))
        .limit(1);

      if (existing.length > 0) {
        let suffix = 2;
        let disambiguated = `${candidateCode}-${suffix}`;
        while (
          (await db.select({ id: contractors.id }).from(contractors).where(eq(contractors.code, disambiguated)).limit(1)).length > 0
        ) {
          suffix++;
          disambiguated = `${candidateCode}-${suffix}`;
        }
        candidateCode = disambiguated;
      }
    }

    const [contractor] = await db
      .insert(contractors)
      .values({
        ...data,
        code: candidateCode,
      })
      .returning();
    return contractor;
  }

  static async delete(id: string): Promise<{ success: boolean; error?: string }> {
    const db = this.getDb();
    try {
      const contractorContracts = await db
        .select({ id: contracts.id })
        .from(contracts)
        .where(eq(contracts.contractorId, id));

      if (contractorContracts.length > 0) {
        const contractIds = (contractorContracts as { id: string }[]).map((c) => c.id);
        const existingBills = await db
          .select({ id: contractorBills.id })
          .from(contractorBills)
          .where(inArray(contractorBills.contractId, contractIds));

        if (existingBills.length > 0) {
          return {
            success: false,
            error: 'Cannot delete contractor because existing contractor bills are on record.',
          };
        }
      }

      const res = await db.delete(contractors).where(eq(contractors.id, id)).returning();
      if (res.length === 0) {
        return { success: false, error: 'Contractor not found.' };
      }
      return { success: true };
    } catch (err: any) {
      if (err?.code === '23503') {
        return {
          success: false,
          error: 'Cannot delete contractor because active contracts or bills are associated with this contractor.',
        };
      }
      return { success: false, error: err?.message || 'Failed to delete contractor.' };
    }
  }

  static async update(id: string, data: Partial<NewContractor>): Promise<Contractor> {
    const db = this.getDb();
    const [updated] = await db
      .update(contractors)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(contractors.id, id))
      .returning();
    return updated;
  }

  static async findContracts(contractorId?: string, projectId?: string) {
    const db = this.getDb();
    const query = db
      .select({
        contract: contracts,
        contractor: contractors,
        project: projects,
      })
      .from(contracts)
      .innerJoin(contractors, eq(contracts.contractorId, contractors.id))
      .innerJoin(projects, eq(contracts.projectId, projects.id));

    if (contractorId) {
      return query.where(eq(contracts.contractorId, contractorId)).orderBy(desc(contracts.createdAt));
    }
    if (projectId) {
      return query.where(eq(contracts.projectId, projectId)).orderBy(desc(contracts.createdAt));
    }
    return query.orderBy(desc(contracts.createdAt));
  }

  static async createContract(data: NewContract): Promise<Contract> {
    const db = this.getDb();
    const [contract] = await db.insert(contracts).values(data).returning();
    return contract;
  }

  static async findBills(contractId?: string) {
    const db = this.getDb();
    const query = db
      .select({
        bill: contractorBills,
        contract: contracts,
        contractor: contractors,
      })
      .from(contractorBills)
      .innerJoin(contracts, eq(contractorBills.contractId, contracts.id))
      .innerJoin(contractors, eq(contracts.contractorId, contractors.id));

    if (contractId) {
      return query.where(eq(contractorBills.contractId, contractId)).orderBy(desc(contractorBills.billDate));
    }
    return query.orderBy(desc(contractorBills.billDate));
  }

  static async createBill(data: NewContractorBill): Promise<ContractorBill> {
    const db = this.getDb();
    const [bill] = await db.insert(contractorBills).values(data).returning();
    return bill;
  }

  static async findLaborRecords(projectId?: string) {
    const db = this.getDb();
    const query = db
      .select({
        record: laborRecords,
        project: projects,
      })
      .from(laborRecords)
      .innerJoin(projects, eq(laborRecords.projectId, projects.id));

    if (projectId) {
      return query.where(eq(laborRecords.projectId, projectId)).orderBy(desc(laborRecords.workDate));
    }
    return query.orderBy(desc(laborRecords.workDate));
  }

  static async createLaborRecord(data: NewLaborRecord): Promise<LaborRecord> {
    const db = this.getDb();
    const [rec] = await db.insert(laborRecords).values(data).returning();
    return rec;
  }
}
