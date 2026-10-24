import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
dotenv.config({ quiet: true });

import { DatabaseFactory } from './factory';
import {
  users,
  chartOfAccounts,
  brandingSettings,
  systemSettings,
  materials,
  projects,
  constructionPhases,
  suppliers,
  contractors,
  contracts,
} from './schema';
import { STANDARD_CHART_OF_ACCOUNTS } from '../accounting/constants';
import { AccountingService } from '../accounting/accounting-service';

export async function runSeed() {
  console.log('🌱 Starting Bricky database seed...');
  const db = DatabaseFactory.getDatabase();

  try {
    // 1. Seed Chart of Accounts
    console.log('  -> Seeding Standard Chart of Accounts...');
    for (const acc of STANDARD_CHART_OF_ACCOUNTS) {
      await db
        .insert(chartOfAccounts)
        .values({
          code: acc.code,
          name: acc.name,
          type: acc.type,
          subType: acc.subType,
          description: acc.description,
          isSystem: acc.isSystem,
          currency: 'BDT',
          isActive: true,
        })
        .onConflictDoNothing();
    }

    // 2. Seed Default Administrative & Operational Users
    console.log('  -> Seeding Administrative Users...');
    const salt = await bcrypt.genSalt(10);
    const superAdminPasswordHash = await bcrypt.hash('ss112233', salt);
    const accountantPasswordHash = await bcrypt.hash('accountant123456', salt);

    const [adminUser] = await db
      .insert(users)
      .values({
        email: 'ss@gmail.com',
        passwordHash: superAdminPasswordHash,
        fullName: 'System Super Administrator',
        role: 'super_admin',
        isActive: true,
      })
      .onConflictDoNothing()
      .returning();

    await db
      .insert(users)
      .values({
        email: 'accountant@bricky.construction',
        passwordHash: accountantPasswordHash,
        fullName: 'Chief Project Accountant',
        role: 'accountant',
        isActive: true,
      })
      .onConflictDoNothing();

    // 3. Seed Default Branding Settings
    console.log('  -> Seeding Branding Configuration...');
    await db
      .insert(brandingSettings)
      .values({
        appName: 'Bricky',
        appDescription: 'Professional Construction Accounting and Financial Management System',
        primaryColor: '#0f766e',
        accentColor: '#f97316',
        sidebarBg: 'dark',
        supportEmail: 'support@bricky.construction',
      })
      .onConflictDoNothing();

    // 4. Seed Application Settings
    console.log('  -> Seeding Application System Settings...');
    const defaultSettings = [
      { key: 'default_currency', value: 'BDT', desc: 'Default monetary currency' },
      { key: 'currency_symbol', value: '৳', desc: 'Default currency symbol' },
      { key: 'timezone', value: 'Asia/Dhaka', desc: 'Default system timezone' },
      { key: 'date_format', value: 'DD/MM/YYYY', desc: 'Default display date format' },
      { key: 'retention_default_rate', value: '5.0', desc: 'Default contractor retention percentage' },
    ];

    for (const s of defaultSettings) {
      await db
        .insert(systemSettings)
        .values({
          settingKey: s.key,
          settingValue: s.value,
          description: s.desc,
          isPublic: true,
        })
        .onConflictDoNothing();
    }

    // 5. Seed Construction Materials
    console.log('  -> Seeding Construction Materials Catalog...');
    const defaultMaterials = [
      { code: 'MAT-CEM-01', name: 'Portland Composite Cement (PCC)', category: 'cement', uom: 'bags', cost: '550.0000', reorder: '200.0000' },
      { code: 'MAT-STL-01', name: '60-Grade Deformed TMT Steel Rods (16mm/20mm)', category: 'steel', uom: 'tons', cost: '92000.0000', reorder: '5.0000' },
      { code: 'MAT-BRK-01', name: '1st Class Auto Kiln Clay Bricks', category: 'bricks', uom: 'pcs', cost: '12.5000', reorder: '10000.0000' },
      { code: 'MAT-SND-01', name: 'Sylhet Coarse Sand (FM 2.5)', category: 'sand', uom: 'cft', cost: '48.0000', reorder: '500.0000' },
      { code: 'MAT-AGG-01', name: '3/4" Crushed Stone Aggregate (Black Stone)', category: 'aggregates', uom: 'cft', cost: '160.0000', reorder: '500.0000' },
      { code: 'MAT-TIL-01', name: '24"x24" Homogeneous Polished Floor Tiles', category: 'tiles', uom: 'sqft', cost: '115.0000', reorder: '1000.0000' },
      { code: 'MAT-PNT-01', name: 'Weathercoat Exterior Acrylic Paint', category: 'paint', uom: 'litres', cost: '620.0000', reorder: '50.0000' },
      { code: 'MAT-ELC-01', name: 'Concealed PVC Electric Conduit 1"', category: 'electrical', uom: 'pcs', cost: '85.0000', reorder: '100.0000' },
      { code: 'MAT-PLM-01', name: 'uPVC Sanitary Drainage Pipe 4"', category: 'plumbing', uom: 'pcs', cost: '450.0000', reorder: '40.0000' },
    ];

    for (const m of defaultMaterials) {
      await db
        .insert(materials)
        .values({
          code: m.code,
          name: m.name,
          category: m.category,
          unitOfMeasure: m.uom,
          standardCost: m.cost,
          reorderLevel: m.reorder,
          isActive: true,
        })
        .onConflictDoNothing();
    }

    // 6. Seed Sample Residential Project
    console.log('  -> Seeding Sample Residential Construction Project...');
    const [project] = await db
      .insert(projects)
      .values({
        code: 'PRJ-2026-01',
        name: 'Skyline Commercial Center',
        description: 'Design and construction of multi-story complex with underground parking',
        location: 'Central Financial District',
        status: 'active',
        totalBudget: '25000000.0000', // 2.5 Crore BDT
        currency: 'BDT',
        startDate: new Date('2026-01-15'),
        plannedCompletionDate: new Date('2027-06-30'),
        createdById: adminUser?.id,
      })
      .onConflictDoNothing()
      .returning();

    if (project) {
      // Seed 12 standard residential construction phases
      console.log('  -> Seeding 12 Construction Phases for Project...');
      const phasesList = [
        { seq: 1, code: 'PH-01', name: 'Site Preparation & Boundary Wall', budget: '800000.0000' },
        { seq: 2, code: 'PH-02', name: 'Soil Excavation & Earthwork', budget: '1200000.0000' },
        { seq: 3, code: 'PH-03', name: 'Cast-in-Situ Foundation & Piling', budget: '4500000.0000' },
        { seq: 4, code: 'PH-04', name: 'Ground & Upper Floor RCC Structural Frame', budget: '6500000.0000' },
        { seq: 5, code: 'PH-05', name: 'Exterior & Interior Brickwork', budget: '2200000.0000' },
        { seq: 6, code: 'PH-06', name: 'Roof Slab Casting & Waterproofing', budget: '1100000.0000' },
        { seq: 7, code: 'PH-07', name: 'Concealed Plumbing & Sanitary Rough-in', budget: '1400000.0000' },
        { seq: 8, code: 'PH-08', name: 'Concealed Electrical Conduit & Wiring', budget: '1300000.0000' },
        { seq: 9, code: 'PH-09', name: 'Wall & Ceiling Cement Plastering', budget: '1500000.0000' },
        { seq: 10, code: 'PH-10', name: 'Vitrified Tile & Marble Flooring', budget: '2000000.0000' },
        { seq: 11, code: 'PH-11', name: 'Interior & Exterior Putty & Painting', budget: '1200000.0000' },
        { seq: 12, code: 'PH-12', name: 'Architectural Finishing, Glass & Fixtures', budget: '1300000.0000' },
      ];

      for (const p of phasesList) {
        await db
          .insert(constructionPhases)
          .values({
            projectId: project.id,
            sequenceOrder: p.seq,
            code: p.code,
            name: p.name,
            plannedBudget: p.budget,
            status: p.seq <= 3 ? 'in_progress' : 'pending',
          })
          .onConflictDoNothing();
      }
    }

    // 6b. Seed Sample Single Building / Villa Project (Multi-Purpose Support)
    console.log('  -> Seeding Sample Single Building / Villa Project...');
    const [villaProject] = await db
      .insert(projects)
      .values({
        code: 'PRJ-2026-02',
        name: 'Pinecrest Villa (G+2 Residence)',
        description: 'Turnkey construction of single residential luxury villa with private garden',
        location: 'Lakeview Residential Enclave',
        status: 'active',
        totalBudget: '8500000.0000', // 85 Lakh BDT
        currency: 'BDT',
        startDate: new Date('2026-03-01'),
        plannedCompletionDate: new Date('2026-12-15'),
        createdById: adminUser?.id,
      })
      .onConflictDoNothing()
      .returning();

    if (villaProject) {
      console.log('  -> Seeding 6 Streamlined Phases for Single Building...');
      const villaPhases = [
        { seq: 1, code: 'PH-01', name: 'Site Preparation & Foundation Earthwork', budget: '1200000.0000', status: 'completed' },
        { seq: 2, code: 'PH-02', name: 'Structural Superstructure & RCC Columns', budget: '2500000.0000', status: 'in_progress' },
        { seq: 3, code: 'PH-03', name: 'Masonry, Brickwork & Enclosure', budget: '1400000.0000', status: 'pending' },
        { seq: 4, code: 'PH-04', name: 'Plumbing, Electrical & Mechanical Rough-in', budget: '1100000.0000', status: 'pending' },
        { seq: 5, code: 'PH-05', name: 'Interior Plaster, Tiles, Paint & Fixtures', budget: '1800000.0000', status: 'pending' },
        { seq: 6, code: 'PH-06', name: 'Final Inspection, Testing & Handover', budget: '500000.0000', status: 'pending' },
      ];
      for (const vp of villaPhases) {
        await db
          .insert(constructionPhases)
          .values({
            projectId: villaProject.id,
            sequenceOrder: vp.seq,
            code: vp.code,
            name: vp.name,
            plannedBudget: vp.budget,
            status: vp.status,
          })
          .onConflictDoNothing();
      }
    }

    // 7. Seed Sample Supplier
    console.log('  -> Seeding Sample Supplier...');
    await db
      .insert(suppliers)
      .values({
        code: 'SUP-001',
        name: 'Shah Cement & Steel Corporation',
        contactPerson: 'Mr. Rafiqul Islam',
        email: 'sales@shahcement-steel.com',
        phone: '+8801711234567',
        address: '88 Bir Uttam C.R. Datta Road, Dhaka',
        category: 'cement',
        taxNumber: 'TIN-4829104829',
        bankDetails: 'Dutch-Bangla Bank Ltd, Kawran Bazar Branch, A/C: 104.120.98765',
        outstandingBalance: '0.0000',
        isActive: true,
      })
      .onConflictDoNothing();

    // 8. Seed Sample Contractor
    console.log('  -> Seeding Sample Contractor...');
    const [contractor] = await db
      .insert(contractors)
      .values({
        code: 'CON-001',
        name: 'Bengal Structural Engineering & Civil Works',
        contactPerson: 'Engr. Tanvir Ahmed',
        email: 'tanvir@bengaleng.com',
        phone: '+8801819876543',
        trade: 'civil',
        address: 'House 14, Sector 7, Uttara, Dhaka',
        taxNumber: 'TIN-9382019481',
        bankDetails: 'BRAC Bank Ltd, Uttara Branch, A/C: 15012048291001',
        outstandingBalance: '0.0000',
        isActive: true,
      })
      .onConflictDoNothing()
      .returning();

    if (contractor && project) {
      await db
        .insert(contracts)
        .values({
          contractNumber: 'CTR-2026-001',
          contractorId: contractor.id,
          projectId: project.id,
          title: 'Subcontract for RCC Superstructure and Brick Masonry',
          agreedAmount: '5500000.0000',
          advanceAmount: '500000.0000',
          retentionPercent: '5.00',
          status: 'active',
          startDate: new Date('2026-02-01'),
          endDate: new Date('2026-11-30'),
        })
        .onConflictDoNothing();
    }

    // 9. Post Initial Capital Contribution Balanced Journal Entry
    console.log('  -> Posting Opening Capital Contribution Journal Entry...');
    try {
      const bankAcc = await AccountingService.getAccountByCode('1020');
      const equityAcc = await AccountingService.getAccountByCode('3010');

      await AccountingService.postJournalEntry({
        entryNumber: 'JE-2026-OPEN-001',
        entryDate: new Date('2026-01-01'),
        description: "Opening Owner's Capital Deposit into Project Bank Account",
        referenceType: 'capital',
        lines: [
          {
            accountId: bankAcc.id,
            description: 'Capital funds received in Bank',
            debitAmount: '5000000.0000',
            creditAmount: '0.0000',
            projectId: project?.id,
          },
          {
            accountId: equityAcc.id,
            description: "Owner's Equity Contribution",
            debitAmount: '0.0000',
            creditAmount: '5000000.0000',
            projectId: project?.id,
          },
        ],
      });
      console.log('     ✓ Opening Journal Entry posted successfully (5,000,000 BDT balanced)!');
    } catch {
      // ignore if already seeded
    }

    console.log('✅ Bricky database seed completed successfully!');
  } catch (error) {
    console.error('❌ Database seed failed:', error);
    throw error;
  }
}

if (require.main === module) {
  runSeed()
    .then(() => DatabaseFactory.close())
    .catch(() => process.exit(1));
}
