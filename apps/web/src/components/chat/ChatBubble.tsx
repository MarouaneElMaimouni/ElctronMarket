import { cn } from '@/lib/utils';
import { timeAgo } from '@electron-marketplace/utils';
import type { MessageData } from '@electron-marketplace/types';

interface ChatBubbleProps {
  message: MessageData;
  isMine: boolean;
}

export function ChatBubble({ message, isMine }: ChatBubbleProps) {
  return (
    <div className={cn('flex', isMine ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[80%] space-y-1 rounded-lg px-4 py-2',
          isMine ? 'bg-primary text-primary-foreground' : 'bg-muted'
        )}
      >
        {!isMine && (
          <p className="text-xs font-medium opacity-70">
            {message.sender.firstName} {message.sender.lastName}
          </p>
        )}
        <p className="text-sm">{message.content}</p>
        {message.attachments && message.attachments.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {message.attachments.map((att, i) => (
              <a
                key={i}
                href={att.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs underline"
              >
                {att.name}
              </a>
            ))}
          </div>
        )}
        <p className={cn('text-[10px]', isMine ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
          {timeAgo(message.createdAt)}
        </p>
      </div>
    </div>
  );
}
