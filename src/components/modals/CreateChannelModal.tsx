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
        className="w-full max-w-lg bg-slate-950 border border-white/10 rounded-3xl shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in-95"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Create Channel</h2>
            <p className="text-xs text-slate-400 mt-0.5">in {currentCommunity.name}</p>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateChannelOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
            aria-label="Close create channel modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Channel Type Selector */}
        <div>
          <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Channel Type</label>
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
                      ? 'border-indigo-500 bg-indigo-600/20 text-white ring-2 ring-indigo-500/30'
                      : 'border-white/5 bg-slate-900 text-slate-400 hover:border-white/20'
                  }`}
                >
                  <Icon className="w-4 h-4 mt-0.5 text-indigo-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-white">{ct.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{ct.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category selector */}
        {currentCommunity.categories.length > 0 && (
          <div>
            <label className="text-xs font-semibold text-slate-300 mb-1 block">Category</label>
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
          <label className="text-xs font-semibold text-slate-300 mb-1 block">Channel Name</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-mono">#</span>
            <input
              type="text"
              required
              placeholder="new-channel"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl pl-7 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 lowercase font-mono"
            />
          </div>
        </div>

        {/* Channel Topic */}
        <div>
          <label className="text-xs font-semibold text-slate-300 mb-1 block">Topic (Optional)</label>
          <input
            type="text"
            placeholder="Let members know what this channel is for"
            value={channelTopic}
            onChange={(e) => setChannelTopic(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Private Channel Toggle */}
        <label className="flex items-center justify-between p-3 rounded-2xl bg-slate-900 border border-white/10 cursor-pointer">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400" />
            <div>
              <div className="text-xs font-semibold text-white">Private Channel</div>
              <div className="text-[10px] text-slate-400">
                Only selected roles and members can view this channel
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={isPrivate}
            onChange={(e) => setIsPrivate(e.target.checked)}
            className="w-4 h-4 accent-indigo-600 rounded"
          />
        </label>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => setIsCreateChannelOpen(false)}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-md"
          >
            Create Channel
          </button>
        </div>
      </form>
    </div>
  );
};
