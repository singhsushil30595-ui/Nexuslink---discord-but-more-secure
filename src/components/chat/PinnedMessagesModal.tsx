import React from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { X, Pin, ArrowRight } from 'lucide-react';
import { Avatar } from '../common/Avatar.tsx';
import { formatTimeAgo, sanitizeAndParseMarkdown } from '../../utils/pureLogic.ts';

export const PinnedMessagesModal: React.FC = () => {
  const { isPinnedModalOpen, setIsPinnedModalOpen, activeMessages, togglePinMessage } = useApp();

  if (!isPinnedModalOpen) return null;

  const pinnedMessages = activeMessages.filter((m) => m.isPinned);

  const jumpToMessage = (messageId: string) => {
    setIsPinnedModalOpen(false);
    setTimeout(() => {
      const el = document.getElementById(`message-${messageId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('ring-2', 'ring-indigo-500');
        setTimeout(() => el.classList.remove('ring-2', 'ring-indigo-500'), 2500);
      }
    }, 100);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-white/10 rounded-2xl shadow-2xl p-5 flex flex-col gap-4 animate-in fade-in zoom-in-95 max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Pin className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white tracking-tight">Pinned Messages</h3>
            <span className="text-xs text-slate-400 font-mono">({pinnedMessages.length})</span>
          </div>
          <button
            onClick={() => setIsPinnedModalOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close pinned messages modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pinned Messages List */}
        <div className="flex-1 overflow-y-auto flex flex-col gap-3 custom-scrollbar pr-1">
          {pinnedMessages.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-500">
              No pinned messages in this channel yet. Pin important messages via the hover toolbar.
            </div>
          ) : (
            pinnedMessages.map((msg) => (
              <div
                key={msg.id}
                className="p-3.5 rounded-xl bg-slate-800/60 border border-white/5 flex flex-col gap-2 group hover:border-amber-400/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar name={msg.authorName} color={msg.authorColor} size="xs" />
                    <span className="text-xs font-bold text-white">{msg.authorName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {formatTimeAgo(msg.createdAt, Date.now())}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => togglePinMessage(msg.id)}
                      className="text-[10px] text-slate-400 hover:text-rose-400 px-2 py-0.5 rounded hover:bg-white/5 transition-colors"
                    >
                      Unpin
                    </button>
                    <button
                      onClick={() => jumpToMessage(msg.id)}
                      className="flex items-center gap-1 text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold px-2 py-0.5 rounded hover:bg-indigo-600/10 transition-colors"
                    >
                      <span>Jump</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div
                  className="text-xs text-slate-200 leading-relaxed font-sans"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeAndParseMarkdown(msg.content),
                  }}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
