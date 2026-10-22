import { eq, desc, and } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import {
  purchaseOrders,
  purchaseOrderItems,
  supplierInvoices,
  type PurchaseOrder,
  type NewPurchaseOrder,
  type PurchaseOrderItem,
  type NewPurchaseOrderItem,
  type SupplierInvoice,
  type NewSupplierInvoice,
} from '../schema/purchases';
import { suppliers } from '../schema/suppliers';
import { projects } from '../schema/projects';
import { materials } from '../schema/materials';
import { Money } from '../../accounting/decimal-math';

export class PurchaseRepository {
  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  static async findAllPOs(projectId?: string) {
    const db = this.getDb();
    const query = db
      .select({
        po: purchaseOrders,
        supplier: suppliers,
        project: projects,
      })
      .from(purchaseOrders)
      .innerJoin(suppliers, eq(purchaseOrders.supplierId, suppliers.id))
      .innerJoin(projects, eq(purchaseOrders.projectId, projects.id));

    if (projectId) {
      return query.where(eq(purchaseOrders.projectId, projectId)).orderBy(desc(purchaseOrders.orderDate));
    }
    return query.orderBy(desc(purchaseOrders.orderDate));
  }

  static async findPOById(id: string) {
    const db = this.getDb();
    const [result] = await db
      .select({
        po: purchaseOrders,
        supplier: suppliers,
        project: projects,
      })
      .from(purchaseOrders)
      .innerJoin(suppliers, eq(purchaseOrders.supplierId, suppliers.id))
      .innerJoin(projects, eq(purchaseOrders.projectId, projects.id))
      .where(eq(purchaseOrders.id, id))
      .limit(1);

    if (!result) return null;

    const items = await db
      .select({
        item: purchaseOrderItems,
        material: materials,
      })
      .from(purchaseOrderItems)
      .innerJoin(materials, eq(purchaseOrderItems.materialId, materials.id))
      .where(eq(purchaseOrderItems.purchaseOrderId, id));

    return {
      ...result.po,
      supplier: result.supplier,
      project: result.project,
      items,
    };
  }

  static async createPO(
    poData: NewPurchaseOrder,
    itemsData: Array<{ materialId: string; description?: string; quantityOrdered: string | number; unitPrice: string | number }>
  ): Promise<PurchaseOrder> {
    const db = this.getDb();

    return await (db as any).transaction(async (tx: any) => {
      let subtotal = Money.from(0);
      const computedItems = itemsData.map((item) => {
        const qty = Money.from(item.quantityOrdered);
        const price = Money.from(item.unitPrice);
        const itemTotal = qty.mul(price);
        subtotal = subtotal.add(itemTotal);
        return {
          materialId: item.materialId,
          description: item.description,
          quantityOrdered: qty.toDbPrecision(),
          unitPrice: price.toDbPrecision(),
          totalPrice: itemTotal.toDbPrecision(),
        };
      });

      const tax = Money.from(poData.taxAmount || 0);
      const addCharges = Money.from(poData.additionalCharges || 0);
      const grandTotal = subtotal.add(tax).add(addCharges);

      const [po] = await tx
        .insert(purchaseOrders)
        .values({
          ...poData,
          subtotal: subtotal.toDbPrecision(),
          totalAmount: grandTotal.toDbPrecision(),
        })
        .returning();

      for (const item of computedItems) {
        await tx.insert(purchaseOrderItems).values({
          purchaseOrderId: po.id,
          ...item,
        });
      }

      return po;
    });
  }

  static async findAllInvoices(supplierId?: string) {
    const db = this.getDb();
    const query = db
      .select({
        invoice: supplierInvoices,
        supplier: suppliers,
        project: projects,
      })
      .from(supplierInvoices)
      .innerJoin(suppliers, eq(supplierInvoices.supplierId, suppliers.id))
      .innerJoin(projects, eq(supplierInvoices.projectId, projects.id));

    if (supplierId) {
      return query.where(eq(supplierInvoices.supplierId, supplierId)).orderBy(desc(supplierInvoices.invoiceDate));
    }
    return query.orderBy(desc(supplierInvoices.invoiceDate));
  }

  static async findInvoiceById(id: string) {
    const db = this.getDb();
    const [result] = await db
      .select({
        invoice: supplierInvoices,
        supplier: suppliers,
        project: projects,
      })
      .from(supplierInvoices)
      .innerJoin(suppliers, eq(supplierInvoices.supplierId, suppliers.id))
      .innerJoin(projects, eq(supplierInvoices.projectId, projects.id))
      .where(eq(supplierInvoices.id, id))
      .limit(1);

    return result || null;
  }

  static async createInvoice(data: NewSupplierInvoice): Promise<SupplierInvoice> {
    const db = this.getDb();
    const [invoice] = await db.insert(supplierInvoices).values(data).returning();
    return invoice;
  }

  static async applyPaymentToInvoice(invoiceId: string, paymentAmount: string | number): Promise<SupplierInvoice> {
    const db = this.getDb();
    const [inv] = await db.select().from(supplierInvoices).where(eq(supplierInvoices.id, invoiceId)).limit(1);
    if (!inv) throw new Error('Invoice not found');

    const newPaid = Money.from(inv.paidAmount).add(paymentAmount);
    const total = Money.from(inv.totalAmount);
    const newOutstanding = total.sub(newPaid);

    let status = 'partially_paid';
    if (newOutstanding.isZero() || newOutstanding.isNegative()) {
      status = 'paid';
    }

    const [updated] = await db
      .update(supplierInvoices)
      .set({
        paidAmount: newPaid.toDbPrecision(),
        outstandingBalance: newOutstanding.toDbPrecision(),
        status,
        updatedAt: new Date(),
      })
      .where(eq(supplierInvoices.id, invoiceId))
      .returning();

    return updated;
  }
}
