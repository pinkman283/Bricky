import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { DatabaseFactory } from '../factory';
import { ProjectRepository } from '../repositories/project-repository';
import { AccountingRepository } from '../repositories/accounting-repository';
import { SupplierRepository } from '../repositories/supplier-repository';
import { runSeed } from '../seed';
import fs from 'fs';
import path from 'path';

describe('Database Factory & Integration', () => {
  beforeAll(async () => {
    // Set to pglite for pure zero-daemon isolated integration testing
    DatabaseFactory.setProvider('pglite');
    DatabaseFactory.getDatabase(); // initialize pglite client

    // Run all migration DDLs into pglite in sequence
    const drizzleDir = path.resolve(__dirname, '../../../../drizzle');
    const migrationFiles = [
      '0000_organic_white_tiger.sql',
      '0001_lean_chimera.sql',
      '0002_security_rls_and_performance_indexes.sql',
    ];

    const client = globalThis.__bricky_pglite_client__;
    if (client) {
      for (const file of migrationFiles) {
        const filePath = path.join(drizzleDir, file);
        if (fs.existsSync(filePath)) {
          const sql = fs.readFileSync(filePath, 'utf-8');
          await client.exec(sql);
        }
      }
    }

    // Run seed
    await runSeed();
  }, 60000);

  afterAll(async () => {
    await DatabaseFactory.close();
  });

  it('masks database passwords and secrets safely', () => {
    const rawUrl = 'postgresql://bricky:super_secret_password_123@db.supabase.com:6543/postgres?sslmode=require';
    const masked = DatabaseFactory.maskConnectionString(rawUrl);
    expect(masked).not.toContain('super_secret_password_123');
    expect(masked).toContain('********');

    const safeId = DatabaseFactory.getSafeIdentifier(rawUrl);
    expect(safeId).not.toContain('super_secret_password_123');
    expect(safeId).toContain('db.supabase.com');
  });

  it('reports database health accurately with latency measurement', async () => {
    const health = await DatabaseFactory.getHealth();
    expect(health.status).toBe('healthy');
    expect(health.provider).toBe('pglite');
    expect(health.latencyMs).toBeGreaterThanOrEqual(0);
    expect(health.safeIdentifier).toBeDefined();
  });

  it('queries seeded projects and 12 construction phases via ProjectRepository', async () => {
    const projects = await ProjectRepository.findAll();
    expect(projects.length).toBeGreaterThan(0);

    const skyline = projects.find((p) => p.name === 'Skyline Commercial Center');
    expect(skyline).toBeDefined();
    expect(skyline!.currency).toBe('BDT');

    const phases = await ProjectRepository.findPhases(skyline!.id);
    expect(phases.length).toBe(12);
    expect(phases[0].name).toBe('Site Preparation & Boundary Wall');
    expect(phases[11].name).toBe('Architectural Finishing, Glass & Fixtures');
  });

  it('queries Chart of Accounts and verifies Trial Balance balance invariant', async () => {
    const accounts = await AccountingRepository.findAllAccounts();
    expect(accounts.length).toBeGreaterThanOrEqual(20);

    const trialBalance = await AccountingRepository.getTrialBalance();
    expect(trialBalance.isBalanced).toBe(true);
    // Opening balance entry was 5,000,000 BDT
    expect(trialBalance.totalDebit).toBe('5000000.00');
    expect(trialBalance.totalCredit).toBe('5000000.00');
  });

  it('creates a supplier and updates their balance accurately', async () => {
    const sup = await SupplierRepository.create({
      code: 'SUP-TEST-01',
      name: 'Bashundhara Cement Ltd',
      category: 'cement',
      phone: '+8801700000000',
    });

    expect(sup.name).toBe('Bashundhara Cement Ltd');
    expect(sup.outstandingBalance).toBe('0.0000');

    // Add invoice debt of 250,000 BDT
    const updated = await SupplierRepository.adjustBalance(sup.id, '250000.0000');
    expect(updated.outstandingBalance).toBe('250000.0000');

    // Pay 100,000 BDT
    const paid = await SupplierRepository.adjustBalance(sup.id, '-100000.0000');
    expect(paid.outstandingBalance).toBe('150000.0000');
  });
});
