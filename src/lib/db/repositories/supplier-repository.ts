import { eq, desc } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import { suppliers, type Supplier, type NewSupplier } from '../schema/suppliers';
import { Money } from '../../accounting/decimal-math';
import { ApplicationSettingsRepository } from './settings-repository';

export interface SupplierCategoryItem {
  value: string;
  label: string;
  isCustom?: boolean;
}

const DEFAULT_SUPPLIER_CATEGORIES: SupplierCategoryItem[] = [
  { value: 'cement', label: 'Cement' },
  { value: 'steel', label: 'Steel & Rebar' },
  { value: 'bricks', label: 'Bricks & Blocks' },
  { value: 'aggregates', label: 'Aggregates & Sand' },
  { value: 'tiles', label: 'Tiles & Marble' },
  { value: 'paint', label: 'Paint & Coatings' },
  { value: 'electrical', label: 'Electrical & Lighting' },
  { value: 'plumbing', label: 'Plumbing & Sanitary' },
  { value: 'glass_aluminum', label: 'Glass & Aluminum' },
  { value: 'wood_timber', label: 'Wood & Timber' },
  { value: 'hardware', label: 'Hardware & Fasteners' },
  { value: 'safety_ppe', label: 'Safety & PPE' },
  { value: 'heavy_equipment', label: 'Heavy Equipment & Tools' },
  { value: 'general', label: 'General Materials' },
];

export class SupplierRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async getCategories(): Promise<SupplierCategoryItem[]> {
    const categoryMap = new Map<string, SupplierCategoryItem>();
    for (const cat of DEFAULT_SUPPLIER_CATEGORIES) {
      categoryMap.set(cat.value.toLowerCase(), cat);
    }

    // Load custom categories from system settings
    try {
      const raw = await ApplicationSettingsRepository.getByKey('custom_supplier_categories');
      if (raw) {
        const custom: SupplierCategoryItem[] = JSON.parse(raw);
        for (const c of custom) {
          categoryMap.set(c.value.toLowerCase(), { ...c, isCustom: true });
        }
      }
    } catch {
      // Safe fallback if parsing fails
    }

    // Scan distinct categories from existing suppliers
    try {
      const db = this.getDb();
      const distinctRows = await db
        .selectDistinct({ category: suppliers.category })
        .from(suppliers);

      for (const row of distinctRows as { category: string }[]) {
        if (row.category && !categoryMap.has(row.category.toLowerCase())) {
          const formattedLabel = row.category
            .replace(/[_-]/g, ' ')
            .replace(/\b\w/g, (char) => char.toUpperCase());

          categoryMap.set(row.category.toLowerCase(), {
            value: row.category.toLowerCase(),
            label: formattedLabel,
            isCustom: true,
          });
        }
      }
    } catch {
      // Safe fallback
    }

