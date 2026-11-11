import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { X, Globe, Lock } from 'lucide-react';

export const CreateCommunityModal: React.FC = () => {
  const { isCreateCommunityOpen, setIsCreateCommunityOpen, createCommunity } = useApp();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [iconColor, setIconColor] = useState('#6366f1');

  if (!isCreateCommunityOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    createCommunity(name.trim(), description.trim() || 'A welcoming space for friends and team members.', visibility, iconColor);
    setName('');
    setDescription('');
    setIsCreateCommunityOpen(false);
  };

  const colorPresets = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#e11d48', '#3b82f6'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-slate-950 border border-white/10 rounded-3xl shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in-95"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Create a Community</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Your server is where you and your friends hang out. Make yours and start talking.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateCommunityOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
            aria-label="Close create community modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Community Name */}
        <div>
          <label className="text-xs font-semibold text-slate-300 mb-1 block">Community Name</label>
          <input
            type="text"
            required
            placeholder="e.g. Apex Vanguard / Cyber Study Group"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Description */}
        <div>
          <label className="text-xs font-semibold text-slate-300 mb-1 block">Description</label>
          <textarea
            rows={3}
            placeholder="What is your community about?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Theme Color */}
        <div>
          <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Community Color Theme</label>
          <div className="flex items-center gap-2">
            {colorPresets.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setIconColor(c)}
                style={{ backgroundColor: c }}
                className={`w-7 h-7 rounded-full transition-transform ${
                  iconColor === c ? 'scale-125 ring-2 ring-white shadow-lg' : 'hover:scale-110'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Visibility */}
        <div>
          <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Visibility</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setVisibility('public')}
              className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition-all ${
                visibility === 'public'
                  ? 'border-indigo-500 bg-indigo-600/20 text-white ring-2 ring-indigo-500/30'
                  : 'border-white/5 bg-slate-900 text-slate-400'
              }`}
            >
              <Globe className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-white">Public</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Anyone can find and join</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setVisibility('private')}
              className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition-all ${
                visibility === 'private'
                  ? 'border-indigo-500 bg-indigo-600/20 text-white ring-2 ring-indigo-500/30'
                  : 'border-white/5 bg-slate-900 text-slate-400'
              }`}
            >
              <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-white">Private</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Invite link required to join</div>
              </div>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => setIsCreateCommunityOpen(false)}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-colors shadow-md"
          >
            Create Server
          </button>
        </div>
      </form>
    </div>
  );
};
