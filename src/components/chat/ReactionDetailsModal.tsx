import React, { useState } from 'react';
import { Message, User } from '../../types/index.ts';
import { Avatar } from '../common/Avatar.tsx';
import { X, Smile, Check } from 'lucide-react';

interface ReactionDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  message: Message | null;
  allUsers: User[];
  currentUserId: string;
  onToggleReaction: (messageId: string, emoji: string) => void;
}

export const ReactionDetailsModal: React.FC<ReactionDetailsModalProps> = ({
  isOpen,
  onClose,
  message,
  allUsers,
  currentUserId,
  onToggleReaction,
}) => {
  const [selectedEmoji, setSelectedEmoji] = useState<string>('all');

  if (!isOpen || !message) return null;

  const reactionEntries = Object.entries(message.reactions || {});
  const totalReactionsCount = reactionEntries.reduce(
    (acc, [_, group]) => acc + group.userIds.length,
    0
  );

  // Filter users based on selected emoji tab
  const getDisplayUsers = () => {
    if (selectedEmoji === 'all') {
      const list: { user: User; emoji: string }[] = [];
      reactionEntries.forEach(([emoji, group]) => {
        group.userIds.forEach((uid) => {
          const found: User = allUsers.find((u) => u.id === uid) || {
            id: uid,
            username: uid === currentUserId ? 'you' : `user_${uid.slice(0, 5)}`,
            displayName: uid === currentUserId ? 'You' : `User (${uid.slice(0, 5)})`,
            email: '',
            avatarColor: '#38bdf8',
            status: 'online',
            createdAt: Date.now(),
            blockedUserIds: [],
          };
          list.push({ user: found, emoji });
        });
      });
      return list;
    }

    const group = message.reactions[selectedEmoji];
    if (!group) return [];

    return group.userIds.map((uid) => {
      const found: User = allUsers.find((u) => u.id === uid) || {
        id: uid,
        username: uid === currentUserId ? 'you' : `user_${uid.slice(0, 5)}`,
        displayName: uid === currentUserId ? 'You' : `User (${uid.slice(0, 5)})`,
        email: '',
        avatarColor: '#38bdf8',
        status: 'online',
        createdAt: Date.now(),
        blockedUserIds: [],
      };
      return { user: found, emoji: selectedEmoji };
    });
  };

  const displayUsers = getDisplayUsers();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150 text-[var(--text-primary)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 water-bubble flex items-center justify-center text-white">
              <Smile className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-tight text-[var(--text-primary)]">
                Message Reactions
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                {totalReactionsCount} reaction{totalReactionsCount !== 1 ? 's' : ''} on this message
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors"
            aria-label="Close reaction details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Emoji Tabs Navigation */}
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-x-auto custom-scrollbar">
          <button
            onClick={() => setSelectedEmoji('all')}
            className={`flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              selectedEmoji === 'all'
                ? 'water-btn-primary text-white shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <span>All</span>
            <span className="text-[10px] opacity-80 font-mono">{totalReactionsCount}</span>
          </button>

          {reactionEntries.map(([emoji, group]) => {
            const isSelected = selectedEmoji === emoji;
            const hasReacted = group.userIds.includes(currentUserId);
            return (
              <button
                key={emoji}
                onClick={() => setSelectedEmoji(emoji)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'water-btn-primary text-white shadow-sm'
                    : hasReacted
                    ? 'bg-sky-500/15 border border-sky-400/40 text-sky-300'
                    : 'bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-white/5'
                }`}
              >
                <span className="text-sm">{emoji}</span>
                <span className="text-[10px] font-mono">{group.userIds.length}</span>
              </button>
            );
          })}
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {displayUsers.length === 0 ? (
            <div className="text-center py-8 text-xs text-[var(--text-muted)]">
              No reactions found for this emoji.
            </div>
          ) : (
            displayUsers.map(({ user, emoji }, idx) => {
              const isCurrentUser = user.id === currentUserId;
              return (
                <div
                  key={`${user.id}-${emoji}-${idx}`}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] hover:border-sky-400/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      name={user.displayName}
                      color={user.avatarColor}
                      avatarUrl={user.avatarUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                          {user.displayName}
                        </span>
                        {isCurrentUser && (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-400/30">
                            You
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[var(--text-muted)] font-mono">
                        {user.email || 'Member'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-lg select-none px-2 py-0.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                      {emoji}
                    </span>
                    {isCurrentUser && (
                      <button
                        onClick={() => onToggleReaction(message.id, emoji)}
                        className="text-[11px] text-rose-400 hover:text-rose-300 px-2 py-1 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Remove your reaction"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span className="text-[11px]">Click any reaction tab above to filter users</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-[var(--text-primary)] text-xs font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
