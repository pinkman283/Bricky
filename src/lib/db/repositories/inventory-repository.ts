import { eq, desc, and } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import {
  materials,
  type Material,
  type NewMaterial,
} from '../schema/materials';
import {
  inventoryItems,
  inventoryMovements,
  type InventoryItem,
  type NewInventoryItem,
  type InventoryMovement,
  type NewInventoryMovement,
} from '../schema/inventory';
import { projects } from '../schema/projects';
import { Money } from '../../accounting/decimal-math';

export class InventoryRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async findAllMaterials(): Promise<Material[]> {
    const db = this.getDb();
    return db.select().from(materials).orderBy(materials.category, materials.name);
  }

  static async findMaterialById(id: string): Promise<Material | null> {
    const db = this.getDb();
    const [mat] = await db.select().from(materials).where(eq(materials.id, id)).limit(1);
    return mat || null;
  }

  static async createMaterial(data: NewMaterial): Promise<Material> {
    const db = this.getDb();
    const [mat] = await db.insert(materials).values(data).returning();
    return mat;
  }

  static async deleteMaterial(id: string): Promise<{ success: boolean; error?: string }> {
    const db = this.getDb();
    try {
      const res = await db.delete(materials).where(eq(materials.id, id)).returning();
      if (res.length === 0) {
        return { success: false, error: 'Material not found.' };
      }
      return { success: true };
    } catch (err: any) {
      if (err?.code === '23503') {
        return {
          success: false,
          error: 'Cannot delete this material because it is linked to purchase orders or inventory records.',
        };
      }
      return { success: false, error: err?.message || 'Failed to delete material.' };
    }
  }

  static async findStockByProject(projectId: string) {
    const db = this.getDb();
    return db
      .select({
        item: inventoryItems,
        material: materials,
      })
      .from(inventoryItems)
      .innerJoin(materials, eq(inventoryItems.materialId, materials.id))
      .where(eq(inventoryItems.projectId, projectId));
  }

  static async findMovements(projectId?: string) {
    const db = this.getDb();
    const query = db
      .select({
        movement: inventoryMovements,
        material: materials,
        project: projects,
      })
      .from(inventoryMovements)
      .innerJoin(materials, eq(inventoryMovements.materialId, materials.id))
      .innerJoin(projects, eq(inventoryMovements.projectId, projects.id));

    if (projectId) {
      return query.where(eq(inventoryMovements.projectId, projectId)).orderBy(desc(inventoryMovements.movementDate));
    }
    return query.orderBy(desc(inventoryMovements.movementDate));
  }

  /**
   * Records an inventory movement and atomically updates the project's current stock
   */
  static async recordMovement(data: NewInventoryMovement): Promise<InventoryMovement> {
    const db = this.getDb();

    return await (db as any).transaction(async (tx: any) => {
      const [movement] = await tx.insert(inventoryMovements).values(data).returning();

      // Find or create inventory item record
      const [existingItem] = await tx
        .select()
        .from(inventoryItems)
        .where(
          and(
            eq(inventoryItems.projectId, data.projectId),
            eq(inventoryItems.materialId, data.materialId)
          )
        )
        .limit(1);

      const moveQty = Money.from(data.quantity);
      const moveUnitCost = Money.from(data.unitCost);
      const moveTotalCost = Money.from(data.totalCost);

      if (!existingItem) {
        // First stock entry
        await tx.insert(inventoryItems).values({
          projectId: data.projectId,
          materialId: data.materialId,
          currentQuantity: moveQty.toDbPrecision(),
          averageUnitCost: moveUnitCost.toDbPrecision(),
          totalValue: moveTotalCost.toDbPrecision(),
        });
      } else {
        const curQty = Money.from(existingItem.currentQuantity);
        const curVal = Money.from(existingItem.totalValue);

        let newQty = curQty;
        let newVal = curVal;

        if (data.movementType === 'receipt') {
          newQty = curQty.add(moveQty);
          newVal = curVal.add(moveTotalCost);
        } else if (data.movementType === 'consumption' || data.movementType === 'return_to_supplier') {
          newQty = curQty.sub(moveQty);
          newVal = curVal.sub(moveTotalCost);
        } else if (data.movementType === 'adjustment') {
          newQty = moveQty;
          newVal = moveTotalCost;
        }

        const newAvgCost = newQty.isPositive() ? newVal.div(newQty) : moveUnitCost;

        await tx
          .update(inventoryItems)
          .set({
            currentQuantity: newQty.toDbPrecision(),
            averageUnitCost: newAvgCost.toDbPrecision(),
            totalValue: newVal.toDbPrecision(),
            updatedAt: new Date(),
          })
          .where(eq(inventoryItems.id, existingItem.id));
      }

      return movement;
    });
  }
}
