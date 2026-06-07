export interface ConversationData {
  id: string;
  productId: string | null;
  orderId: string | null;
  subject: string | null;
  isArchived: boolean;
  lastMessageAt: string | null;
  createdAt: string;
  participants: ParticipantData[];
  lastMessage: MessageData | null;
  unreadCount: number;
}

export interface ParticipantData {
  userId: string;
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
  };
  lastReadAt: string | null;
}

export interface MessageData {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  attachments: AttachmentData[] | null;
  isRead: boolean;
  createdAt: string;
  sender: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
  };
}

export interface AttachmentData {
  url: string;
  type: string;
  name: string;
}

export interface SendMessageInput {
  conversationId?: string;
  receiverId?: string;
  productId?: string;
  orderId?: string;
  subject?: string;
  content: string;
  attachments?: AttachmentData[];
}
