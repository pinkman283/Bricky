export interface StandardAccountDef {
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  subType: string;
  description: string;
  isSystem: boolean;
}

export const STANDARD_CHART_OF_ACCOUNTS: StandardAccountDef[] = [
  // Assets (1000 - 1999)
  {
    code: '1010',
    name: 'Cash in Hand (Site Cash)',
    type: 'asset',
    subType: 'cash',
    description: 'Petty cash and on-site cash funds for daily construction purchases',
    isSystem: true,
  },
  {
    code: '1020',
    name: 'Bank Account - Primary Operating',
    type: 'asset',
    subType: 'bank',
    description: 'Primary corporate / project bank account for wires and cheques',
    isSystem: true,
  },
  {
    code: '1030',
    name: 'Construction Material Inventory',
    type: 'asset',
    subType: 'inventory',
    description: 'Materials stored at site or warehouse prior to phase installation/consumption',
    isSystem: true,
  },
  {
    code: '1040',
    name: 'Advances Paid to Contractors',
    type: 'asset',
    subType: 'current_asset',
    description: 'Mobilization advances and advance disbursements to subcontractors',
    isSystem: true,
  },
  {
    code: '1050',
    name: 'Advances Paid to Suppliers',
    type: 'asset',
    subType: 'current_asset',
    description: 'Advance payments made against pending material purchase orders',
    isSystem: true,
  },

  // Liabilities (2000 - 2999)
  {
    code: '2010',
    name: 'Accounts Payable - Material Suppliers',
    type: 'liability',
    subType: 'accounts_payable',
    description: 'Billed amounts owed to cement, steel, brick, and hardware suppliers',
    isSystem: true,
  },
  {
    code: '2020',
    name: 'Contractor Payables',
    type: 'liability',
    subType: 'accounts_payable',
    description: 'Certified milestone bills owed to trade contractors',
    isSystem: true,
  },
  {
    code: '2030',
    name: 'Retention Money Withheld',
    type: 'liability',
    subType: 'current_liability',
    description: 'Withheld retention guarantee percentage from contractor bills pending defect liability',
    isSystem: true,
  },
  {
    code: '2040',
    name: 'Accrued Daily Labor Payables',
    type: 'liability',
    subType: 'current_liability',
    description: 'Accrued wages for daily and piecework labor pending weekly settlement',
    isSystem: true,
  },

  // Equity (3000 - 3999)
  {
    code: '3010',
    name: "Owner's Capital Contribution",
    type: 'equity',
    subType: 'owner_equity',
    description: 'Capital injected by the homeowner or developer into the project',
    isSystem: true,
  },
  {
    code: '3020',
    name: "Owner's Drawings / Withdrawals",
    type: 'equity',
    subType: 'owner_equity',
    description: 'Funds withdrawn by project owners',
    isSystem: true,
  },
  {
    code: '3030',
    name: 'Retained Project Capital',
    type: 'equity',
    subType: 'retained_earnings',
    description: 'Cumulative project net balance and equity reserves',
    isSystem: true,
  },

  // Revenue (4000 - 4999)
  {
    code: '4010',
    name: 'Project Revenue / Client Billings',
    type: 'revenue',
    subType: 'revenue',
    description: 'Revenue billed to clients or developer milestones',
    isSystem: true,
  },
  {
    code: '4020',
    name: 'Scrap & Surplus Material Sales',
    type: 'revenue',
    subType: 'other_income',
    description: 'Income from selling leftover steel off-cuts, empty cement bags, or scrap',
    isSystem: false,
  },

  // Expenses (5000 - 5999)
  {
    code: '5010',
    name: 'Construction Material Expenses',
    type: 'expense',
    subType: 'construction_expense',
    description: 'Direct cost of cement, steel, bricks, sand, tiles, paint installed into work',
    isSystem: true,
  },
  {
    code: '5020',
    name: 'Direct Labor Wages',
    type: 'expense',
    subType: 'labor_expense',
    description: 'Daily mason, helper, bar-bender, and carpenter wage payments',
    isSystem: true,
  },
  {
    code: '5030',
    name: 'Subcontractor / Trade Contract Expenses',
    type: 'expense',
    subType: 'construction_expense',
    description: 'Certified subcontract costs (piling, electrical, plumbing, plaster, tiles)',
    isSystem: true,
  },
  {
    code: '5040',
    name: 'Equipment & Machinery Rental',
    type: 'expense',
    subType: 'construction_expense',
    description: 'Concrete mixer, hoist, vibrator, excavator, and scaffold rental fees',
    isSystem: true,
  },
  {
    code: '5050',
    name: 'Site Logistics & Transportation',
    type: 'expense',
    subType: 'construction_expense',
    description: 'Truck freight, unloading labor, and material delivery charges',
    isSystem: true,
  },
  {
    code: '5060',
    name: 'Permits, Approvals & Government Fees',
    type: 'expense',
    subType: 'overhead_expense',
    description: 'RAJUK / municipal building approvals, soil testing, survey, and utility connection fees',
    isSystem: true,
  },
  {
    code: '5070',
    name: 'Site Utilities (Electricity & Water)',
    type: 'expense',
    subType: 'overhead_expense',
    description: 'Temporary construction electricity (DESCO/DPDC) and water supply costs',
    isSystem: true,
  },
  {
    code: '5080',
    name: 'General Site Overhead & Security',
    type: 'expense',
    subType: 'overhead_expense',
    description: 'Night guard wages, site shed maintenance, safety gear, and tea/hospitality',
    isSystem: true,
  },
];
