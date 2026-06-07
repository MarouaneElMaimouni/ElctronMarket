import { NotificationType } from './common';

export interface NotificationData {
  id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  data: Record<string, unknown> | null;
  link: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}
