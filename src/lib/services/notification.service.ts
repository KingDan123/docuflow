import { db } from '@/db';
import { notifications, type NewNotification } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

interface CreateNotificationParams {
  userId: string;
  documentId?: string;
  type: string;
  title: string;
  message: string;
}

export async function createNotification(params: CreateNotificationParams) {
  const newNotification: NewNotification = {
    userId: params.userId,
    documentId: params.documentId,
    type: params.type as any,
    title: params.title,
    message: params.message,
  };

  const [notification] = await db.insert(notifications).values(newNotification).returning();
  return notification;
}

export async function getUserNotifications(userId: string, unreadOnly = false) {
  const conditions = unreadOnly
    ? and(eq(notifications.userId, userId), eq(notifications.isRead, false))
    : eq(notifications.userId, userId);

  return db.query.notifications.findMany({
    where: conditions,
    orderBy: desc(notifications.createdAt),
    limit: 50,
    with: {
      document: {
        columns: {
          id: true,
          title: true,
          status: true,
        },
      },
    },
  });
}

export async function markNotificationAsRead(notificationId: string, userId: string) {
  const [updated] = await db
    .update(notifications)
    .set({ isRead: true })
    .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)))
    .returning();

  return updated;
}

export async function markAllNotificationsAsRead(userId: string) {
  await db
    .update(notifications)
    .set({ isRead: true })
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
}

export async function getUnreadCount(userId: string): Promise<number> {
  const result = await db.query.notifications.findMany({
    where: and(eq(notifications.userId, userId), eq(notifications.isRead, false)),
  });

  return result.length;
}

// Notification templates
export function getNotificationContent(type: string, context: any) {
  const templates: Record<string, { title: string; message: string }> = {
    DOCUMENT_SUBMITTED: {
      title: 'New Document for Review',
      message: `A new document "${context.title}" has been submitted and requires your authentication.`,
    },
    DOCUMENT_APPROVED: {
      title: 'Document Authenticated',
      message: `Your document "${context.title}" has been successfully authenticated.`,
    },
    DOCUMENT_REJECTED: {
      title: 'Document Returned',
      message: `Your document "${context.title}" has been returned with remarks: ${context.remarks}`,
    },
    DEADLINE_APPROACHING: {
      title: 'Deadline Reminder',
      message: `Document "${context.title}" deadline is approaching in 24 hours.`,
    },
    ROLE_CHANGED: {
      title: 'Role Updated',
      message: `Your account role has been updated to ${context.newRole}.`,
    },
    COPY_SHARED: {
      title: 'Document Shared',
      message: `A certified copy of "${context.title}" has been shared with you.`,
    },
  };

  return templates[type] || { title: 'Notification', message: 'You have a new notification' };
}
