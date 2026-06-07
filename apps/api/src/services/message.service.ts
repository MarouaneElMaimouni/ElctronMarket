import prisma from '../config/database';
import { NotFoundError, AppError } from '../utils/errors';
import { ConversationData, MessageData } from '@electron-marketplace/types';

function toConversationData(conv: any): ConversationData {
  const unreadCount = conv.messages?.filter((m: any) => !m.isRead && m.senderId !== conv.participants?.[0]?.userId).length || 0;
  const lastMessage = conv.messages?.[conv.messages.length - 1];

  return {
    id: conv.id,
    productId: conv.productId,
    orderId: conv.orderId,
    subject: conv.subject,
    isArchived: conv.isArchived,
    lastMessageAt: conv.lastMessageAt?.toISOString() || null,
    createdAt: conv.createdAt.toISOString(),
    participants: conv.participants?.map((p: any) => ({
      userId: p.userId,
      user: {
        id: p.user.id,
        firstName: p.user.firstName,
        lastName: p.user.lastName,
        avatarUrl: p.user.avatarUrl,
      },
      lastReadAt: p.lastReadAt?.toISOString() || null,
    })) || [],
    lastMessage: lastMessage ? toMessageData(lastMessage) : null,
    unreadCount,
  };
}

function toMessageData(msg: any): MessageData {
  return {
    id: msg.id,
    conversationId: msg.conversationId,
    senderId: msg.senderId,
    content: msg.content,
    attachments: msg.attachments as any,
    isRead: msg.isRead,
    createdAt: msg.createdAt.toISOString(),
    sender: {
      id: msg.sender.id,
      firstName: msg.sender.firstName,
      lastName: msg.sender.lastName,
      avatarUrl: msg.sender.avatarUrl,
    },
  };
}

export async function getOrCreateConversation(userId: string, receiverId: string, productId?: string, orderId?: string, subject?: string): Promise<ConversationData> {
  if (productId) {
    const existing = await prisma.conversation.findFirst({
      where: {
        productId,
        participants: {
          some: { userId },
        },
      },
      include: {
        participants: { include: { user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } } },
        messages: { include: { sender: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } }, orderBy: { createdAt: 'asc' } },
      },
    });
    if (existing) return toConversationData(existing);
  }

  const conversation = await prisma.conversation.create({
    data: {
      productId,
      orderId,
      subject,
      participants: {
        createMany: {
          data: [
            { userId },
            { userId: receiverId },
          ],
        },
      },
    },
    include: {
      participants: { include: { user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } } },
      messages: { include: { sender: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } }, orderBy: { createdAt: 'asc' } },
    },
  });

  return toConversationData(conversation);
}

export async function sendMessage(senderId: string, data: any): Promise<MessageData> {
  let conversationId = data.conversationId;

  if (!conversationId && data.receiverId) {
    const conv = await getOrCreateConversation(senderId, data.receiverId, data.productId, data.orderId, data.subject);
    conversationId = conv.id;
  }

  if (!conversationId) throw new AppError(400, 'conversationId or receiverId required');

  const participant = await prisma.conversationParticipant.findFirst({
    where: { conversationId, userId: senderId },
  });
  if (!participant) throw new AppError(403, 'Not a participant of this conversation');

  const message = await prisma.message.create({
    data: {
      conversationId,
      senderId,
      content: data.content,
      attachments: data.attachments,
    },
    include: { sender: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } },
  });

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { lastMessageAt: new Date() },
  });

  const participants = await prisma.conversationParticipant.findMany({
    where: { conversationId, userId: { not: senderId } },
  });

  for (const p of participants) {
    await prisma.notification.create({
      data: {
        userId: p.userId,
        type: 'MESSAGE',
        title: 'Nouveau message',
        body: data.content.substring(0, 100),
        data: { conversationId, messageId: message.id },
        link: `/messages/${conversationId}`,
      },
    });
  }

  return toMessageData(message);
}

export async function getConversations(userId: string, pagination: any) {
  const where = {
    participants: { some: { userId, isDeleted: false } },
  };

  const [conversations, total] = await Promise.all([
    prisma.conversation.findMany({
      where,
      include: {
        participants: { include: { user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } } },
        messages: { include: { sender: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } }, orderBy: { createdAt: 'asc' } },
      },
      orderBy: { lastMessageAt: { sort: 'desc', nulls: 'last' } },
      skip: pagination.skip || 0,
      take: pagination.limit || 20,
    }),
    prisma.conversation.count({ where }),
  ]);

  return {
    data: conversations.map(toConversationData),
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

export async function getConversationMessages(conversationId: string, userId: string, pagination: any) {
  const participant = await prisma.conversationParticipant.findFirst({
    where: { conversationId, userId },
  });
  if (!participant) throw new AppError(403, 'Not a participant');

  await prisma.conversationParticipant.update({
    where: { id: participant.id },
    data: { lastReadAt: new Date() },
  });

  const where = { conversationId };
  const [messages, total] = await Promise.all([
    prisma.message.findMany({
      where,
      include: { sender: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } } },
      orderBy: { createdAt: 'asc' },
      skip: pagination.skip || 0,
      take: pagination.limit || 50,
    }),
    prisma.message.count({ where }),
  ]);

  return {
    data: messages.map(toMessageData),
    meta: {
      total,
      page: pagination.page || 1,
      limit: pagination.limit || 50,
      totalPages: Math.ceil(total / (pagination.limit || 50)),
      hasNextPage: (pagination.page || 1) * (pagination.limit || 50) < total,
      hasPrevPage: (pagination.page || 1) > 1,
    },
  };
}

export async function markAsRead(conversationId: string, userId: string): Promise<void> {
  const participant = await prisma.conversationParticipant.findFirst({
    where: { conversationId, userId },
  });
  if (!participant) throw new AppError(403, 'Not a participant');

  await prisma.conversationParticipant.update({
    where: { id: participant.id },
    data: { lastReadAt: new Date() },
  });

  await prisma.message.updateMany({
    where: { conversationId, senderId: { not: userId }, isRead: false },
    data: { isRead: true },
  });
}

export async function archiveConversation(conversationId: string, userId: string): Promise<void> {
  const participant = await prisma.conversationParticipant.findFirst({
    where: { conversationId, userId },
  });
  if (!participant) throw new AppError(403, 'Not a participant');

  await prisma.conversationParticipant.update({
    where: { id: participant.id },
    data: { isDeleted: true },
  });
}
