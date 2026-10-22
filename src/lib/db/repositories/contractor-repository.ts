import { eq, desc } from 'drizzle-orm';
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

  static async create(data: NewContractor): Promise<Contractor> {
    const db = this.getDb();
    const [contractor] = await db.insert(contractors).values(data).returning();
    return contractor;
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
