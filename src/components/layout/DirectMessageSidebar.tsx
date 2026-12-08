import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { Plus, Users, Settings, Bell, UserPlus, Search, Sparkles } from 'lucide-react';
import { Avatar } from '../common/Avatar.tsx';
import { formatTimeAgo } from '../../utils/pureLogic.ts';
import type { UserStatus } from '../../types/index.ts';

const DEMO_TAGS = ['🌸 VIP', '🏆 ELITE', '💖 PURE', '⚔ NEXUS', '🔥 ALPHA'];

export const DirectMessageSidebar: React.FC = () => {
  const {
    conversations,
    currentConversationId,
    setCurrentConversationId,
    allUsers,
    currentUser,
    startDirectMessage,
    createGroupDM,
    updatePresence,
    setIsSettingsOpen,
    setIsFindFriendsOpen,
    setMobileSidebarOpen,
    unreadNotificationCount,
  } = useApp();

  const [newChatModalOpen, setNewChatModalOpen] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);

  // Real registered users excluding self
  const otherUsers = allUsers.filter((u) => u.id !== currentUser.id);

  const filteredUsers = otherUsers.filter((u) => {
    if (!userSearchQuery.trim()) return true;
    const q = userSearchQuery.toLowerCase().replace(/^@/, '');
    return (
      u.username.toLowerCase().includes(q) ||
      u.displayName.toLowerCase().includes(q)
    );
  });

  const handleStartChat = () => {
    if (selectedUserIds.length === 1) {
      startDirectMessage(selectedUserIds[0]);
    } else if (selectedUserIds.length > 1) {
      createGroupDM(selectedUserIds, groupName.trim() || 'Nexus Squad');
    }
    setSelectedUserIds([]);
    setGroupName('');
    setUserSearchQuery('');
    setNewChatModalOpen(false);
  };

  return (
    <aside
      className="w-72 h-screen bg-[#13141b] border-r border-white/5 flex flex-col shrink-0 select-none z-20 transition-colors relative overflow-hidden"
      aria-label="Direct Messages Center Panel"
    >
      {/* Aurora Ambient Background Glow */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <div className="h-14 px-4 border-b border-white/5 flex items-center justify-between font-extrabold text-lg text-white tracking-tight z-10">
        <span className="bg-gradient-to-r from-white via-slate-200 to-sky-300 bg-clip-text text-transparent">
          Messages
        </span>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
          SECURE
        </span>
      </div>

      {/* Action Bar: Search, Add Friends pill, New DM button */}
      <div className="px-3 py-3 border-b border-white/5 flex items-center gap-2 z-10">
        <button
          onClick={() => setIsFindFriendsOpen(true)}
          className="w-9 h-9 globe-sphere bg-white/5 flex items-center justify-center text-slate-300 hover:text-white transition-all cursor-pointer shadow-sm border border-white/10"
          title="Search users & friends"
          aria-label="Search"
        >
          <div className="globe-icon-depth">
            <Search className="w-4 h-4 text-sky-400" />
          </div>
        </button>

        <button
          onClick={() => setIsFindFriendsOpen(true)}
          className="flex-1 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold rounded-full px-4 py-2 text-xs transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-sky-500/20 border border-sky-400/30 cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5 text-sky-200" />
          <span>Add Friends</span>
        </button>

        <button
          onClick={() => setNewChatModalOpen(true)}
          className="w-9 h-9 globe-sphere bg-white/5 text-emerald-400 border border-white/10 flex items-center justify-center transition-all cursor-pointer shadow-sm"
          title="New Direct Message"
          aria-label="New DM"
        >
          <div className="globe-icon-depth">
            <Plus className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* Horizontal Scrollable Row of Square Rounded Avatar Cards with Online Status Badges */}
      <div className="px-3 py-3 border-b border-white/5 overflow-x-auto no-scrollbar flex items-center gap-3 z-10">
        {otherUsers.map((u) => {
          const isOnline = u.status === 'online';
          return (
            <button
              key={u.id}
              onClick={() => startDirectMessage(u.id)}
              className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer"
              title={`Chat with ${u.displayName}`}
            >
              <div className="relative w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center overflow-hidden border border-white/10 group-hover:border-sky-400 transition-all shadow-md group-hover:shadow-sky-500/30">
                <Avatar
                  name={u.displayName}
                  color={u.avatarColor}
                  avatarUrl={u.avatarUrl}
                  size="md"
                  className="w-full h-full object-cover"
                />
                {/* Status Badge in bottom-right corner */}
                <div
                  className={`absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full ring-2 ring-[#13141b] ${
                    isOnline ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]' : u.status === 'idle' ? 'bg-amber-500' : u.status === 'dnd' ? 'bg-rose-500' : 'bg-slate-500'
                  }`}
                />
              </div>
              <span className="text-[11px] font-semibold text-slate-300 group-hover:text-white truncate max-w-[52px] transition-colors">
                {u.displayName.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Vertical Direct Messages List */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2.5 flex flex-col gap-2 custom-scrollbar z-10">
        {conversations.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-slate-400 gap-3 my-auto">
            <div className="w-14 h-14 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center text-sky-400 shadow-xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-bold text-white tracking-wide">No active channels</div>
              <p className="text-[11px] text-slate-400 mt-1 max-w-[200px]">
                Connect with registered members from contacts or start a secure direct message.
              </p>
            </div>
            <button
              onClick={() => setIsFindFriendsOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-sky-500/25 transition-all cursor-pointer"
            >
              Find Friends
            </button>
          </div>
        ) : (
          conversations.map((conv, idx) => {
            const isActive = currentConversationId === conv.id;
            const otherParticipantId = conv.participantIds.find((id) => id !== currentUser.id);
            const otherUser = allUsers.find((u) => u.id === otherParticipantId);
            const title = conv.type === 'group' ? conv.name || 'Group Chat' : otherUser?.displayName || 'User';
            const tag = DEMO_TAGS[idx % DEMO_TAGS.length];
            const isFeatured = idx === 0;

            return (
              <button
                key={conv.id}
                onClick={() => {
                  setCurrentConversationId(conv.id);
                  setMobileSidebarOpen(false);
                }}
                className={`flex items-center gap-3 px-3 py-3 rounded-2xl text-left transition-all relative group cursor-pointer ${
                  isFeatured
                    ? 'bg-gradient-to-r from-sky-950/60 via-purple-950/50 to-indigo-950/40 border border-sky-500/30 shadow-xl shadow-sky-500/10'
                    : isActive
                    ? 'bg-white/10 text-white font-semibold shadow-md border border-white/15'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
              >
                {conv.type === 'group' ? (
                  <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 shrink-0 shadow-md">
                    <Users className="w-5 h-5" />
                  </div>
                ) : (
                  <div className="relative shrink-0">
                    <Avatar
                      name={otherUser?.displayName || 'User'}
                      color={otherUser?.avatarColor}
                      avatarUrl={otherUser?.avatarUrl}
                      size="md"
                    />
                    <div
                      className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full ring-2 ring-[#13141b] ${
                        otherUser?.status === 'online'
                          ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]'
                          : otherUser?.status === 'idle'
                          ? 'bg-amber-500'
                          : otherUser?.status === 'dnd'
                          ? 'bg-rose-500'
                          : 'bg-slate-500'
                      }`}
                    />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="text-xs font-bold truncate text-white">{title}</span>
                      <span className="text-[10px] bg-sky-500/15 text-sky-300 font-mono px-1.5 py-0.5 rounded-md border border-sky-400/30 shrink-0">
                        {tag}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono shrink-0">
                      {idx === 0 ? '15d' : formatTimeAgo(conv.updatedAt || conv.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[11px] text-slate-400 truncate pr-2">
                      {conv.lastMessageSnippet || conv.lastMessage || 'Encrypted transmission ready'}
                    </span>
                    {conv.unreadCount && conv.unreadCount > 0 ? (
                      <span className="bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 shadow-md shadow-sky-500/30">
                        {conv.unreadCount}
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Sticky Bottom User Dock with Futuristic Glassmorphic Glow & Banner Art */}
      <div className="h-16 px-3 bg-[#0d0e12] border-t border-white/10 flex items-center justify-between shrink-0 relative overflow-hidden z-10">
        {/* Holographic aurora banner background */}
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-gradient-to-r from-sky-600 via-indigo-600 to-purple-600 bg-cover mix-blend-screen" />

        <button
          onClick={() => setStatusMenuOpen(!statusMenuOpen)}
          className="flex items-center gap-2.5 min-w-0 hover:bg-white/5 p-1.5 rounded-2xl transition-all flex-1 text-left cursor-pointer group relative z-10"
          title="Change status or settings"
          aria-label="User dock"
        >
          <div className="relative shrink-0">
            <Avatar
              name={currentUser.displayName}
              color={currentUser.avatarColor}
              avatarUrl={currentUser.avatarUrl}
              size="md"
            />
            <div
              className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full ring-2 ring-[#0d0e12] ${
                currentUser.status === 'online'
                  ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]'
                  : currentUser.status === 'idle'
                  ? 'bg-amber-500'
                  : currentUser.status === 'dnd'
                  ? 'bg-rose-500'
                  : 'bg-slate-500'
              }`}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold text-white truncate group-hover:underline flex items-center gap-1">
              <span>{currentUser.username ? `@${currentUser.username}` : currentUser.displayName}</span>
              <span className="text-[10px] text-sky-400">▼</span>
            </div>
            <div className="text-[10px] text-sky-300 truncate capitalize font-mono">
              {currentUser.status} · Secure
            </div>
          </div>
        </button>

        {/* Status selector popup menu */}
        {statusMenuOpen && (
          <div className="absolute bottom-20 left-3 w-52 bg-[#161821] border border-white/15 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 backdrop-blur-2xl">
            <div className="text-[10px] font-extrabold uppercase text-sky-400 px-2 py-1 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />
              <span>Presence Status</span>
            </div>
            {(['online', 'idle', 'dnd', 'offline'] as UserStatus[]).map((st) => (
              <button
                key={st}
                onClick={() => {
                  updatePresence(st);
                  setStatusMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs capitalize text-left transition-all cursor-pointer ${
                  currentUser.status === st ? 'bg-sky-500/20 text-white font-bold border border-sky-500/30' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span
                  className={`w-3 h-3 rounded-full ${
                    st === 'online'
                      ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.8)]'
                      : st === 'idle'
                      ? 'bg-amber-500'
                      : st === 'dnd'
                      ? 'bg-rose-500'
                      : 'bg-slate-500'
                  }`}
                />
                <span>{st === 'dnd' ? 'Do Not Disturb' : st}</span>
              </button>
            ))}
            <div className="my-1.5 border-t border-white/10" />
            <button
              onClick={() => {
                setStatusMenuOpen(false);
                setIsSettingsOpen(true);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-left text-slate-300 hover:bg-white/5 hover:text-white cursor-pointer font-medium"
            >
              <Settings className="w-3.5 h-3.5 text-sky-400" />
              <span>User Settings</span>
            </button>
          </div>
        )}

        <div className="flex items-center gap-1 relative z-10">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-10 h-10 globe-sphere bg-black/50 flex items-center justify-center text-white transition-all cursor-pointer relative shadow-lg border border-white/15"
            title="Notifications"
            aria-label="Notifications"
          >
            <div className="globe-icon-depth">
              <Bell className="w-4 h-4 text-sky-400" />
            </div>
            {unreadNotificationCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping z-20" />
            )}
            {unreadNotificationCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-rose-500 z-20" />
            )}
          </button>
        </div>
      </div>

      {/* New Conversation / Add Friends Modal */}
      {newChatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-[#161821] border border-white/15 rounded-3xl shadow-2xl p-6 flex flex-col gap-4 animate-in zoom-in-95 backdrop-blur-2xl">
            <div>
              <h3 className="text-base font-extrabold text-white tracking-tight flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-400" />
                <span>Secure Direct Transmission</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">Select registered members to initiate a secure connection.</p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-400" />
              <input
                type="text"
                placeholder="Search registered users by @username or name..."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                className="w-full bg-[#0d0e12] border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="max-h-56 overflow-y-auto flex flex-col gap-2 custom-scrollbar pr-1">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((u) => {
                  const isSelected = selectedUserIds.includes(u.id);
                  return (
                    <button
                      key={u.id}
                      onClick={() => {
                        if (isSelected) {
                          setSelectedUserIds((prev) => prev.filter((id) => id !== u.id));
                        } else {
                          setSelectedUserIds((prev) => [...prev, u.id]);
                        }
                      }}
                      className={`flex items-center justify-between p-2.5 rounded-2xl transition-all cursor-pointer ${
                        isSelected ? 'bg-sky-500/25 border border-sky-500/50 text-white shadow-lg shadow-sky-500/20' : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Avatar name={u.displayName} color={u.avatarColor} avatarUrl={u.avatarUrl} size="sm" />
                        <div className="text-left">
                          <div className="text-xs font-bold text-white">{u.displayName}</div>
                          <div className="text-[10px] text-sky-300 font-mono">@{u.username}</div>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-lg border flex items-center justify-center text-xs font-bold ${isSelected ? 'bg-sky-500 border-sky-400 text-white shadow-md' : 'border-white/20 bg-white/5'}`}>
                        {isSelected ? '✓' : ''}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="p-8 text-center text-slate-400 text-xs">No registered accounts found matching search.</div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/10">
              <button
                onClick={() => setNewChatModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={selectedUserIds.length === 0}
                onClick={handleStartChat}
                className="px-5 py-2 text-xs font-bold bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-sky-500/25 transition-all"
              >
                Initialize Chat
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
