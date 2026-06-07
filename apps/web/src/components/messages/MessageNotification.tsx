import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';
import { useNotifications } from '@/hooks/useNotifications';

export function MessageNotification() {
  const { data: notifications } = useNotifications();

  const unreadMessages = notifications?.filter(
    (n) => !n.isRead && (n.type === 'MESSAGE' as unknown as string)
  ).length ?? 0;

  if (unreadMessages === 0) return null;

  return (
    <Link to="/messages">
      <Button variant="ghost" size="icon" className="relative">
        <MessageSquare className="h-5 w-5" />
        {unreadMessages > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] text-destructive-foreground">
            {unreadMessages > 9 ? '9+' : unreadMessages}
          </span>
        )}
      </Button>
    </Link>
  );
}
