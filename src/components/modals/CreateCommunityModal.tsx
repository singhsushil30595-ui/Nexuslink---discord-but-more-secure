import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { X, Globe, Lock } from 'lucide-react';

export const CreateCommunityModal: React.FC = () => {
  const { isCreateCommunityOpen, setIsCreateCommunityOpen, createCommunity } = useApp();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [iconColor, setIconColor] = useState('#0284c7');

  if (!isCreateCommunityOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    createCommunity(name.trim(), description.trim() || 'A welcoming space for friends and team members.', visibility, iconColor);
    setName('');
    setDescription('');
    setIsCreateCommunityOpen(false);
  };

  const colorPresets = ['#0284c7', '#0ea5e9', '#38bdf8', '#06b6d4', '#3b82f6', '#f59e0b', '#ec4899', '#64748b'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in-95"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">Create a Community</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Your server is where you and your friends hang out. Make yours and start talking.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCreateCommunityOpen(false)}
            className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Close create community modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Community Name */}
        <div>
          <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">Community Name</label>
          <input
            type="text"
            required
            placeholder="e.g. Apex Vanguard / Cyber Study Group"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        {/* Description */}
        <div>
          <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">Description</label>
          <textarea
            rows={3}
            placeholder="What is your community about?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-3 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        {/* Theme Color */}
        <div>
          <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5 block">Community Color Theme</label>
          <div className="flex items-center gap-2">
            {colorPresets.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setIconColor(c)}
                style={{ backgroundColor: c }}
                className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                  iconColor === c ? 'scale-125 ring-2 ring-sky-400 shadow-lg' : 'hover:scale-110'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Visibility */}
        <div>
          <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5 block">Visibility</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setVisibility('public')}
              className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                visibility === 'public'
                  ? 'border-sky-400 bg-sky-500/15 text-[var(--text-primary)] ring-2 ring-sky-400/30'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
              }`}
            >
              <Globe className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[var(--text-primary)]">Public</div>
                <div className="text-[10px] text-[var(--text-muted)] mt-0.5">Anyone can find and join</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setVisibility('private')}
              className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                visibility === 'private'
                  ? 'border-sky-400 bg-sky-500/15 text-[var(--text-primary)] ring-2 ring-sky-400/30'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
              }`}
            >
              <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[var(--text-primary)]">Private</div>
                <div className="text-[10px] text-[var(--text-muted)] mt-0.5">Invite link required to join</div>
              </div>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => setIsCreateCommunityOpen(false)}
            className="px-4 py-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 water-btn-primary text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            Create Server
          </button>
        </div>
      </form>
    </div>
  );
};
