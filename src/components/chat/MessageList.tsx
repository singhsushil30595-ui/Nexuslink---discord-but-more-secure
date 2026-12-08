import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { MessageItem } from './MessageItem.tsx';
import { ReactionDetailsModal } from './ReactionDetailsModal.tsx';
import { Message, MessageReply } from '../../types/index.ts';
import { Hash, Search } from 'lucide-react';
import { filterMessages } from '../../utils/pureLogic.ts';

interface MessageListProps {
  onReply: (reply: MessageReply) => void;
}

export const MessageList: React.FC<MessageListProps> = ({ onReply }) => {
  const {
    activeMessages,
    currentChannel,
    currentConversation,
    allUsers,
    currentUser,
    searchQuery,
    addReaction,
    settings,
  } = useApp();
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [selectedMessageForReactions, setSelectedMessageForReactions] = useState<Message | null>(null);
  const [isReactionsModalOpen, setIsReactionsModalOpen] = useState(false);

  const filtered = filterMessages(activeMessages, searchQuery);

  const otherParticipantId = currentConversation?.participantIds.find((id) => id !== currentUser.id);
  const otherUser = allUsers.find((u) => u.id === otherParticipantId);

  const chatVideoUrl = settings.chatBackgroundVideo || 'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1610-large.mp4';

  // Keep selected message in sync if reactions change while modal is open
  useEffect(() => {
    if (selectedMessageForReactions) {
      const updated = activeMessages.find((m) => m.id === selectedMessageForReactions.id);
      if (updated) {
        setSelectedMessageForReactions(updated);
      }
    }
  }, [activeMessages, selectedMessageForReactions]);

  // Auto-scroll on initial load and new messages unless user scrolled up
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length]);

  const handleOpenReactionsModal = (message: Message) => {
    setSelectedMessageForReactions(message);
    setIsReactionsModalOpen(true);
  };

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-1 py-4 flex flex-col gap-1 custom-scrollbar relative"
      role="log"
      aria-label="Message stream"
    >
      {/* Real Chat Background Video (Shooting Stars / Starry Sky / User Theme) */}
      <video
        key={chatVideoUrl}
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0 opacity-35"
      >
        <source src={chatVideoUrl} type="video/mp4" />
      </video>

      {/* Foreground Content Container (relative z-10) */}
      <div className="relative z-10 flex flex-col flex-1 gap-1">
        {/* Channel / Conversation Welcome Header */}
        {!searchQuery && (
          <div className="px-4 py-8 mb-4 border-b border-white/10 flex flex-col gap-2 bg-black/30 backdrop-blur-md rounded-2xl mx-2 shadow-lg">
            <div className="w-16 h-16 water-bubble flex items-center justify-center text-white shadow-lg">
              <Hash className="w-8 h-8 drop-shadow-sm" />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {currentChannel ? `Welcome to #${currentChannel.name}!` : `Conversation with ${otherUser?.displayName || 'Friends'}`}
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed max-w-md">
              {currentChannel?.topic || 'This is the start of this channel message history. Send a message or share files to begin the conversation!'}
            </p>
          </div>
        )}

        {/* Search results banner */}
        {searchQuery && (
          <div className="px-4 py-2 mx-2 bg-sky-950/40 border border-sky-500/40 rounded-xl mb-3 flex items-center justify-between text-xs text-sky-300 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-sky-400" />
              <span>Found <strong>{filtered.length}</strong> message(s) matching "{searchQuery}"</span>
            </div>
          </div>
        )}

        {/* Messages */}
        {filtered.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400 text-xs">
            {searchQuery ? 'No messages matched your search query.' : 'No messages in this channel yet.'}
          </div>
        ) : (
          filtered.map((msg) => (
            <MessageItem
              key={msg.id}
              message={msg}
              onReply={onReply}
              onOpenReactionsModal={handleOpenReactionsModal}
            />
          ))
        )}

        <div ref={bottomRef} />
      </div>

      {/* Message Reaction Inspection Modal */}
      <ReactionDetailsModal
        isOpen={isReactionsModalOpen}
        onClose={() => setIsReactionsModalOpen(false)}
        message={selectedMessageForReactions}
        allUsers={allUsers}
        currentUserId={currentUser.id}
        onToggleReaction={addReaction}
      />
    </div>
  );
};
