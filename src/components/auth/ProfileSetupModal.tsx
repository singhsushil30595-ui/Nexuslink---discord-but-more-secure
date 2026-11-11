import React, { useState } from 'react';
import { User, Camera, Sparkles, Check, ArrowRight } from 'lucide-react';
import { authService } from '../../services/authService.ts';
import type { User as UserType } from '../../types/index.ts';

interface ProfileSetupModalProps {
  userDraft: UserType;
  onComplete: (user: UserType) => void;
}

const AVATAR_COLORS = [
  '#7c3aed', // Purple/Violet
  '#6366f1', // Indigo
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#14b8a6', // Teal
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#ec4899', // Pink
];

export const ProfileSetupModal: React.FC<ProfileSetupModalProps> = ({ userDraft, onComplete }) => {
  const [displayName, setDisplayName] = useState(userDraft.displayName || '');
  const [username, setUsername] = useState(userDraft.username || '');
  const [bio, setBio] = useState(userDraft.bio || 'Connecting on PulseGrid.');
  const [avatarColor, setAvatarColor] = useState(userDraft.avatarColor || '#7c3aed');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setError('Please provide a display name.');
      return;
    }
    const cleanHandle = username.replace(/^@/, '').toLowerCase().trim();
    if (!cleanHandle || cleanHandle.length < 3) {
      setError('Username must be at least 3 characters long.');
      return;
    }

    setSaving(true);
    setError(null);

    const completedUser: UserType = {
      ...userDraft,
      displayName: displayName.trim(),
      username: cleanHandle,
      bio: bio.trim(),
      avatarColor,
      status: 'online',
      updatedAt: Date.now(),
    };

    try {
      const saved = await authService.completeProfileRegistration(completedUser);
      setSaving(false);
      onComplete(saved);
    } catch (err: any) {
      setSaving(false);
      setError(err?.message || 'Could not save profile to cloud Firestore.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-md bg-[#0c101c] border border-white/10 rounded-3xl shadow-2xl p-6 sm:p-7 flex flex-col gap-5">
        <div className="text-center flex flex-col items-center gap-1.5">
          <div className="w-12 h-12 rounded-2xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-1">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight">Set Up Your PulseGrid Profile</h2>
          <p className="text-xs text-slate-400">
            This profile is permanently stored in your cloud account across all devices.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-200 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Avatar Color Picker */}
          <div className="flex flex-col items-center gap-3">
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center text-white text-2xl font-bold shadow-xl border-2 border-white/20 transition-all"
              style={{ backgroundColor: avatarColor }}
            >
              {displayName.slice(0, 2).toUpperCase() || <User className="w-8 h-8" />}
            </div>

            <div className="flex items-center gap-2">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatarColor(color)}
                  className={`w-6 h-6 rounded-full transition-all ${
                    avatarColor === color ? 'scale-125 ring-2 ring-white' : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>
          </div>

          {/* Display Name */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-300">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your Name"
              className="w-full bg-[#080b14] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-hidden focus:border-violet-500 transition-colors"
              required
            />
          </div>

          {/* Username */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-300">Username (@handle)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-sm text-slate-500">@</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                placeholder="username"
                className="w-full bg-[#080b14] border border-white/10 rounded-xl pl-8 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-hidden focus:border-violet-500 transition-colors"
                required
              />
            </div>
          </div>

          {/* Bio */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-300">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell friends what you do or love..."
              rows={2}
              className="w-full bg-[#080b14] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-violet-500 transition-colors resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 active:scale-[0.99] text-white font-bold text-sm shadow-lg shadow-violet-600/30 flex items-center justify-center gap-2 disabled:opacity-50 transition-all cursor-pointer"
          >
            <span>{saving ? 'Saving to Cloud...' : 'Complete Profile & Enter'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
