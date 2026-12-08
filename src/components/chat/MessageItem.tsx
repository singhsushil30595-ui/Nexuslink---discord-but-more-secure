import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { Message, MessageReply } from '../../types/index.ts';
import { Avatar } from '../common/Avatar.tsx';
import { EmojiPicker } from '../common/EmojiPicker.tsx';
import { formatTimeAgo, formatMessageTime, sanitizeAndParseMarkdown } from '../../utils/pureLogic.ts';
import {
  Smile,
  Reply,
  Pin,
  Pencil,
  Trash2,
  FileText,
  Download,
  CornerDownRight,
  Check,
  CheckCheck,
  X,
  Plus,
  Users,
} from 'lucide-react';

interface MessageItemProps {
  message: Message;
  onReply: (reply: MessageReply) => void;
  onOpenReactionsModal?: (message: Message) => void;
}

const QUICK_REACTION_EMOJIS = ['👍', '❤️', '🔥', '😂', '🎉', '🚀'];

export const MessageItem: React.FC<MessageItemProps> = ({ message, onReply, onOpenReactionsModal }) => {
  const {
    currentUser,
    allUsers,
    deleteMessage,
    editMessage,
    addReaction,
    togglePinMessage,
    userHasPermission,
    setProfileModalUserId,
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const isAuthor = message.authorId === currentUser.id;
  const canManageMessages = userHasPermission('manageMessages');
  const canDelete = isAuthor || canManageMessages;
  const canEdit = isAuthor;

  const handleSaveEdit = () => {
    if (editContent.trim() && editContent.trim() !== message.content) {
      editMessage(message.id, editContent.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditContent(message.content);
    }
  };

  const reactionEntries = Object.entries(message.reactions || {});

  const [showInlinePicker, setShowInlinePicker] = useState(false);

  const getReactionTooltip = (group: { emoji: string; userIds: string[] }) => {
    const names = group.userIds.map((uid) => {
      if (uid === currentUser.id) return 'You';
      const u = allUsers.find((user) => user.id === uid);
      return u?.displayName || 'User';
    });
    if (names.length <= 3) {
      return names.join(', ');
    }
    return `${names.slice(0, 3).join(', ')} and ${names.length - 3} more`;
  };

  return (
    <div
      id={`message-${message.id}`}
      className={`group relative flex gap-3 px-4 py-2 hover:bg-white/[0.03] transition-colors rounded-xl ${
        message.isPinned ? 'bg-amber-500/5 border-l-2 border-amber-500/40' : ''
      }`}
    >
      {/* Sender Avatar */}
      <button
        onClick={() => setProfileModalUserId(message.authorId)}
        className="self-start pt-0.5 focus:outline-none"
        title={`View profile of ${message.authorName}`}
      >
        <Avatar
          name={message.authorName}
          color={message.authorColor}
          avatarUrl={message.authorAvatar}
          size="md"
        />
      </button>

      {/* Main Message Content */}
      <div className="flex-1 min-w-0">
        {/* Reply Preview Bar */}
        {message.replyTo && (
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-1.5 opacity-80 hover:opacity-100 transition-opacity">
            <CornerDownRight className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="font-semibold text-[var(--text-primary)]">@{message.replyTo.authorName}</span>
            <span className="truncate italic max-w-sm">"{message.replyTo.contentSnippet}"</span>
          </div>
        )}

        {/* Sender Name, Time & Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setProfileModalUserId(message.authorId)}
            style={{ color: message.authorColor || 'var(--text-primary)' }}
            className="text-xs font-bold hover:underline tracking-tight"
          >
            {message.authorName}
          </button>

          <span className="text-[11px] text-[var(--text-muted)] font-mono" title={formatTimeAgo(message.createdAt, Date.now())}>
            {formatMessageTime(message.createdAt)}
          </span>

          {isAuthor && (
            <span
              className="text-sky-400 inline-flex items-center"
              title={message.readBy && message.readBy.length > 0 ? 'Read by others' : 'Sent'}
            >
              <CheckCheck className="w-3.5 h-3.5 opacity-80" />
            </span>
          )}

          {message.isEdited && (
            <span className="text-[10px] text-[var(--text-muted)] italic">(edited)</span>
          )}

          {message.isPinned && (
            <span className="text-[10px] text-amber-400 font-medium flex items-center gap-1 bg-amber-400/10 px-1.5 py-0.5 rounded">
              <Pin className="w-2.5 h-2.5" /> Pinned
            </span>
          )}
        </div>

        {/* Message Body or Edit Field */}
        {isEditing ? (
          <div className="mt-2 flex flex-col gap-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full bg-[var(--bg-canvas)] border border-sky-500/40 rounded-xl p-2.5 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
              rows={2}
              autoFocus
            />
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[var(--text-muted)] text-[11px]">
                escape to <button onClick={() => setIsEditing(false)} className="text-sky-400 hover:underline">cancel</button> · enter to <button onClick={handleSaveEdit} className="text-sky-400 hover:underline">save</button>
              </span>
              <div className="ml-auto flex items-center gap-1.5">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-2 py-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-3 py-1 rounded-lg water-btn-primary text-white font-medium flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" /> Save
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div
            className="text-xs text-[var(--text-primary)] mt-1 leading-relaxed break-words font-sans space-y-1"
            dangerouslySetInnerHTML={{
              __html: sanitizeAndParseMarkdown(message.content),
            }}
          />
        )}

        {/* Attachments Section */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {message.attachments.map((att) => {
              if (att.type === 'image') {
                return (
                  <div
                    key={att.id}
                    className="relative max-w-sm rounded-xl overflow-hidden border border-white/10 group/img shadow-md"
                  >
                    <img
                      src={att.url}
                      alt={att.name}
                      referrerPolicy="no-referrer"
                      className="max-h-60 w-auto object-cover rounded-xl"
                    />
                    <a
                      href={att.url}
                      download={att.name}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white opacity-0 group-hover/img:opacity-100 transition-opacity hover:bg-black/90"
                      title="Download image"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </div>
                );
              }

              if (att.type === 'audio') {
                return (
                  <div
                    key={att.id}
                    className="w-full max-w-md p-3 rounded-xl bg-slate-900 border border-white/10 flex flex-col gap-2 shadow-md"
                  >
                    <div className="flex items-center justify-between text-xs font-medium text-slate-300">
                      <span className="truncate">{att.name}</span>
                      <span className="text-[10px] text-slate-400">Audio Clip</span>
                    </div>
                    <audio controls src={att.url} className="w-full h-8" />
                  </div>
                );
              }

              if (att.type === 'video') {
                return (
                  <div
                    key={att.id}
                    className="max-w-md rounded-xl overflow-hidden border border-white/10 shadow-md bg-black"
                  >
                    <video controls src={att.url} className="max-h-64 w-full" />
                  </div>
                );
              }

              // Document fallback
              return (
                <div
                  key={att.id}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-sky-500/40 transition-colors max-w-xs shadow-md"
                >
                  <FileText className="w-7 h-7 text-sky-400 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[var(--text-primary)] truncate">{att.name}</div>
                    <div className="text-[10px] text-[var(--text-muted)] font-mono">
                      {(att.size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                  <a
                    href={att.url}
                    download={att.name}
                    className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors shrink-0"
                    title="Download file"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              );
            })}
          </div>
        )}

        {/* Reaction Counters & Inline Reaction Controls */}
        <div className="flex flex-wrap items-center gap-1.5 mt-2 relative">
          {reactionEntries.map(([emoji, group]) => {
            const hasReacted = group.userIds.includes(currentUser.id);
            const tooltip = getReactionTooltip(group);
            return (
              <button
                key={emoji}
                onClick={() => addReaction(message.id, emoji)}
                className={`group/react relative flex items-center gap-1 px-2.5 py-1 rounded-xl border text-xs transition-all cursor-pointer ${
                  hasReacted
                    ? 'bg-sky-500/20 border-sky-400/60 text-sky-300 shadow-sm shadow-sky-500/20 ring-1 ring-sky-400/40'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-white/5 hover:border-sky-400/40'
                }`}
                title={`${tooltip} (${group.userIds.length})`}
                aria-label={`Reaction ${emoji} by ${tooltip}`}
              >
                <span className="text-sm select-none leading-none">{emoji}</span>
                <span className="text-[11px] font-semibold font-mono">{group.userIds.length}</span>
              </button>
            );
          })}

          {/* Inline Add Reaction Button */}
          <div className="relative">
            <button
              onClick={() => setShowInlinePicker(!showInlinePicker)}
              className="flex items-center gap-1 px-2 py-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-sky-400/50 hover:bg-white/5 transition-all text-xs cursor-pointer"
              title="Add a reaction"
              aria-label="Add reaction"
            >
              <Smile className="w-3.5 h-3.5 text-sky-400" />
              <Plus className="w-2.5 h-2.5 -ml-0.5" />
            </button>

            {showInlinePicker && (
              <div className="absolute left-0 top-8 z-50 animate-in fade-in zoom-in-95">
                <EmojiPicker
                  onSelect={(emoji) => {
                    addReaction(message.id, emoji);
                    setShowInlinePicker(false);
                  }}
                  onClose={() => setShowInlinePicker(false)}
                />
              </div>
            )}
          </div>

          {/* View Detailed Reactions Button */}
          {reactionEntries.length > 0 && onOpenReactionsModal && (
            <button
              onClick={() => onOpenReactionsModal(message)}
              className="flex items-center gap-1 px-2 py-1 rounded-xl text-[10px] text-[var(--text-muted)] hover:text-sky-400 hover:bg-sky-500/10 transition-colors cursor-pointer"
              title="View all reactions and who reacted"
              aria-label="View reactions"
            >
              <Users className="w-3 h-3" />
              <span className="font-semibold">View</span>
            </button>
          )}
        </div>
      </div>

      {/* Floating Action Bar on Hover */}
      <div className="absolute right-4 -top-3.5 hidden group-hover:flex items-center bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-xl px-1.5 py-0.5 gap-1 z-10 backdrop-blur-md animate-in fade-in zoom-in-95">
        {/* Quick Emojis Dock */}
        <div className="flex items-center gap-0.5 pr-1 border-r border-[var(--border-subtle)]">
          {QUICK_REACTION_EMOJIS.slice(0, 4).map((emoji) => {
            const hasReacted = message.reactions[emoji]?.userIds.includes(currentUser.id);
            return (
              <button
                key={emoji}
                onClick={() => addReaction(message.id, emoji)}
                className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs hover:scale-125 transition-transform cursor-pointer ${
                  hasReacted ? 'bg-sky-500/20 ring-1 ring-sky-400/40' : 'hover:bg-white/10'
                }`}
                title={`React with ${emoji}`}
                aria-label={`React ${emoji}`}
              >
                <span className="select-none leading-none">{emoji}</span>
              </button>
            );
          })}
        </div>

        {/* Full Emoji Picker Trigger */}
        <div className="relative">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-white/10 transition-colors cursor-pointer"
            title="Add Reaction (All Emojis)"
            aria-label="Add Reaction"
          >
            <Smile className="w-3.5 h-3.5" />
          </button>
          {showEmojiPicker && (
            <div className="absolute right-0 top-8 z-50 animate-in fade-in zoom-in-95">
              <EmojiPicker
                onSelect={(emoji) => {
                  addReaction(message.id, emoji);
                  setShowEmojiPicker(false);
                }}
                onClose={() => setShowEmojiPicker(false)}
              />
            </div>
          )}
        </div>

        {/* View Reactions Trigger */}
        {reactionEntries.length > 0 && onOpenReactionsModal && (
          <button
            onClick={() => onOpenReactionsModal(message)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-white/10 transition-colors cursor-pointer"
            title="View reaction details"
            aria-label="View reaction details"
          >
            <Users className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          onClick={() =>
            onReply({
              messageId: message.id,
              authorId: message.authorId,
              authorName: message.authorName,
              contentSnippet: message.content.slice(0, 60),
            })
          }
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Reply to message"
          aria-label="Reply"
        >
          <Reply className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => togglePinMessage(message.id)}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
            message.isPinned ? 'text-amber-400 hover:bg-amber-400/10' : 'text-slate-400 hover:text-white hover:bg-white/10'
          }`}
          title={message.isPinned ? 'Unpin message' : 'Pin message'}
          aria-label={message.isPinned ? 'Unpin' : 'Pin'}
        >
          <Pin className="w-3.5 h-3.5" />
        </button>

        {canEdit && (
          <button
            onClick={() => setIsEditing(true)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Edit message"
            aria-label="Edit"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}

        {canDelete && (
          <button
            onClick={() => deleteMessage(message.id)}
            className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
            title="Delete message"
            aria-label="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
