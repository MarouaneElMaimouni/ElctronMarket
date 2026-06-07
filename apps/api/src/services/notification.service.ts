import prisma from '../config/database';
import { NotificationData, NotificationType } from '@electron-marketplace/types';

function toNotificationData(notification: any): NotificationData {
  return {
    id: notification.id,
    type: notification.type,
    title: notification.title,
    body: notification.body,
    data: notification.data as Record<string, unknown> | null,
    link: notification.link,
    isRead: notification.isRead,
    readAt: notification.readAt?.toISOString() || null,
    createdAt: notification.createdAt.toISOString(),
  };
}

export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  body?: string,
  data?: Record<string, unknown>,
  link?: string,
): Promise<NotificationData> {
  const notification = await prisma.notification.create({
    data: { userId, type, title, body, data, link },
  });
  return toNotificationData(notification);
}

export async function listNotifications(userId: string, pagination: any) {
  const where = { userId };
  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: pagination.skip || 0,
      take: pagination.limit || 20,
    }),
    prisma.notification.count({ where }),
  ]);

  return {
    data: notifications.map(toNotificationData),
    meta: {
      total,
      page: pagination.page || 1,
      limit: pagination.limit || 20,
      totalPages: Math.ceil(total / (pagination.limit || 20)),
      hasNextPage: (pagination.page || 1) * (pagination.limit || 20) < total,
      hasPrevPage: (pagination.page || 1) > 1,
    },
  };
}

export async function markAsRead(notificationId: string, userId: string): Promise<NotificationData> {
  const notification = await prisma.notification.update({
    where: { id: notificationId, userId },
    data: { isRead: true, readAt: new Date() },
  });
  return toNotificationData(notification);
}

export async function markAllAsRead(userId: string): Promise<void> {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true, readAt: new Date() },
  });
}

export async function getUnreadCount(userId: string): Promise<number> {
  return prisma.notification.count({
    where: { userId, isRead: false },
  });
}

export async function deleteNotification(notificationId: string, userId: string): Promise<void> {
  await prisma.notification.deleteMany({
    where: { id: notificationId, userId },
  });
}
