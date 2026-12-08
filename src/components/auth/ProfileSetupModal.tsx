import React, { useState } from 'react';
import { User, Sparkles, ArrowRight } from 'lucide-react';
import { authService } from '../../services/authService.ts';
import type { User as UserType } from '../../types/index.ts';

interface ProfileSetupModalProps {
  userDraft: UserType;
  onComplete: (user: UserType) => void;
}

const AVATAR_COLORS = [
  '#0284c7', // Sky Blue
  '#0ea5e9', // Ocean Blue
  '#38bdf8', // Light Water Blue
  '#06b6d4', // Cyan
  '#3b82f6', // Discord Blurple/Blue
  '#64748b', // Slate
  '#f59e0b', // Amber
  '#ec4899', // Pink
];

export const ProfileSetupModal: React.FC<ProfileSetupModalProps> = ({ userDraft, onComplete }) => {
  const [displayName, setDisplayName] = useState(userDraft.displayName || '');
  const [username, setUsername] = useState(userDraft.username || '');
  const [bio, setBio] = useState(userDraft.bio || 'Connecting on PulseGrid.');
  const [avatarColor, setAvatarColor] = useState(userDraft.avatarColor || '#0284c7');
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
      <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl shadow-2xl p-6 sm:p-7 flex flex-col gap-5">
        <div className="text-center flex flex-col items-center gap-1.5">
          <div className="water-bubble w-12 h-12 rounded-full flex items-center justify-center text-white mb-1 shadow-md">
            <Sparkles className="w-6 h-6 text-sky-200" />
          </div>
          <h2 className="text-lg font-bold text-[var(--text-primary)] tracking-tight">Set Up Your PulseGrid Profile</h2>
          <p className="text-xs text-[var(--text-muted)]">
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
                  className={`w-6 h-6 rounded-full transition-all cursor-pointer ${
                    avatarColor === color ? 'scale-125 ring-2 ring-sky-400' : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>
          </div>

          {/* Display Name */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-[var(--text-secondary)]">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your Name"
              className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:[var(--text-muted)] focus:outline-hidden focus:border-sky-500 transition-colors"
              required
            />
          </div>

          {/* Username */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-[var(--text-secondary)]">Username (@handle)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-sm text-[var(--text-muted)]">@</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                placeholder="username"
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl pl-8 pr-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:[var(--text-muted)] focus:outline-hidden focus:border-sky-500 transition-colors"
                required
              />
            </div>
          </div>

          {/* Bio */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-[var(--text-secondary)]">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell friends what you do or love..."
              rows={2}
              className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:[var(--text-muted)] focus:outline-hidden focus:border-sky-500 transition-colors resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full mt-2 py-3.5 rounded-2xl water-btn-primary text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-all cursor-pointer shadow-lg"
          >
            <span>{saving ? 'Saving to Cloud...' : 'Complete Profile & Enter'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
