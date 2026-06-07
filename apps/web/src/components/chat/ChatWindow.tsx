import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, Paperclip } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { Input } from '@electron-marketplace/ui';
import { ScrollArea } from '@electron-marketplace/ui';
import { ChatBubble } from './ChatBubble';
import { useMessages, useSendMessage, useMarkAsRead } from '@/hooks/useMessages';
import { useAuth } from '@/hooks/useAuth';
import type { ConversationData } from '@electron-marketplace/types';

interface ChatWindowProps {
  conversation: ConversationData;
}

export function ChatWindow({ conversation }: ChatWindowProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: messages } = useMessages(conversation.id);
  const sendMessage = useSendMessage();
  const markAsRead = useMarkAsRead();

  useEffect(() => {
    if (conversation.id) {
      markAsRead.mutate(conversation.id);
    }
  }, [conversation.id, markAsRead]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !user) return;
    sendMessage.mutate(
      { conversationId: conversation.id, content: content.trim() },
      { onSuccess: () => setContent('') }
    );
  };

  const otherParticipant = conversation.participants.find((p) => p.userId !== user?.id);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b p-4">
        <div className="h-8 w-8 rounded-full bg-muted" />
        <div>
          <p className="font-medium">
            {otherParticipant?.user.firstName} {otherParticipant?.user.lastName}
          </p>
          {conversation.subject && (
            <p className="text-xs text-muted-foreground">{conversation.subject}</p>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-3">
          {messages?.map((msg) => (
            <ChatBubble key={msg.id} message={msg} isMine={msg.senderId === user?.id} />
          ))}
        </div>
      </ScrollArea>

      <form onSubmit={handleSend} className="flex items-center gap-2 border-t p-4">
        <Button type="button" variant="ghost" size="icon">
          <Paperclip className="h-5 w-5" />
        </Button>
        <Input
          placeholder="Votre message..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" size="icon" disabled={!content.trim()}>
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
