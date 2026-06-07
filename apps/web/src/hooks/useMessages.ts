import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ConversationData, MessageData, SendMessageInput } from '@electron-marketplace/types';

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: ConversationData[] }>('/messages/conversations');
      return data.data;
    },
    refetchInterval: 15000,
  });
}

export function useMessages(conversationId: string) {
  return useQuery({
    queryKey: ['messages', conversationId],
    queryFn: async () => {
      const { data } = await api.get<{ success: boolean; data: MessageData[] }>(
        `/messages/conversations/${conversationId}`
      );
      return data.data;
    },
    enabled: !!conversationId,
    refetchInterval: 5000,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SendMessageInput) => {
      const { data } = await api.post<{ success: boolean; data: MessageData }>('/messages/send', input);
      return data.data;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      if (result.conversationId) {
        queryClient.invalidateQueries({ queryKey: ['messages', result.conversationId] });
      }
    },
  });
}

export function useMarkAsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (conversationId: string) => {
      await api.patch(`/messages/conversations/${conversationId}/read`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['conversations'] }),
  });
}