    return Array.from(categoryMap.values()).sort((a, b) => a.label.localeCompare(b.label));
  }

  static async addCategory(name: string): Promise<SupplierCategoryItem> {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Category name cannot be empty');

    const value = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

    const currentList = await this.getCategories();
    const existing = currentList.find(
      (c) => c.value === value || c.label.toLowerCase() === trimmed.toLowerCase()
    );
    if (existing) {
      return existing;
    }

    const newCategory: SupplierCategoryItem = {
      value,
      label: trimmed,
      isCustom: true,
    };

    let storedCustom: SupplierCategoryItem[] = [];
    try {
      const raw = await ApplicationSettingsRepository.getByKey('custom_supplier_categories');
      if (raw) {
        storedCustom = JSON.parse(raw);
      }
    } catch {
      storedCustom = [];
    }

    storedCustom.push(newCategory);
    await ApplicationSettingsRepository.setKey(
      'custom_supplier_categories',
      JSON.stringify(storedCustom),
      'Custom user-defined supplier categories'
    );

    return newCategory;
  }

  static async deleteCategory(value: string): Promise<{ success: boolean; error?: string }> {
    const db = this.getDb();
    const [inUse] = await db
      .select({ id: suppliers.id })
      .from(suppliers)
      .where(eq(suppliers.category, value))
      .limit(1);

    if (inUse) {
      return {
        success: false,
        error: 'Cannot delete this category because active suppliers are currently using it.',
      };
    }

    let storedCustom: SupplierCategoryItem[] = [];
    try {
      const raw = await ApplicationSettingsRepository.getByKey('custom_supplier_categories');
      if (raw) {
        storedCustom = JSON.parse(raw);
      }
    } catch {
      storedCustom = [];
    }

    const filtered = storedCustom.filter((c) => c.value !== value);
    await ApplicationSettingsRepository.setKey(
      'custom_supplier_categories',
      JSON.stringify(filtered),
      'Custom user-defined supplier categories'
    );

    return { success: true };
  }

  static async getCategoryCounts(): Promise<Record<string, number>> {
    const db = this.getDb();
    const list = await db.select({ category: suppliers.category }).from(suppliers);
    const counts: Record<string, number> = {};
    for (const item of list as { category: string }[]) {
      const cat = (item.category || '').toLowerCase();
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }


  static async findAll(): Promise<Supplier[]> {
    const db = this.getDb();
    return db.select().from(suppliers).orderBy(suppliers.name);
  }

  static async findById(id: string): Promise<Supplier | null> {
    const db = this.getDb();
    const [supplier] = await db.select().from(suppliers).where(eq(suppliers.id, id)).limit(1);
    return supplier || null;
  }

  /**
   * Generates the next sequential unique vendor/supplier code (e.g. SUP-001, SUP-002, ...)
   */
  static async generateNextCode(): Promise<string> {
    const db = this.getDb();
    const allSuppliers = await db.select({ code: suppliers.code }).from(suppliers);
    const existingCodes = new Set((allSuppliers as { code: string }[]).map((s) => s.code?.trim().toUpperCase()));

    let maxNum = 0;
    for (const item of allSuppliers as { code: string }[]) {
      const match = item.code?.trim().match(/^SUP-(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) {
          maxNum = num;
        }
      }
    }

    let nextNum = maxNum + 1;
    let candidate = `SUP-${String(nextNum).padStart(3, '0')}`;

    // Guarantee absolute uniqueness against custom/existing codes
    while (existingCodes.has(candidate)) {
      nextNum++;
      candidate = `SUP-${String(nextNum).padStart(3, '0')}`;
    }

    return candidate;
  }

  static async create(data: NewSupplier): Promise<Supplier> {
    const db = this.getDb();

    // Auto-generate code if empty or whitespace
    let candidateCode = data.code?.trim().toUpperCase();
    if (!candidateCode) {
      candidateCode = await this.generateNextCode();
    } else {
      // If manually provided, ensure uniqueness by checking for collisions
      const existing = await db
        .select({ id: suppliers.id })
        .from(suppliers)
        .where(eq(suppliers.code, candidateCode))
        .limit(1);

      if (existing.length > 0) {
        let suffix = 2;
        let disambiguated = `${candidateCode}-${suffix}`;
        while (
          (await db.select({ id: suppliers.id }).from(suppliers).where(eq(suppliers.code, disambiguated)).limit(1)).length > 0
        ) {
          suffix++;
          disambiguated = `${candidateCode}-${suffix}`;
        }
        candidateCode = disambiguated;
      }
    }

    const [supplier] = await db
      .insert(suppliers)
      .values({
        ...data,
        code: candidateCode,
      })
      .returning();
    return supplier;
  }

  static async delete(id: string): Promise<{ success: boolean; error?: string }> {
    const db = this.getDb();
    try {
      const res = await db.delete(suppliers).where(eq(suppliers.id, id)).returning();
      if (res.length === 0) {
        return { success: false, error: 'Supplier not found.' };
      }
      return { success: true };
    } catch (err: any) {
      if (err?.code === '23503') {
        return {
          success: false,
          error: 'Cannot delete this supplier because they are linked to purchase orders or invoices.',
        };
      }
      return { success: false, error: err?.message || 'Failed to delete supplier.' };
    }
  }

  static async update(id: string, data: Partial<NewSupplier>): Promise<Supplier> {
    const db = this.getDb();
    const [updated] = await db
      .update(suppliers)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(suppliers.id, id))
      .returning();
    return updated;
  }

  static async adjustBalance(id: string, deltaAmount: number | string): Promise<Supplier> {
    const db = this.getDb();
    const [supplier] = await db.select().from(suppliers).where(eq(suppliers.id, id)).limit(1);
    if (!supplier) throw new Error('Supplier not found');

    const newBalance = Money.from(supplier.outstandingBalance).add(deltaAmount).toDbPrecision();

    const [updated] = await db
      .update(suppliers)
      .set({ outstandingBalance: newBalance, updatedAt: new Date() })
      .where(eq(suppliers.id, id))
      .returning();

    return updated;
  }
}
