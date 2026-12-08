import React, { useRef, useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { MessageReply, Attachment } from '../../types/index.ts';
import { EmojiPicker } from '../common/EmojiPicker.tsx';
import {
  PlusCircle,
  Smile,
  Send,
  X,
  FileText,
  CornerDownRight,
  Code,
  Bold,
  Italic,
} from 'lucide-react';

interface MessageInputProps {
  replyingTo: MessageReply | null;
  onCancelReply: () => void;
  channelName: string;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  replyingTo,
  onCancelReply,
  channelName,
}) => {
  const { sendMessage, sendTypingIndicator, typingUsers, currentChannelId, currentConversationId, addToast } = useApp();
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTyping = typingUsers.filter(
    (t) => t.channelId === (currentChannelId || currentConversationId)
  );

  const handleSend = () => {
    if (!content.trim() && attachments.length === 0) return;

    sendMessage(content, attachments, replyingTo || undefined);
    setContent('');
    setAttachments([]);
    if (replyingTo) onCancelReply();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    } else {
      sendTypingIndicator();
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach((file) => {
      // 15MB file size limit
      if (file.size > 15 * 1024 * 1024) {
        addToast(`File ${file.name} exceeds 15MB limit.`, 'error');
        return;
      }

      let type: Attachment['type'] = 'document';
      if (file.type.startsWith('image/')) type = 'image';
      else if (file.type.startsWith('video/')) type = 'video';
      else if (file.type.startsWith('audio/')) type = 'audio';

      const reader = new FileReader();
      reader.onload = () => {
        const url = reader.result as string;
        const newAtt: Attachment = {
          id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          name: file.name,
          url,
          type,
          size: file.size,
          mimeType: file.type || 'application/octet-stream',
        };
        setAttachments((prev) => [...prev, newAtt]);
        addToast(`Attached ${file.name}`, 'info');
      };
      reader.readAsDataURL(file);
    });
  };

  const insertMarkdown = (syntax: string) => {
    setContent((prev) => `${prev}${syntax}`);
  };

  return (
    <div
      className={`px-4 pb-4 pt-1 bg-[var(--bg-canvas)] shrink-0 transition-colors ${
        isDragging ? 'bg-sky-500/10 ring-2 ring-sky-400/50' : ''
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => handleFiles(e.target.files)}
        multiple
        className="hidden"
      />

      {/* Replying-To Banner */}
      {replyingTo && (
        <div className="flex items-center justify-between px-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-t-xl text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-2 truncate">
            <CornerDownRight className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>Replying to <strong className="text-[var(--text-primary)]">@{replyingTo.authorName}</strong></span>
            <span className="italic truncate text-[var(--text-muted)]">"{replyingTo.contentSnippet}"</span>
          </div>
          <button
            onClick={onCancelReply}
            className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            title="Cancel reply"
            aria-label="Cancel reply"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Pending Attachments Strip */}
      {attachments.length > 0 && (
        <div className="flex items-center gap-2 p-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-t-xl overflow-x-auto custom-scrollbar">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="relative group/att flex items-center gap-2 p-2 bg-[var(--bg-sidebar)] rounded-lg border border-[var(--border-subtle)] shrink-0"
            >
              {att.type === 'image' ? (
                <img src={att.url} alt={att.name} className="w-10 h-10 object-cover rounded" />
              ) : (
                <FileText className="w-6 h-6 text-sky-400" />
              )}
              <div className="min-w-0 max-w-[120px]">
                <div className="text-[11px] font-medium text-[var(--text-primary)] truncate">{att.name}</div>
                <div className="text-[9px] text-[var(--text-muted)]">{(att.size / 1024).toFixed(1)} KB</div>
              </div>
              <button
                onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                className="p-1 rounded-full bg-rose-600 text-white hover:bg-rose-500 transition-colors"
                title="Remove attachment"
                aria-label="Remove attachment"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main Composition Box */}
      <div
        className={`bg-[var(--bg-input)] border border-[var(--border-subtle)] ${
          replyingTo || attachments.length > 0 ? 'rounded-b-xl border-t-0' : 'rounded-xl'
        } focus-within:border-sky-400/50 focus-within:ring-1 focus-within:ring-sky-400/30 transition-all shadow-inner`}
      >
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Message ${channelName ? `#${channelName}` : 'conversation'}... (Enter to send, Shift+Enter for newline)`}
          rows={Math.min(5, Math.max(1, content.split('\n').length))}
          className="w-full bg-transparent px-3 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-subtle)] focus:outline-none resize-none font-sans"
        />

        {/* Bottom Toolbar: Attach, Markdown helpers, Emoji, Send */}
        <div className="px-3 pb-2 flex items-center justify-between text-[var(--text-muted)]">
          <div className="flex items-center gap-1">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded-lg hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors cursor-pointer"
              title="Attach File or Media"
              aria-label="Attach File"
            >
              <PlusCircle className="w-4 h-4" />
            </button>

            <button
              onClick={() => insertMarkdown('****')}
              className="p-1.5 rounded-lg hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors hidden sm:block cursor-pointer"
              title="Bold (**text**)"
              aria-label="Insert Bold"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => insertMarkdown('**')}
              className="p-1.5 rounded-lg hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors hidden sm:block cursor-pointer"
              title="Italic (*text*)"
              aria-label="Insert Italic"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => insertMarkdown('``')}
              className="p-1.5 rounded-lg hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors hidden sm:block cursor-pointer"
              title="Code block (`code`)"
              aria-label="Insert Code"
            >
              <Code className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 relative">
            <button
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-1.5 rounded-lg hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors cursor-pointer"
              title="Emoji Picker"
              aria-label="Emoji Picker"
            >
              <Smile className="w-4 h-4" />
            </button>

            {showEmojiPicker && (
              <div className="absolute right-0 bottom-10 z-50">
                <EmojiPicker
                  onSelect={(emoji) => {
                    setContent((prev) => `${prev} ${emoji} `);
                    setShowEmojiPicker(false);
                  }}
                  onClose={() => setShowEmojiPicker(false)}
                />
              </div>
            )}

            <button
              disabled={!content.trim() && attachments.length === 0}
              onClick={handleSend}
              className="w-8 h-8 water-bubble flex items-center justify-center text-white disabled:opacity-30 disabled:scale-100 transition-all cursor-pointer shadow-sm"
              title="Send Message"
              aria-label="Send Message"
            >
              <Send className="w-3.5 h-3.5 drop-shadow-sm" />
            </button>
          </div>
        </div>
      </div>

      {/* Typing Indicator Label */}
      <div className="h-4 px-1 mt-0.5">
        {activeTyping.length > 0 && (
          <span className="text-[11px] text-sky-400 font-medium animate-pulse flex items-center gap-1.5">
            <span className="water-dot" />
            {activeTyping.map((t) => t.userName).join(', ')}{' '}
            {activeTyping.length === 1 ? 'is' : 'are'} typing...
          </span>
        )}
      </div>
    </div>
  );
};
