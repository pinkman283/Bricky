import { ilike, or } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import { projects, constructionPhases, type Project, type ConstructionPhase } from '../schema/projects';
import { expenses, type Expense } from '../schema/expenses';
import { contractors, type Contractor } from '../schema/contractors';
import { suppliers, type Supplier } from '../schema/suppliers';
import { materials, type Material } from '../schema/materials';
import { chartOfAccounts, type Account } from '../schema/accounting';
import {
  type GlobalSearchResultItem,
  type SearchResultsGroup,
  APP_NAVIGATION_ITEMS,
} from '@/lib/search/types';

export type { GlobalSearchResultItem, SearchResultsGroup };
export { APP_NAVIGATION_ITEMS };

export class SearchRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async search(query: string, limitPerCategory = 5): Promise<SearchResultsGroup[]> {
    const trimmed = query.trim().toLowerCase();
    const groups: SearchResultsGroup[] = [];

    // 1. Filter Navigation Pages immediately
    const matchedPages = APP_NAVIGATION_ITEMS.filter((item) => {
      if (!trimmed) return true;
      return (
        item.title.toLowerCase().includes(trimmed) ||
        item.subtitle.toLowerCase().includes(trimmed) ||
        item.badge?.toLowerCase().includes(trimmed)
      );
    }).slice(0, trimmed ? 6 : 8);

    if (matchedPages.length > 0) {
      groups.push({
        category: 'pages',
        label: trimmed ? 'Matched Navigation' : 'Quick Access Pages',
        items: matchedPages,
      });
    }

    if (!trimmed) {
      return groups;
    }

    const term = `%${trimmed}%`;
    const db = this.getDb();

    try {
      const [
        matchedProjects,
        matchedExpenses,
        matchedContractors,
        matchedSuppliers,
        matchedMaterials,
        matchedAccounts,
        matchedPhases,
      ] = await Promise.all([
        // Projects
        db
          .select()
          .from(projects)
          .where(
            or(
              ilike(projects.name, term),
              ilike(projects.code, term),
              ilike(projects.location, term)
            )
          )
          .limit(limitPerCategory),

        // Expenses
        db
          .select()
          .from(expenses)
          .where(
            or(
              ilike(expenses.expenseNumber, term),
              ilike(expenses.payeeName, term),
              ilike(expenses.description, term),
              ilike(expenses.category, term)
            )
          )
          .limit(limitPerCategory),

        // Contractors
        db
          .select()
          .from(contractors)
          .where(
            or(
              ilike(contractors.name, term),
              ilike(contractors.code, term),
              ilike(contractors.trade, term),
              ilike(contractors.contactPerson, term)
            )
          )
          .limit(limitPerCategory),

        // Suppliers
        db
          .select()
          .from(suppliers)
          .where(
            or(
              ilike(suppliers.name, term),
              ilike(suppliers.code, term),
              ilike(suppliers.category, term),
              ilike(suppliers.contactPerson, term)
            )
          )
          .limit(limitPerCategory),

        // Materials
        db
          .select()
          .from(materials)
          .where(
            or(
              ilike(materials.name, term),
              ilike(materials.code, term),
              ilike(materials.category, term)
            )
          )
          .limit(limitPerCategory),

        // Chart of Accounts
        db
          .select()
          .from(chartOfAccounts)
          .where(
            or(
              ilike(chartOfAccounts.code, term),
              ilike(chartOfAccounts.name, term),
              ilike(chartOfAccounts.type, term),
              ilike(chartOfAccounts.subType, term)
            )
          )
          .limit(limitPerCategory),

        // Construction Phases
        db
          .select()
          .from(constructionPhases)
          .where(
            or(
              ilike(constructionPhases.name, term),
              ilike(constructionPhases.code, term)
            )
          )
          .limit(limitPerCategory),
      ]);

      // Projects Group
      if (matchedProjects.length > 0) {
        groups.push({
          category: 'projects',
          label: 'Projects',
          items: (matchedProjects as Project[]).map((p: Project) => ({
            id: p.id,
            title: p.name,
            subtitle: `${p.code} • ${p.location || 'Site Location'}`,
            category: 'projects',
            categoryLabel: 'Project',
            href: '/projects',
            badge: p.status.toUpperCase(),
          })),
        });
      }

      // Expenses Group
      if (matchedExpenses.length > 0) {
        groups.push({
          category: 'expenses',
          label: 'Expenses & Vouchers',
          items: (matchedExpenses as Expense[]).map((e: Expense) => ({
            id: e.id,
            title: e.description || e.payeeName,
            subtitle: `${e.expenseNumber} • Payee: ${e.payeeName} • ${e.category}`,
            category: 'expenses',
            categoryLabel: 'Expense',
            href: '/expenses',
            badge: `BDT ${Number(e.totalAmount || 0).toLocaleString()}`,
          })),
        });
      }

      // Contractors Group
      if (matchedContractors.length > 0) {
        groups.push({
          category: 'contractors',
          label: 'Contractors',
          items: (matchedContractors as Contractor[]).map((c: Contractor) => ({
            id: c.id,
            title: c.name,
            subtitle: `${c.code} • Trade: ${c.trade} ${c.contactPerson ? `• ${c.contactPerson}` : ''}`,
            category: 'contractors',
            categoryLabel: 'Contractor',
            href: '/contractors',
            badge: c.trade,
          })),
        });
      }

      // Suppliers Group
      if (matchedSuppliers.length > 0) {
        groups.push({
          category: 'suppliers',
          label: 'Suppliers & Vendors',
          items: (matchedSuppliers as Supplier[]).map((s: Supplier) => ({
            id: s.id,
            title: s.name,
            subtitle: `${s.code} • Category: ${s.category} ${s.phone ? `• ${s.phone}` : ''}`,
            category: 'suppliers',
            categoryLabel: 'Supplier',
            href: '/suppliers',
            badge: s.category,
          })),
        });
      }

      // Materials Group
      if (matchedMaterials.length > 0) {
        groups.push({
          category: 'materials',
          label: 'Materials Master',
          items: (matchedMaterials as Material[]).map((m: Material) => ({
            id: m.id,
            title: m.name,
            subtitle: `${m.code} • Category: ${m.category} • Unit: ${m.unitOfMeasure}`,
            category: 'materials',
            categoryLabel: 'Material',
            href: '/materials',
            badge: `Per ${m.unitOfMeasure}`,
          })),
        });
      }

      // Chart of Accounts Group
      if (matchedAccounts.length > 0) {
        groups.push({
          category: 'accounting',
          label: 'Chart of Accounts',
          items: (matchedAccounts as Account[]).map((a: Account) => ({
            id: a.id,
            title: `${a.code} - ${a.name}`,
            subtitle: `Type: ${a.type.toUpperCase()} • Subtype: ${a.subType}`,
            category: 'accounting',
            categoryLabel: 'GL Account',
            href: '/accounting/accounts',
            badge: a.type.toUpperCase(),
          })),
        });
      }

      // Phases Group
      if (matchedPhases.length > 0) {
        groups.push({
          category: 'phases',
          label: 'Construction Phases',
          items: (matchedPhases as ConstructionPhase[]).map((ph: ConstructionPhase) => ({
            id: ph.id,
            title: ph.name,
            subtitle: `${ph.code} • Construction Milestone Phase`,
            category: 'phases',
            categoryLabel: 'Phase',
            href: '/phases',
            badge: ph.status.toUpperCase(),
          })),
        });
      }
    } catch (err) {
      console.error('Global search error:', err);
    }

    return groups;
  }
}
