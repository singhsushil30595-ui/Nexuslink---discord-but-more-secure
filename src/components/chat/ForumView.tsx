import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { MessagesSquare, Plus, MessageCircle, Pin, ArrowLeft } from 'lucide-react';
import { formatTimeAgo } from '../../utils/pureLogic.ts';
import { ForumThread } from '../../types/index.ts';
import { Avatar } from '../common/Avatar.tsx';

export const ForumView: React.FC = () => {
  const {
    currentChannel,
    activeForumThreads,
    createForumThread,
    currentUser,
  } = useApp();

  const [selectedThread, setSelectedThread] = useState<ForumThread | null>(null);
  const [newThreadModalOpen, setNewThreadModalOpen] = useState(false);
  const [threadTitle, setThreadTitle] = useState('');
  const [threadContent, setThreadContent] = useState('');
  const [threadTags, setThreadTags] = useState('Discussion, RFC');
  const [selectedTag, setSelectedTag] = useState<string>('All');

  // Thread comments state (persisted thread reply stream)
  const [replyText, setReplyText] = useState('');
  const [threadReplies, setThreadReplies] = useState<
    { id: string; authorName: string; authorColor: string; content: string; createdAt: number }[]
  >([]);

  if (!currentChannel) return null;

  const allTags = ['All', ...Array.from(new Set(activeForumThreads.flatMap((t) => t.tags)))];
  const filteredThreads = selectedTag === 'All'
    ? activeForumThreads
    : activeForumThreads.filter((t) => t.tags.includes(selectedTag));

  const handleCreateThread = (e: React.FormEvent) => {
    e.preventDefault();
    if (!threadTitle.trim() || !threadContent.trim()) return;

    const tags = threadTags.split(',').map((t) => t.trim()).filter(Boolean);
    createForumThread(currentChannel.id, threadTitle.trim(), threadContent.trim(), tags);
    setThreadTitle('');
    setThreadContent('');
    setNewThreadModalOpen(false);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setThreadReplies((prev) => [
      ...prev,
      {
        id: `trep-${Date.now()}`,
        authorName: currentUser.displayName,
        authorColor: currentUser.avatarColor,
        content: replyText.trim(),
        createdAt: Date.now(),
      },
    ]);
    setReplyText('');
  };

  // If a thread is selected, show thread detailed discussion
  if (selectedThread) {
    return (
      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-4 custom-scrollbar bg-[var(--bg-canvas)]">
        <button
          onClick={() => setSelectedThread(null)}
          className="self-start flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 font-medium py-1.5 px-3 rounded-xl bg-sky-500/10 border border-sky-500/20 transition-all hover:bg-sky-500/15"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to all threads</span>
        </button>

        {/* Original Post */}
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 shadow-lg flex flex-col gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {selectedThread.pinned && (
              <span className="text-[10px] bg-amber-400/10 text-amber-400 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Pin className="w-3 h-3" /> Pinned
              </span>
            )}
            {selectedThread.tags.map((tag) => (
              <span key={tag} className="water-badge">
                {tag}
              </span>
            ))}
            <span className="text-xs text-[var(--text-muted)] ml-auto font-mono">
              {formatTimeAgo(selectedThread.createdAt, Date.now())}
            </span>
          </div>

          <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">{selectedThread.title}</h1>

          <div className="flex items-center gap-2">
            <Avatar name={selectedThread.authorName} color={selectedThread.authorColor} size="xs" />
            <span className="text-xs font-semibold text-[var(--text-secondary)]">{selectedThread.authorName}</span>
          </div>

          <p className="text-xs text-[var(--text-primary)] leading-relaxed whitespace-pre-line border-t border-[var(--border-subtle)] pt-3">
            {selectedThread.content}
          </p>
        </div>

        {/* Discussion / Comments Stream */}
        <div className="flex flex-col gap-2 mt-2">
          <h3 className="text-xs font-bold text-[var(--text-muted)] tracking-wider uppercase px-1">
            Responses ({threadReplies.length})
          </h3>

          {threadReplies.map((reply) => (
            <div
              key={reply.id}
              className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold" style={{ color: reply.authorColor }}>
                  {reply.authorName}
                </span>
                <span className="text-[10px] text-[var(--text-muted)] font-mono">
                  {formatTimeAgo(reply.createdAt, Date.now())}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{reply.content}</p>
            </div>
          ))}
        </div>

        {/* Reply Input Box */}
        <form onSubmit={handleSendReply} className="mt-4 flex flex-col gap-2">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a response to this thread..."
            rows={3}
            className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!replyText.trim()}
              className="px-5 py-2.5 water-btn-primary text-white rounded-xl text-xs font-semibold disabled:opacity-40 transition-all cursor-pointer"
            >
              Post Response
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Forum thread list view
  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-4 custom-scrollbar bg-[var(--bg-canvas)]">
      {/* Forum Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight flex items-center gap-2">
            <MessagesSquare className="w-5 h-5 text-sky-400" />
            <span>#{currentChannel.name}</span>
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">{currentChannel.topic}</p>
        </div>

        <button
          onClick={() => setNewThreadModalOpen(true)}
          className="px-4 py-2 water-btn-primary text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Post</span>
        </button>
      </div>

      {/* Tag Filter Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
        {allTags.map((tag) => (
          <button
            key={tag}
            onClick={() => setSelectedTag(tag)}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              selectedTag === tag
                ? 'water-pill font-bold shadow-sm'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Threads Grid / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1">
        {filteredThreads.map((thread) => (
          <div
            key={thread.id}
            onClick={() => setSelectedThread(thread)}
            className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-sky-500/40 cursor-pointer transition-all hover:shadow-xl flex flex-col justify-between gap-3 group"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                {thread.pinned && (
                  <span className="text-[10px] text-amber-400 font-bold bg-amber-400/10 px-1.5 py-0.5 rounded flex items-center gap-1">
                    <Pin className="w-2.5 h-2.5" /> Pinned
                  </span>
                )}
                {thread.tags.map((t) => (
                  <span key={t} className="water-badge">
                    {t}
                  </span>
                ))}
              </div>

              <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-sky-300 transition-colors line-clamp-2">
                {thread.title}
              </h3>

              <p className="text-xs text-[var(--text-muted)] line-clamp-2 leading-relaxed">
                {thread.content}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
              <div className="flex items-center gap-1.5">
                <Avatar name={thread.authorName} color={thread.authorColor} size="xs" />
                <span>{thread.authorName}</span>
              </div>

              <div className="flex items-center gap-1 text-[var(--text-muted)] font-mono">
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{thread.replyCount}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New Thread Modal */}
      {newThreadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCreateThread}
            className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in-95"
          >
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">Create a Discussion Thread</h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Share a project showcase, technical proposal, or open question.
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">Title</label>
              <input
                type="text"
                required
                placeholder="Give your post a clear, descriptive title..."
                value={threadTitle}
                onChange={(e) => setThreadTitle(e.target.value)}
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">Post Content</label>
              <textarea
                required
                rows={5}
                placeholder="Write your detailed post content..."
                value={threadContent}
                onChange={(e) => setThreadContent(e.target.value)}
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-3 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">Tags (comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. Architecture, WebSockets, RFC"
                value={threadTags}
                onChange={(e) => setThreadTags(e.target.value)}
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setNewThreadModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-semibold water-btn-primary text-white rounded-xl cursor-pointer"
              >
                Publish Post
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
