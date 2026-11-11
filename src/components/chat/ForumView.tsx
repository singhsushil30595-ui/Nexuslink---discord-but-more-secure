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
    setProfileModalUserId,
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
      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-4 custom-scrollbar">
        <button
          onClick={() => setSelectedThread(null)}
          className="self-start flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium py-1 px-2.5 rounded-lg bg-indigo-600/10 border border-indigo-500/20 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to all threads</span>
        </button>

        {/* Original Post */}
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-5 shadow-lg flex flex-col gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {selectedThread.pinned && (
              <span className="text-[10px] bg-amber-400/10 text-amber-400 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Pin className="w-3 h-3" /> Pinned
              </span>
            )}
            {selectedThread.tags.map((tag) => (
              <span key={tag} className="text-[10px] bg-indigo-600/20 text-indigo-300 font-medium px-2 py-0.5 rounded-md">
                {tag}
              </span>
            ))}
            <span className="text-xs text-slate-400 ml-auto font-mono">
              {formatTimeAgo(selectedThread.createdAt, Date.now())}
            </span>
          </div>

          <h1 className="text-xl font-bold text-white tracking-tight">{selectedThread.title}</h1>

          <div className="flex items-center gap-2">
            <Avatar name={selectedThread.authorName} color={selectedThread.authorColor} size="xs" />
            <span className="text-xs font-semibold text-slate-300">{selectedThread.authorName}</span>
          </div>

          <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line border-t border-white/5 pt-3">
            {selectedThread.content}
          </p>
        </div>

        {/* Discussion / Comments Stream */}
        <div className="flex flex-col gap-2 mt-2">
          <h3 className="text-xs font-bold text-slate-400 tracking-wider uppercase px-1">
            Responses ({threadReplies.length})
          </h3>

          {threadReplies.map((reply) => (
            <div
              key={reply.id}
              className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold" style={{ color: reply.authorColor }}>
                  {reply.authorName}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {formatTimeAgo(reply.createdAt, Date.now())}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{reply.content}</p>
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
            className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!replyText.trim()}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-500 disabled:opacity-40 transition-colors"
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
    <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-4 custom-scrollbar">
      {/* Forum Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <MessagesSquare className="w-5 h-5 text-indigo-400" />
            <span>#{currentChannel.name}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">{currentChannel.topic}</p>
        </div>

        <button
          onClick={() => setNewThreadModalOpen(true)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-500 transition-colors flex items-center gap-1.5 self-start sm:self-auto shadow-md"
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
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              selectedTag === tag
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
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
            className="p-4 rounded-2xl bg-slate-900 border border-white/10 hover:border-indigo-500/40 cursor-pointer transition-all hover:shadow-xl flex flex-col justify-between gap-3 group"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                {thread.pinned && (
                  <span className="text-[10px] text-amber-400 font-bold bg-amber-400/10 px-1.5 py-0.5 rounded flex items-center gap-1">
                    <Pin className="w-2.5 h-2.5" /> Pinned
                  </span>
                )}
                {thread.tags.map((t) => (
                  <span key={t} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                    {t}
                  </span>
                ))}
              </div>

              <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-2">
                {thread.title}
              </h3>

              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {thread.content}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px] text-slate-400">
              <div className="flex items-center gap-1.5">
                <Avatar name={thread.authorName} color={thread.authorColor} size="xs" />
                <span>{thread.authorName}</span>
              </div>

              <div className="flex items-center gap-1 text-slate-400 font-mono">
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
            className="w-full max-w-lg bg-slate-900 border border-white/10 rounded-2xl shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in-95"
          >
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">Create a Discussion Thread</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Share a project showcase, technical proposal, or open question.
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">Title</label>
              <input
                type="text"
                required
                placeholder="Give your post a clear, descriptive title..."
                value={threadTitle}
                onChange={(e) => setThreadTitle(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">Post Content</label>
              <textarea
                required
                rows={5}
                placeholder="Write your detailed post content..."
                value={threadContent}
                onChange={(e) => setThreadContent(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 mb-1 block">Tags (comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. Architecture, WebSockets, RFC"
                value={threadTags}
                onChange={(e) => setThreadTags(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setNewThreadModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors shadow-md"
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
