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
      <div className="w-full max-w-4xl bg-slate-950 border border-white/10 rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header Banner */}
        <div className="relative p-6 sm:p-8 bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-900 border-b border-white/10">
          <button
            onClick={() => setIsDiscoveryOpen(false)}
            className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close discovery"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Compass className="w-4 h-4" />
              <span>Community Directory</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Discover Public Spaces
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
              Find study lounges, gaming squads, developer circles, and creative spaces on PulseGrid.
            </p>
          </div>

          {/* Search bar inside header */}
          <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Explore communities by name, topic, or tags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-900/90 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Direct Invite Code Input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Have an invite code?"
                value={inviteCodeInput}
                onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
                className="w-40 sm:w-48 bg-slate-900/90 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white uppercase placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
              />
              <button
                disabled={!inviteCodeInput.trim()}
                onClick={() => handleJoinDirect(inviteCodeInput.trim())}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-1 shrink-0"
              >
                <span>Join</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Tags bar */}
        <div className="px-6 py-3 border-b border-white/5 flex items-center gap-1.5 overflow-x-auto custom-scrollbar shrink-0 bg-slate-900/40">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTag(t)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                selectedTag === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Communities Grid */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-4 custom-scrollbar">
          {filteredCommunities.length === 0 ? (
            <div className="col-span-full py-16 text-center text-xs text-slate-400">
              No communities matched your search criteria. Try a different query.
            </div>
          ) : (
            filteredCommunities.map((comm) => {
              const isMember = comm.members.some((m) => m.userId === currentUser.id);
              const inviteCode = comm.invites[0]?.code;

              return (
                <div
                  key={comm.id}
                  className="rounded-2xl bg-slate-900 border border-white/10 p-5 flex flex-col justify-between gap-4 hover:border-indigo-500/40 transition-all shadow-md group"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          style={{ backgroundColor: comm.iconColor || '#4f46e5' }}
                          className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-base shadow-inner shrink-0"
                        >
                          {comm.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">
                            {comm.name}
                          </h3>
                          <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5 font-mono">
                            <Users className="w-3.5 h-3.5" />
                            <span>{comm.members.length} members</span>
                          </div>
                        </div>
                      </div>

                      <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        Public
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                      {comm.description}
                    </p>

                    {comm.tags && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {comm.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-md"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-mono">
                      Invite: <code className="text-indigo-300 font-semibold">{inviteCode || 'N/A'}</code>
                    </span>

                    {isMember ? (
                      <button
                        onClick={() => {
                          setCurrentCommunityId(comm.id);
                          if (comm.channels.length > 0) setCurrentChannelId(comm.channels[0].id);
                          setIsDiscoveryOpen(false);
                        }}
                        className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Joined</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleJoinDirect(inviteCode || '')}
                        className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors shadow-md shadow-indigo-600/20"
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
