import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { X, Copy, Check, Sparkles } from 'lucide-react';

export const InviteModal: React.FC = () => {
  const { isInviteModalOpen, setIsInviteModalOpen, currentCommunity, createInvite, addToast } = useApp();
  const [copied, setCopied] = useState(false);
  const [expiresHours, setExpiresHours] = useState<number | undefined>(7 * 24);
  const [maxUses, setMaxUses] = useState<number | undefined>(undefined);

  if (!isInviteModalOpen || !currentCommunity) return null;

  const currentInvite = currentCommunity.invites[0] || { code: 'PULSE2026' };

  const handleCopy = () => {
    navigator.clipboard.writeText(currentInvite.code);
    setCopied(true);
    addToast(`Invite code ${currentInvite.code} copied!`, 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateNew = () => {
    const inv = createInvite(currentCommunity.id, maxUses, expiresHours);
    addToast(`New invite code generated: ${inv.code}`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
      <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">Invite friends to {currentCommunity.name}</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Share an invite link to give others access to this community.</p>
          </div>
          <button
            onClick={() => setIsInviteModalOpen(false)}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Close invite modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Invite Code Display Box */}
        <div>
          <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5 block">Shareable Invite Code</label>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs font-mono font-bold text-sky-400 truncate">
              {currentInvite.code}
            </div>
            <button
              onClick={handleCopy}
              className="water-btn-primary px-4 py-2 rounded-xl text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Link settings dropdowns */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div>
            <label className="text-[11px] font-semibold text-[var(--text-muted)] mb-1 block">Expire After</label>
            <select
              value={expiresHours || 0}
              onChange={(e) => setExpiresHours(Number(e.target.value) || undefined)}
              className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-sky-500"
            >
              <option value={168}>7 days</option>
              <option value={24}>24 hours</option>
              <option value={6}>6 hours</option>
              <option value={0}>Never expire</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[var(--text-muted)] mb-1 block">Max Number of Uses</label>
            <select
              value={maxUses || 0}
              onChange={(e) => setMaxUses(Number(e.target.value) || undefined)}
              className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-sky-500"
            >
              <option value={0}>No limit</option>
              <option value={1}>1 use</option>
              <option value={5}>5 uses</option>
              <option value={10}>10 uses</option>
              <option value={50}>50 uses</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleGenerateNew}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[var(--bg-canvas)] hover:border-sky-500/40 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
          <span>Generate Custom Link</span>
        </button>
      </div>
    </div>
  );
};
