import { useTranslation } from 'react-i18next';
import { useConversations } from '@/hooks/useMessages';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@electron-marketplace/ui';
import { Skeleton } from '@electron-marketplace/ui';
import { MessageSquare } from 'lucide-react';
import { timeAgo } from '@electron-marketplace/utils';
import type { ConversationData } from '@electron-marketplace/types';

interface ChatListProps {
  selectedId: string | null;
  onSelect: (conversation: ConversationData) => void;
}

export function ChatList({ selectedId, onSelect }: ChatListProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { data: conversations, isLoading } = useConversations();

  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
      </div>
    );
  }

  if (!conversations?.length) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-muted-foreground">
        <MessageSquare className="mb-2 h-8 w-8" />
        <p className="text-sm">Aucune conversation</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-0.5 p-2">
        {conversations.map((conv) => {
          const other = conv.participants.find((p) => p.userId !== user?.id);
          const isSelected = conv.id === selectedId;
          return (
            <button
              key={conv.id}
              onClick={() => onSelect(conv)}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors',
                isSelected ? 'bg-primary/10' : 'hover:bg-accent'
              )}
            >
              <div className="relative shrink-0">
                <div className="h-10 w-10 rounded-full bg-muted" />
                {conv.unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                    {conv.unreadCount}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {other?.user.firstName} {other?.user.lastName}
                </p>
                {conv.lastMessage && (
                  <p className="truncate text-xs text-muted-foreground">{conv.lastMessage.content}</p>
                )}
              </div>
              {conv.lastMessageAt && (
                <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(conv.lastMessageAt)}</span>
              )}
            </button>
          );
        })}
      </div>
    </ScrollArea>
  );
}
