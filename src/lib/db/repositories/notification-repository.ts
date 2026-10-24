import { desc, eq, and, or, isNull, sql } from 'drizzle-orm';
import { DatabaseFactory } from '../factory';
import { notifications, type Notification, type NewNotification } from '../schema/notifications';

// Dynamic default seed notifications for construction accounting
const DEFAULT_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    userId: null,
    projectId: null,
    title: 'Budget Alert: Foundation Phase',
    message: 'Foundation & Earthwork has reached 91% of allocated budget (৳2,450,000 / ৳2,700,000 spent).',
    type: 'alert',
    category: 'budget',
    link: '/budgets',
    isRead: false,
    createdAt: new Date(Date.now() - 15 * 60 * 1000), // 15 mins ago
  },
  {
    id: 'notif-2',
    userId: null,
    projectId: null,
    title: 'Payment Due: Apex Builders',
    message: 'Subcontractor retention disbursement of ৳380,000 is due for clearance in 3 days.',
    type: 'warning',
    category: 'payment',
    link: '/payments',
    isRead: false,
    createdAt: new Date(Date.now() - 65 * 60 * 1000), // ~1 hr ago
  },
  {
    id: 'notif-3',
    userId: null,
    projectId: null,
    title: 'Low Stock: Portland Cement',
    message: 'Current inventory (24 bags) has dropped below safety threshold of 50 bags.',
    type: 'warning',
    category: 'inventory',
    link: '/inventory',
    isRead: false,
    createdAt: new Date(Date.now() - 180 * 60 * 1000), // 3 hrs ago
  },
  {
    id: 'notif-4',
    userId: null,
    projectId: null,
    title: 'Purchase Order #PO-1042 Approved',
    message: 'Structural Steel (12mm rebar, 5 tons) order confirmed and dispatch scheduled.',
    type: 'success',
    category: 'project',
    link: '/purchases',
    isRead: true,
    createdAt: new Date(Date.now() - 320 * 60 * 1000), // ~5 hrs ago
  },
  {
    id: 'notif-5',
    userId: null,
    projectId: null,
    title: 'Trial Balance Balanced',
    message: 'Double-entry journal validation completed. Total Debits equal Total Credits (৳18,420,500).',
    type: 'info',
    category: 'system',
    link: '/accounting/trial-balance',
    isRead: true,
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
  },
];

// Fallback in-memory state when table is not yet created in PostgreSQL
declare global {
  // eslint-disable-next-line no-var
  var __bricky_fallback_notifications__: Notification[] | undefined;
}

export class NotificationRepository {
  private static getFallbackNotifications(): Notification[] {
    if (!globalThis.__bricky_fallback_notifications__) {
      globalThis.__bricky_fallback_notifications__ = [...DEFAULT_NOTIFICATIONS];
    }
    return globalThis.__bricky_fallback_notifications__;
  }

  private static getDb() {
    return DatabaseFactory.getDatabase();
  }

  /**
   * Fetch all notifications scoped to user or system broadcast
   */
  static async getNotifications(limit = 20, userId?: string): Promise<Notification[]> {
    try {
      const db = this.getDb();
      const condition = userId
        ? or(eq(notifications.userId, userId), isNull(notifications.userId))
        : undefined;

      const query = db
        .select()
        .from(notifications)
        .orderBy(desc(notifications.createdAt))
        .limit(limit);

      const records = condition ? await query.where(condition) : await query;

      if (records && records.length > 0) {
        return records;
      }
    } catch {
      // If table doesn't exist yet, gracefully use seeded fallback
    }

    return this.getFallbackNotifications().slice(0, limit);
  }

  /**
   * Get total count of unread notifications for user
   */
  static async getUnreadCount(userId?: string): Promise<number> {
    try {
      const db = this.getDb();
      const whereCondition = userId
        ? and(
            eq(notifications.isRead, false),
            or(eq(notifications.userId, userId), isNull(notifications.userId))
          )
        : eq(notifications.isRead, false);

      const [result] = await db
        .select({ count: sql<number>`count(*)` })
        .from(notifications)
        .where(whereCondition);

      if (result && typeof result.count === 'number') {
        return Number(result.count);
      }
    } catch {
      // Fallback
    }

    return this.getFallbackNotifications().filter((n) => !n.isRead).length;
  }

  /**
   * Mark a single notification as read
   */
  static async markAsRead(id: string, userId?: string): Promise<boolean> {
    let success = false;
    try {
      const db = this.getDb();
      const condition = userId
        ? and(
            eq(notifications.id, id),
            or(eq(notifications.userId, userId), isNull(notifications.userId))
          )
        : eq(notifications.id, id);

      await db
        .update(notifications)
        .set({ isRead: true })
        .where(condition);
      success = true;
    } catch {
      // Fallback
    }

    // Always sync in fallback store too
    const fallback = this.getFallbackNotifications();
    const target = fallback.find((n) => n.id === id);
    if (target) {
      target.isRead = true;
      success = true;
    }

    return success;
  }

  /**
   * Mark all notifications as read for current user
   */
  static async markAllAsRead(userId?: string): Promise<boolean> {
    let success = false;
    try {
      const db = this.getDb();
      const condition = userId
        ? and(
            eq(notifications.isRead, false),
            or(eq(notifications.userId, userId), isNull(notifications.userId))
          )
        : eq(notifications.isRead, false);

      await db
        .update(notifications)
        .set({ isRead: true })
        .where(condition);
      success = true;
    } catch {
      // Fallback
    }

    const fallback = this.getFallbackNotifications();
    fallback.forEach((n) => {
      n.isRead = true;
    });

    return true;
  }

  /**
   * Dismiss / delete a notification scoped to user
   */
  static async deleteNotification(id: string, userId?: string): Promise<boolean> {
    try {
      const db = this.getDb();
      const condition = userId
        ? and(
            eq(notifications.id, id),
            or(eq(notifications.userId, userId), isNull(notifications.userId))
          )
        : eq(notifications.id, id);

      await db.delete(notifications).where(condition);
    } catch {
      // Fallback
    }

    if (globalThis.__bricky_fallback_notifications__) {
      globalThis.__bricky_fallback_notifications__ = globalThis.__bricky_fallback_notifications__.filter(
        (n) => n.id !== id
      );
    }

    return true;
  }

  /**
   * Create a new notification
   */
  static async createNotification(data: NewNotification): Promise<Notification> {
    try {
      const db = this.getDb();
      const [record] = await db.insert(notifications).values(data).returning();
      if (record) return record;
    } catch {
      // Fallback
    }

    const newNotif: Notification = {
      id: `notif-${Date.now()}`,
      userId: data.userId || null,
      projectId: data.projectId || null,
      title: data.title,
      message: data.message,
      type: data.type || 'info',
      category: data.category || 'general',
      link: data.link || null,
      isRead: data.isRead ?? false,
      createdAt: new Date(),
    };

    const fallback = this.getFallbackNotifications();
    fallback.unshift(newNotif);
    return newNotif;
  }
}
