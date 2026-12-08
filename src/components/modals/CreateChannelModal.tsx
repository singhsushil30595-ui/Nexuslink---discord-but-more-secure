import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { X, Hash, Volume2, Video, MessagesSquare, Image as ImageIcon, Lock, Megaphone } from 'lucide-react';
import { ChannelType } from '../../types/index.ts';

export const CreateChannelModal: React.FC = () => {
  const {
    isCreateChannelOpen,
    setIsCreateChannelOpen,
    currentCommunity,
    createChannel,
    activeCreateChannelCategoryId,
  } = useApp();

  const [channelType, setChannelType] = useState<ChannelType>('text');
  const [channelName, setChannelName] = useState('');
  const [channelTopic, setChannelTopic] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    activeCreateChannelCategoryId || currentCommunity?.categories[0]?.id || ''
  );

  if (!isCreateChannelOpen || !currentCommunity) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelName.trim()) return;

    const catId = selectedCategoryId || currentCommunity.categories[0]?.id || 'cat-gen';
    const allowedRoles = isPrivate ? ['role-owner', 'role-admin', 'role-mod'] : undefined;

    createChannel(catId, channelName.trim(), channelType, channelTopic.trim(), isPrivate, allowedRoles);
    setChannelName('');
    setChannelTopic('');
    setIsPrivate(false);
    setIsCreateChannelOpen(false);
  };

  const channelTypes: { type: ChannelType; label: string; desc: string; icon: any }[] = [
    { type: 'text', label: 'Text Channel', desc: 'Post messages, images, GIFs, and emoji reactions', icon: Hash },
    { type: 'voice', label: 'Voice Channel', desc: 'Hang out together with voice, video, and screen sharing', icon: Volume2 },
    { type: 'video', label: 'Video Studio', desc: 'High-bandwidth video room with focus stage', icon: Video },
    { type: 'forum', label: 'Forum Channel', desc: 'Threaded discussions and technical proposals', icon: MessagesSquare },
    { type: 'media', label: 'Media Gallery', desc: 'Showcase photos, art, clips, and battle stations', icon: ImageIcon },
    { type: 'announcement', label: 'Announcements', desc: 'Broadcast updates that everyone can read', icon: Megaphone },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in-95 text-[var(--text-primary)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">Create Channel</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">in {currentCommunity.name}</p>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateChannelOpen(false)}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Close create channel modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Channel Type Selector */}
        <div>
          <label className="text-xs font-semibold text-[var(--text-muted)] mb-1.5 block">Channel Type</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {channelTypes.map((ct) => {
              const Icon = ct.icon;
              const isSelected = channelType === ct.type;
              return (
                <button
                  type="button"
                  key={ct.type}
                  onClick={() => setChannelType(ct.type)}
                  className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'border-sky-400 bg-sky-500/15 text-[var(--text-primary)] ring-2 ring-sky-400/30'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-sidebar)] text-[var(--text-muted)] hover:border-sky-400/40'
                  }`}
                >
                  <Icon className="w-4 h-4 mt-0.5 text-sky-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-[var(--text-primary)]">{ct.label}</div>
                    <div className="text-[10px] text-[var(--text-muted)] mt-0.5 line-clamp-1">{ct.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category selector */}
        {currentCommunity.categories.length > 0 && (
          <div>
            <label className="text-xs font-semibold text-[var(--text-muted)] mb-1 block">Category</label>
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="w-full bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-400"
            >
              {currentCommunity.categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Channel Name */}
        <div>
          <label className="text-xs font-semibold text-[var(--text-muted)] mb-1 block">Channel Name</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-xs font-mono">#</span>
            <input
              type="text"
              required
              placeholder="new-channel"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              className="w-full bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] rounded-xl pl-7 pr-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-400 lowercase font-mono"
            />
          </div>
        </div>

        {/* Channel Topic */}
        <div>
          <label className="text-xs font-semibold text-[var(--text-muted)] mb-1 block">Topic (Optional)</label>
          <input
            type="text"
            placeholder="Let members know what this channel is for"
            value={channelTopic}
            onChange={(e) => setChannelTopic(e.target.value)}
            className="w-full bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </div>

        {/* Private Channel Toggle */}
        <label className="flex items-center justify-between p-3 rounded-2xl bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] cursor-pointer">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400" />
            <div>
              <div className="text-xs font-semibold text-[var(--text-primary)]">Private Channel</div>
              <div className="text-[10px] text-[var(--text-muted)]">
                Only selected roles and members can view this channel
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={isPrivate}
            onChange={(e) => setIsPrivate(e.target.checked)}
            className="w-4 h-4 accent-sky-500 rounded"
          />
        </label>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => setIsCreateChannelOpen(false)}
            className="px-4 py-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="water-btn-primary px-5 py-2.5 text-white text-xs font-semibold rounded-xl transition-all shadow-md active:scale-95"
          >
            Create Channel
          </button>
        </div>
      </form>
    </div>
  );
};
