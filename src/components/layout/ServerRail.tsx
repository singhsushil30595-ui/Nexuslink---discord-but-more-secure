import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { MessageSquare, Plus, Compass, Users, UserPlus, Smartphone } from 'lucide-react';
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
    setIsDownloadApkOpen,
    currentUser,
    allUsers,
    switchUser,
    notifications,
  } = useApp();

  const [userSwitchOpen, setUserSwitchOpen] = useState(false);

  const unreadDMs = notifications.filter((n) => !n.isRead && n.type === 'dm').length;

  return (
    <aside
      className="w-[72px] h-screen bg-[#080b11] border-r border-white/5 flex flex-col items-center py-3 gap-2 shrink-0 select-none z-30"
      aria-label="Server Rail"
    >
      {/* Home / Direct Messages button */}
      <div className="relative group">
        {/* Active Pill Indicator */}
        <div
          className={`absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 rounded-r-full bg-white transition-all duration-200 ${
            currentCommunityId === null ? 'h-10' : 'h-0 group-hover:h-5'
          }`}
        />

        <button
          onClick={() => {
            setCurrentCommunityId(null);
            setCurrentChannelId(null);
          }}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 relative ${
            currentCommunityId === null
              ? 'bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-600/30'
              : 'bg-slate-800/80 text-slate-300 hover:bg-indigo-600 hover:text-white hover:rounded-xl'
          }`}
          title="Direct Messages"
          aria-label="Direct Messages"
        >
          <MessageSquare className="w-5 h-5" />
          {unreadDMs > 0 && (
            <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full ring-2 ring-[#080b11]">
              {unreadDMs}
            </span>
          )}
        </button>
      </div>

      {/* Find Friends from Contacts Shortcut */}
      <div className="relative group">
        <button
          onClick={() => setIsFindFriendsOpen(true)}
          className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 bg-slate-800/60 text-indigo-400 hover:bg-indigo-600 hover:text-white hover:rounded-xl"
          title="Find Friends from Contacts"
          aria-label="Find Friends from Contacts"
        >
          <UserPlus className="w-5 h-5" />
        </button>
      </div>

      {/* Rail Divider */}
      <div className="w-8 h-[2px] bg-white/10 rounded-full my-1" />

      {/* Community Server List */}
      <div className="flex-1 w-full overflow-y-auto no-scrollbar flex flex-col items-center gap-2">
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
              {/* Active Indicator Bar */}
              <div
                className={`absolute -left-3 top-1/2 -translate-y-1/2 w-1.5 rounded-r-full bg-white transition-all duration-200 ${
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
                style={{ backgroundColor: comm.iconColor || '#4f46e5' }}
                className={`w-12 h-12 flex items-center justify-center text-white font-bold text-sm tracking-tight transition-all duration-200 shadow-md ${
                  isActive ? 'rounded-xl ring-2 ring-white/50 shadow-indigo-500/20' : 'rounded-2xl hover:rounded-xl'
                }`}
                title={comm.name}
                aria-label={comm.name}
              >
                {initials}
              </button>
            </div>
          );
        })}

        {/* Add Community Button */}
        <div className="relative group pt-1">
          <button
            onClick={() => setIsCreateCommunityOpen(true)}
            className="w-12 h-12 rounded-2xl bg-slate-800/80 text-emerald-400 hover:bg-emerald-600 hover:text-white hover:rounded-xl flex items-center justify-center transition-all duration-200 shadow-sm"
            title="Create a Community"
            aria-label="Create a Community"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Explore Public Communities Button */}
        <div className="relative group">
          <button
            onClick={() => setIsDiscoveryOpen(true)}
            className="w-12 h-12 rounded-2xl bg-slate-800/80 text-indigo-400 hover:bg-indigo-600 hover:text-white hover:rounded-xl flex items-center justify-center transition-all duration-200 shadow-sm"
            title="Explore Public Communities"
            aria-label="Explore Public Communities"
          >
            <Compass className="w-5 h-5" />
          </button>
        </div>

        {/* Download Android APK Button */}
        <div className="relative group">
          <button
            onClick={() => setIsDownloadApkOpen(true)}
            className="w-12 h-12 rounded-2xl bg-slate-800/80 text-emerald-400 hover:bg-emerald-600 hover:text-white hover:rounded-xl flex items-center justify-center transition-all duration-200 shadow-sm"
            title="Download Android APK (.apk)"
            aria-label="Download Android APK"
          >
            <Smartphone className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Quick User Switcher (For Multi-User Real-Time Testing) */}
      <div className="relative pt-2 border-t border-white/5 w-full flex flex-col items-center">
        <button
          onClick={() => setUserSwitchOpen(!userSwitchOpen)}
          className="relative group p-1 rounded-full hover:ring-2 hover:ring-indigo-400 transition-all"
          title={`Active as ${currentUser.displayName}. Click to switch user session.`}
          aria-label={`Active as ${currentUser.displayName}. Click to switch user.`}
        >
          <Avatar
            name={currentUser.displayName}
            color={currentUser.avatarColor}
            status={currentUser.status}
            size="sm"
          />
        </button>

        {userSwitchOpen && (
          <div className="absolute bottom-2 left-16 w-56 bg-slate-900 border border-white/10 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 backdrop-blur-xl">
            <div className="flex items-center gap-2 px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-white/10 mb-1">
              <Users className="w-3.5 h-3.5" />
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
                  className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                    u.id === currentUser.id
                      ? 'bg-indigo-600/30 text-white font-medium'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Avatar name={u.displayName} color={u.avatarColor} status={u.status} size="xs" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium truncate">{u.displayName}</div>
                    <div className="text-[10px] text-slate-400">@{u.username}</div>
                  </div>
                  {u.id === currentUser.id && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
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
