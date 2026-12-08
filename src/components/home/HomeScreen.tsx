import React from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  Users,
  MessageSquare,
  Compass,
  Plus,
  UserPlus,
  Search,
  Bell,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  Hash,
  Volume2,
  Settings,
} from 'lucide-react';

export const HomeScreen: React.FC = () => {
  const {
    currentUser,
    conversations,
    communities,
    setCurrentCommunityId,
    setCurrentChannelId,
    setCurrentConversationId,
    setIsFindFriendsOpen,
    setIsDiscoveryOpen,
    setIsCreateCommunityOpen,
    setIsSettingsOpen,
    notifications,
    unreadNotificationCount,
    searchQuery,
    setSearchQuery,
    setActiveTab,
  } = useApp();

  const handleOpenConversation = (convId: string) => {
    setCurrentCommunityId(null);
    setCurrentConversationId(convId);
    if (setActiveTab) setActiveTab('messages');
  };

  const handleOpenCommunity = (commId: string) => {
    const community = communities.find((c) => c.id === commId);
    setCurrentCommunityId(commId);
    setCurrentConversationId(null);
    if (community && community.channels && community.channels.length > 0) {
      setCurrentChannelId(community.channels[0].id);
    }
    if (setActiveTab) setActiveTab('communities');
  };

  const filteredConversations = conversations.filter((c) => {
    if (!searchQuery.trim()) return true;
    const name = c.name || '';
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-y-auto custom-scrollbar select-none transition-colors">
      {/* Top Welcome Banner */}
      <div className="p-6 sm:p-8 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-lg border-2 border-white/20 shrink-0"
              style={{ backgroundColor: currentUser?.avatarColor || '#0284c7' }}
            >
              {currentUser?.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.displayName}
                  className="w-full h-full rounded-2xl object-cover"
                />
              ) : (
                (currentUser?.displayName || 'U').slice(0, 2).toUpperCase()
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)] tracking-tight">
                  Welcome back, {currentUser?.displayName?.split(' ')[0] || 'Member'}
                </h1>
                <span className="water-dot" title="Online in Cloud" />
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5 flex items-center gap-2">
                <span>@{currentUser?.username || 'user'}</span>
                <span>•</span>
                <span className="water-badge">Cloud Synced</span>
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors cursor-pointer"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="relative max-w-2xl">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations, friends, or communities..."
            className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-subtle)] focus:outline-hidden focus:border-[var(--accent-water)] transition-colors"
          />
        </div>
      </div>

      <div className="p-6 sm:p-8 max-w-6xl w-full mx-auto flex flex-col gap-8">
        {/* Quick Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => setIsFindFriendsOpen(true)}
            className="p-4 rounded-2xl bg-[var(--bg-surface)] hover:bg-white/5 border border-[var(--border-subtle)] hover:border-sky-400/30 transition-all text-left flex items-center gap-3.5 group shadow-sm active:scale-[0.99] cursor-pointer"
          >
            <div className="w-10 h-10 water-bubble flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform text-white">
              <UserPlus className="w-5 h-5 drop-shadow-sm" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-xs font-bold text-[var(--text-primary)] tracking-tight">Find Real Friends</h3>
              <p className="text-[11px] text-[var(--text-muted)] truncate">Device contacts & username lookup</p>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-subtle)] group-hover:text-[var(--text-primary)] transition-colors" />
          </button>

          <button
            onClick={() => setIsDiscoveryOpen(true)}
            className="p-4 rounded-2xl bg-[var(--bg-surface)] hover:bg-white/5 border border-[var(--border-subtle)] hover:border-sky-400/30 transition-all text-left flex items-center gap-3.5 group shadow-sm active:scale-[0.99] cursor-pointer"
          >
            <div className="w-10 h-10 water-bubble flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform text-white">
              <Compass className="w-5 h-5 drop-shadow-sm" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-xs font-bold text-[var(--text-primary)] tracking-tight">Explore Communities</h3>
              <p className="text-[11px] text-[var(--text-muted)] truncate">Browse verified public hubs</p>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-subtle)] group-hover:text-[var(--text-primary)] transition-colors" />
          </button>

          <button
            onClick={() => setIsCreateCommunityOpen(true)}
            className="p-4 rounded-2xl bg-[var(--bg-surface)] hover:bg-white/5 border border-[var(--border-subtle)] hover:border-sky-400/30 transition-all text-left flex items-center gap-3.5 group shadow-sm active:scale-[0.99] cursor-pointer"
          >
            <div className="w-10 h-10 water-bubble flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform text-white">
              <Plus className="w-5 h-5 drop-shadow-sm" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-xs font-bold text-[var(--text-primary)] tracking-tight">Create Community</h3>
              <p className="text-[11px] text-[var(--text-muted)] truncate">Build your own server & voice rooms</p>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-subtle)] group-hover:text-[var(--text-primary)] transition-colors" />
          </button>
        </div>

        {/* Section: Joined Communities */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-sky-400" />
              <span>Your Communities ({communities.length})</span>
            </h2>
            <button
              onClick={() => setIsCreateCommunityOpen(true)}
              className="text-xs text-[var(--accent-water)] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Community</span>
            </button>
          </div>

          {communities.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {communities.map((comm) => (
                <div
                  key={comm.id}
                  onClick={() => handleOpenCommunity(comm.id)}
                  className="p-4 rounded-2xl bg-[var(--bg-surface)] hover:bg-white/5 border border-[var(--border-subtle)] hover:border-sky-400/30 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md shrink-0"
                      style={{ backgroundColor: comm.iconColor || '#0284c7' }}
                    >
                      {comm.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-bold text-[var(--text-primary)] truncate group-hover:text-[var(--accent-water)] transition-colors">
                        {comm.name}
                      </h3>
                      <p className="text-[11px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                        {comm.description || 'Active PulseGrid community.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                    <div className="flex items-center gap-1.5">
                      <Hash className="w-3 h-3 text-[var(--text-subtle)]" />
                      <span>{comm.channels?.length || 0} channels</span>
                    </div>
                    <span className="text-[var(--accent-water)] font-semibold group-hover:translate-x-0.5 transition-transform">
                      Enter →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center flex flex-col items-center gap-2">
              <p className="text-xs text-[var(--text-muted)]">You haven't joined any communities yet.</p>
              <button
                onClick={() => setIsDiscoveryOpen(true)}
                className="px-4 py-2 water-btn-primary text-xs font-semibold cursor-pointer"
              >
                Explore Public Hubs
              </button>
            </div>
          )}
        </div>

        {/* Section: Direct Messages & Conversations */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-2">
              <MessageSquare className="w-3.5 h-3.5 text-sky-400" />
              <span>Direct Messages ({conversations.length})</span>
            </h2>
            <button
              onClick={() => setIsFindFriendsOpen(true)}
              className="text-xs text-[var(--accent-water)] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Find Friends</span>
            </button>
          </div>

          {filteredConversations.length > 0 ? (
            <div className="flex flex-col gap-2">
              {filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => handleOpenConversation(conv.id)}
                  className="p-3.5 rounded-2xl bg-[var(--bg-surface)] hover:bg-white/5 border border-[var(--border-subtle)] hover:border-sky-400/30 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold text-xs shrink-0">
                      {(conv.name || 'DM').slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-water)] transition-colors truncate">
                        {conv.name || 'Direct Conversation'}
                      </h4>
                      <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                        {conv.lastMessageSnippet || conv.lastMessage || 'No messages yet. Tap to start chatting.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {Boolean(conv.unreadCount && conv.unreadCount > 0) && (
                      <span className="water-badge">
                        {conv.unreadCount}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-[var(--text-subtle)] group-hover:text-[var(--text-primary)] transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Professional Empty State */
            <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div className="max-w-md">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">No conversations yet</h3>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Find people you know from your device contacts or join a community to start real-time messaging.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 mt-2">
                <button
                  onClick={() => setIsFindFriendsOpen(true)}
                  className="px-4 py-2 water-btn-primary text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Find Friends</span>
                </button>
                <button
                  onClick={() => setIsDiscoveryOpen(true)}
                  className="px-4 py-2 water-pill text-[var(--text-primary)] text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 text-sky-400" />
                  <span>Explore Communities</span>
                </button>
                <button
                  onClick={() => setIsCreateCommunityOpen(true)}
                  className="px-4 py-2 water-pill text-[var(--text-primary)] text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-sky-400" />
                  <span>Create Community</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
