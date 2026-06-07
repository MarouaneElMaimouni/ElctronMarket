import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ChatList } from '@/components/chat/ChatList';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { useIsMobile } from '@/hooks/useMediaQuery';
import type { ConversationData } from '@electron-marketplace/types';

export default function MessagesPage() {
  const [selected, setSelected] = useState<ConversationData | null>(null);
  const isMobile = useIsMobile();

  return (
    <>
      <Helmet>
        <title>Messages - ElectronMarket</title>
      </Helmet>
      <div className="flex h-[calc(100vh-8rem)] gap-0 rounded-lg border overflow-hidden lg:gap-4">
        {(!isMobile || !selected) && (
          <div className="w-full border-r lg:w-80">
            <ChatList selectedId={selected?.id ?? null} onSelect={setSelected} />
          </div>
        )}
        {selected && (
          <div className="flex-1">
            <ChatWindow conversation={selected} />
          </div>
        )}
      </div>
    </>
  );
}
