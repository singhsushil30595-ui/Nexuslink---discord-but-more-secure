import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { X, Copy, Check, Link2, Sparkles } from 'lucide-react';

export const InviteModal: React.FC = () => {
  const { isInviteModalOpen, setIsInviteModalOpen, currentCommunity, createInvite, addToast } = useApp();
  const [copied, setCopied] = useState(false);
  const [expiresHours, setExpiresHours] = useState<number | undefined>(7 * 24);
  const [maxUses, setMaxUses] = useState<number | undefined>(undefined);

  if (!isInviteModalOpen || !currentCommunity) return null;

  const currentInvite = currentCommunity.invites[0] || { code: 'PULSE2026' };
  const shareUrl = `${window.location.origin}?invite=${currentInvite.code}`;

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
      <div className="w-full max-w-md bg-slate-950 border border-white/10 rounded-3xl shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Invite friends to {currentCommunity.name}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Share an invite link to give others access to this community.</p>
          </div>
          <button
            onClick={() => setIsInviteModalOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white"
            aria-label="Close invite modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Invite Code Display Box */}
        <div>
          <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Shareable Invite Code</label>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono font-bold text-indigo-300 truncate">
              {currentInvite.code}
            </div>
            <button
              onClick={handleCopy}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 shadow-md ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Link settings dropdowns */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div>
            <label className="text-[11px] font-semibold text-slate-400 mb-1 block">Expire After</label>
            <select
              value={expiresHours || 0}
              onChange={(e) => setExpiresHours(Number(e.target.value) || undefined)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value={168}>7 days</option>
              <option value={24}>24 hours</option>
              <option value={6}>6 hours</option>
              <option value={0}>Never expire</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-400 mb-1 block">Max Number of Uses</label>
            <select
              value={maxUses || 0}
              onChange={(e) => setMaxUses(Number(e.target.value) || undefined)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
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
          className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white border border-white/5 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Generate Custom Link</span>
        </button>
      </div>
    </div>
  );
};
