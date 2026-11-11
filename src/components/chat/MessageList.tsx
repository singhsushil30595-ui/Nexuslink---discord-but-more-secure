import React, { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { MessageItem } from './MessageItem.tsx';
import { MessageReply } from '../../types/index.ts';
import { Hash, Search } from 'lucide-react';
import { filterMessages } from '../../utils/pureLogic.ts';

interface MessageListProps {
  onReply: (reply: MessageReply) => void;
}

export const MessageList: React.FC<MessageListProps> = ({ onReply }) => {
  const { activeMessages, currentChannel, currentConversation, allUsers, currentUser, searchQuery } = useApp();
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = filterMessages(activeMessages, searchQuery);

  const otherParticipantId = currentConversation?.participantIds.find((id) => id !== currentUser.id);
  const otherUser = allUsers.find((u) => u.id === otherParticipantId);

  // Auto-scroll on initial load and new messages unless user scrolled up
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length]);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-1 py-4 flex flex-col gap-1 custom-scrollbar"
      role="log"
      aria-label="Message stream"
    >
      {/* Channel / Conversation Welcome Header */}
      {!searchQuery && (
        <div className="px-4 py-8 mb-4 border-b border-white/5 flex flex-col gap-2">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Hash className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            {currentChannel ? `Welcome to #${currentChannel.name}!` : `Conversation with ${otherUser?.displayName || 'Friends'}`}
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed max-w-md">
            {currentChannel?.topic || 'This is the start of this channel message history. Send a message or share files to begin the conversation!'}
          </p>
        </div>
      )}

      {/* Search results banner */}
      {searchQuery && (
        <div className="px-4 py-2 bg-indigo-950/30 border border-indigo-500/20 rounded-xl mb-3 flex items-center justify-between text-xs text-indigo-300">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-indigo-400" />
            <span>Found <strong>{filtered.length}</strong> message(s) matching "{searchQuery}"</span>
          </div>
        </div>
      )}

      {/* Messages */}
      {filtered.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-500 text-xs">
          {searchQuery ? 'No messages matched your search query.' : 'No messages in this channel yet.'}
        </div>
      ) : (
        filtered.map((msg) => (
          <MessageItem key={msg.id} message={msg} onReply={onReply} />
        ))
      )}

      <div ref={bottomRef} />
    </div>
  );
};
