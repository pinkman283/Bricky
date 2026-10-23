'use server';

import { NotificationRepository } from '@/lib/db/repositories/notification-repository';
import { revalidatePath } from 'next/cache';
import type { Notification } from '@/lib/db/schema/notifications';

export async function getNotificationsAction(): Promise<{
  notifications: Notification[];
  unreadCount: number;
}> {
  try {
    const [notifications, unreadCount] = await Promise.all([
      NotificationRepository.getNotifications(20),
      NotificationRepository.getUnreadCount(),
    ]);
    return { notifications, unreadCount };
  } catch (error) {
    console.error('Failed to fetch notifications:', error);
    return { notifications: [], unreadCount: 0 };
  }
}

export async function markNotificationAsReadAction(id: string): Promise<boolean> {
  try {
    const result = await NotificationRepository.markAsRead(id);
    revalidatePath('/', 'layout');
    return result;
  } catch (error) {
    console.error('Failed to mark notification as read:', error);
    return false;
  }
}

export async function markAllNotificationsAsReadAction(): Promise<boolean> {
  try {
    const result = await NotificationRepository.markAllAsRead();
    revalidatePath('/', 'layout');
    return result;
  } catch (error) {
    console.error('Failed to mark all notifications as read:', error);
    return false;
  }
}

export async function deleteNotificationAction(id: string): Promise<boolean> {
  try {
    const result = await NotificationRepository.deleteNotification(id);
    revalidatePath('/', 'layout');
    return result;
  } catch (error) {
    console.error('Failed to delete notification:', error);
    return false;
  }
}
