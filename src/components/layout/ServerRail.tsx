import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { MessageSquare, Plus, Compass, Users, UserPlus, Sparkles } from 'lucide-react';
import { Avatar } from '../common/Avatar.tsx';

export const ServerRail: React.FC = () => {
  const {
    communities,
    currentCommunityId,
    setCurrentCommunityId,
    setCurrentChannelId,
    setIsCreateCommunityOpen,
    setIsDiscoveryOpen,
    setIsFindFriendsOpen,
    currentUser,
    allUsers,
    switchUser,
    notifications,
  } = useApp();

  const [userSwitchOpen, setUserSwitchOpen] = useState(false);

  const unreadDMs = notifications.filter((n) => !n.isRead && n.type === 'dm').length;

  return (
    <aside
      className="w-[68px] h-screen bg-[#0d0e12] border-r border-white/5 flex flex-col items-center py-3 gap-2.5 shrink-0 select-none z-30 relative overflow-hidden"
      aria-label="Server Rail"
    >
      {/* Aurora neon background glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-500/10 via-transparent to-purple-500/10 pointer-events-none" />

      {/* Home / Direct Messages button */}
      <div className="relative group z-10">
        {/* Active Glow Pill Indicator */}
        <div
          className={`absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 rounded-r-full bg-gradient-to-b from-sky-400 to-cyan-400 shadow-[0_0_10px_rgba(56,189,248,0.8)] transition-all duration-300 ${
            currentCommunityId === null ? 'h-10' : 'h-0 group-hover:h-5'
          }`}
        />

        <button
          onClick={() => {
            setCurrentCommunityId(null);
            setCurrentChannelId(null);
          }}
          style={{ backgroundColor: currentCommunityId === null ? '#6366f1' : undefined }}
          className={`w-12 h-12 globe-sphere flex items-center justify-center transition-all duration-300 relative cursor-pointer shadow-lg ${
            currentCommunityId === null
              ? 'text-white ring-2 ring-sky-400/50 shadow-sky-500/30'
              : 'text-white/90 border border-white/10'
          }`}
          title="Direct Messages"
          aria-label="Direct Messages"
        >
          <div className="globe-icon-depth">
            <MessageSquare className="w-5 h-5 drop-shadow-md" />
          </div>
          {unreadDMs > 0 && (
            <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded-full ring-2 ring-[#0d0e12] shadow-md animate-pulse z-20">
              {unreadDMs}
            </span>
          )}
        </button>
      </div>

      {/* Find Friends from Contacts Shortcut */}
      <div className="relative group z-10">
        <button
          onClick={() => setIsFindFriendsOpen(true)}
          className="w-12 h-12 globe-sphere flex items-center justify-center transition-all duration-300 bg-white/5 text-white/90 border border-white/10 cursor-pointer shadow-md"
          title="Find Friends from Contacts"
          aria-label="Find Friends from Contacts"
        >
          <div className="globe-icon-depth">
            <UserPlus className="w-5 h-5 drop-shadow-md" />
          </div>
        </button>
      </div>

      {/* Futuristic Neon Divider */}
      <div className="w-8 h-[2px] bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full my-1 z-10" />

      {/* Community Server List */}
      <div className="flex-1 w-full overflow-y-auto no-scrollbar flex flex-col items-center gap-2.5 z-10">
        {communities.map((comm) => {
          const isActive = currentCommunityId === comm.id;
          const initials = comm.name
            .split(' ')
            .map((w) => w[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();

          return (
            <div key={comm.id} className="relative group">
              {/* Active Neon Bar */}
              <div
                className={`absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 rounded-r-full bg-gradient-to-b from-sky-400 to-cyan-400 shadow-[0_0_10px_rgba(56,189,248,0.8)] transition-all duration-300 ${
                  isActive ? 'h-10' : 'h-0 group-hover:h-5'
                }`}
              />

              <button
                onClick={() => {
                  setCurrentCommunityId(comm.id);
                  if (comm.channels && comm.channels.length > 0) {
                    setCurrentChannelId(comm.channels[0].id);
                  }
                }}
                style={{ backgroundColor: comm.iconColor || '#0284c7' }}
                className={`w-12 h-12 globe-sphere flex items-center justify-center text-white font-extrabold text-sm tracking-tight transition-all duration-300 shadow-md cursor-pointer ${
                  isActive ? 'ring-2 ring-cyan-400 shadow-cyan-500/40' : 'border border-white/20'
                }`}
                title={comm.name}
                aria-label={comm.name}
              >
                <div className="globe-icon-depth">
                  {initials}
                </div>
              </button>
            </div>
          );
        })}

        {/* Add Community Button */}
        <div className="relative group pt-1">
          <button
            onClick={() => setIsCreateCommunityOpen(true)}
            className="w-12 h-12 globe-sphere bg-white/5 text-emerald-400 border border-white/10 flex items-center justify-center transition-all duration-300 shadow-md cursor-pointer"
            title="Create a Community"
            aria-label="Create a Community"
          >
            <div className="globe-icon-depth">
              <Plus className="w-5 h-5 drop-shadow-md" />
            </div>
          </button>
        </div>

        {/* Explore Public Communities Button */}
        <div className="relative group">
          <button
            onClick={() => setIsDiscoveryOpen(true)}
            className="w-12 h-12 globe-sphere bg-white/5 text-sky-400 border border-white/10 flex items-center justify-center transition-all duration-300 shadow-md cursor-pointer"
            title="Explore Public Communities"
            aria-label="Explore Public Communities"
          >
            <div className="globe-icon-depth">
              <Compass className="w-5 h-5 drop-shadow-md" />
            </div>
          </button>
        </div>

      </div>

      {/* Quick User Switcher */}
      <div className="relative pt-2 border-t border-white/10 w-full flex flex-col items-center z-10">
        <button
          onClick={() => setUserSwitchOpen(!userSwitchOpen)}
          className="relative group p-1 rounded-full hover:ring-2 hover:ring-sky-400 transition-all cursor-pointer shadow-md"
          title={`Active as ${currentUser.displayName}. Click to switch user session.`}
          aria-label={`Active as ${currentUser.displayName}. Click to switch user.`}
        >
          <Avatar
            name={currentUser.displayName}
            color={currentUser.avatarColor}
            status={currentUser.status}
            size="sm"
          />
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-[#0d0e12]" />
        </button>

        {userSwitchOpen && (
          <div className="absolute bottom-2 left-16 w-56 bg-[#161821] border border-white/15 rounded-2xl shadow-2xl p-2.5 z-50 animate-in fade-in zoom-in-95 backdrop-blur-2xl">
            <div className="flex items-center gap-2 px-2 py-1 text-[11px] font-extrabold text-sky-400 uppercase tracking-wider border-b border-white/10 mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Switch Active Account</span>
            </div>
            <div className="flex flex-col gap-1 max-h-60 overflow-y-auto">
              {allUsers.map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    switchUser(u.id);
                    setUserSwitchOpen(false);
                  }}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer ${
                    u.id === currentUser.id
                      ? 'bg-sky-500/20 text-white font-bold border border-sky-500/40'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Avatar name={u.displayName} color={u.avatarColor} status={u.status} size="xs" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate text-white">{u.displayName}</div>
                    <div className="text-[10px] text-slate-400">@{u.username}</div>
                  </div>
                  {u.id === currentUser.id && (
                    <span className="w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
