import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { Compass, Search, Users, Check, X, ArrowRight } from 'lucide-react';

export const CommunityDiscovery: React.FC = () => {
  const {
    communities,
    isDiscoveryOpen,
    setIsDiscoveryOpen,
    currentUser,
    joinCommunityByInvite,
    setCurrentCommunityId,
    setCurrentChannelId,
    addToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');
  const [inviteCodeInput, setInviteCodeInput] = useState('');

  if (!isDiscoveryOpen) return null;

  const tags = ['All', 'Gaming', 'Tech', 'Voice', 'Developers', 'AI', 'Science', 'Esports'];

  const publicCommunities = communities.filter((c) => c.visibility === 'public');

  const filteredCommunities = publicCommunities.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase()) ||
      (c.tags && c.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())));

    const matchesTag =
      selectedTag === 'All' || (c.tags && c.tags.includes(selectedTag));

    return matchesSearch && matchesTag;
  });

  const handleJoinDirect = (code: string) => {
    const res = joinCommunityByInvite(code);
    if (res.success) {
      setIsDiscoveryOpen(false);
    } else {
      addToast(res.message, 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 sm:p-6">
      <div className="w-full max-w-4xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 transition-colors">
        {/* Header Banner */}
        <div className="relative p-6 sm:p-8 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
          <button
            onClick={() => setIsDiscoveryOpen(false)}
            className="absolute top-5 right-5 p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close discovery"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-sky-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Compass className="w-4 h-4" />
              <span>Community Directory</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
              Discover Public Spaces
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
              Find study lounges, gaming squads, developer circles, and creative spaces on PulseGrid.
            </p>
          </div>

          {/* Search bar inside header */}
          <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Explore communities by name, topic, or tags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[var(--text-primary)] placeholder-[var(--text-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-water)]"
              />
            </div>

            {/* Direct Invite Code Input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Have an invite code?"
                value={inviteCodeInput}
                onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
                className="w-40 sm:w-48 bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3 py-2.5 text-xs text-[var(--text-primary)] uppercase placeholder-[var(--text-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-water)] font-mono"
              />
              <button
                disabled={!inviteCodeInput.trim()}
                onClick={() => handleJoinDirect(inviteCodeInput.trim())}
                className="px-4 py-2.5 water-btn-primary disabled:opacity-40 text-xs font-semibold rounded-xl flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <span>Join</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Tags bar */}
        <div className="px-6 py-3 border-b border-[var(--border-subtle)] flex items-center gap-1.5 overflow-x-auto custom-scrollbar shrink-0 bg-[var(--bg-app)]">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTag(t)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedTag === t
                  ? 'water-pill text-[var(--text-primary)] font-bold'
                  : 'bg-white/5 text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Communities Grid */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-4 custom-scrollbar">
          {filteredCommunities.length === 0 ? (
            <div className="col-span-full py-16 text-center text-xs text-[var(--text-muted)]">
              No communities matched your search criteria. Try a different query.
            </div>
          ) : (
            filteredCommunities.map((comm) => {
              const isMember = comm.members.some((m) => m.userId === currentUser.id);
              const inviteCode = comm.invites[0]?.code;

              return (
                <div
                  key={comm.id}
                  className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex flex-col justify-between gap-4 hover:border-sky-400/40 transition-all shadow-md group"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          style={{ backgroundColor: comm.iconColor || '#0284c7' }}
                          className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-base shadow-inner shrink-0"
                        >
                          {comm.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-water)] transition-colors">
                            {comm.name}
                          </h3>
                          <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mt-0.5 font-mono">
                            <Users className="w-3.5 h-3.5" />
                            <span>{comm.members.length} members</span>
                          </div>
                        </div>
                      </div>

                      <span className="water-badge">
                        Public
                      </span>
                    </div>

                    <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-2">
                      {comm.description}
                    </p>

                    {comm.tags && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {comm.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] bg-white/5 text-[var(--text-muted)] px-2 py-0.5 rounded-md"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                    <span className="text-[11px] text-[var(--text-muted)] font-mono">
                      Invite: <code className="text-sky-400 font-semibold">{inviteCode || 'N/A'}</code>
                    </span>

                    {isMember ? (
                      <button
                        onClick={() => {
                          setCurrentCommunityId(comm.id);
                          if (comm.channels.length > 0) setCurrentChannelId(comm.channels[0].id);
                          setIsDiscoveryOpen(false);
                        }}
                        className="px-4 py-1.5 rounded-xl water-pill text-sky-400 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Joined</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleJoinDirect(inviteCode || '')}
                        className="px-4 py-1.5 rounded-xl water-btn-primary text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Join Space
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
