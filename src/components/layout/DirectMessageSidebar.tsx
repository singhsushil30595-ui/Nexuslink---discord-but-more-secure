import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { Plus, Users, Settings, Mic, MicOff, Headphones, UserPlus, Search, MessageSquarePlus, Smartphone, Download } from 'lucide-react';
import { Avatar } from '../common/Avatar.tsx';

export const DirectMessageSidebar: React.FC = () => {
  const {
    conversations,
    currentConversationId,
    setCurrentConversationId,
    allUsers,
    currentUser,
    startDirectMessage,
    createGroupDM,
    isMuted,
    toggleMute,
    isDeafened,
    toggleDeafen,
    setIsSettingsOpen,
    setIsFindFriendsOpen,
    setIsDownloadApkOpen,
    setMobileSidebarOpen,
  } = useApp();

  const [newChatModalOpen, setNewChatModalOpen] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');

  // Only real, genuine registered users in the database excluding self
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
      createGroupDM(selectedUserIds, groupName.trim() || 'New Group Chat');
    }
    setSelectedUserIds([]);
    setGroupName('');
    setUserSearchQuery('');
    setNewChatModalOpen(false);
  };

  return (
    <aside
      className="w-60 h-screen bg-[#0d121c] border-r border-white/5 flex flex-col shrink-0 select-none z-20"
      aria-label="Direct Messages Sidebar"
    >
      {/* Header */}
      <div className="h-12 px-4 border-b border-white/5 flex items-center justify-between font-bold text-sm text-white">
        <span>Direct Messages</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsFindFriendsOpen(true)}
            className="p-1 rounded-md text-indigo-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Find Friends from Contacts"
            aria-label="Find Friends from Contacts"
          >
            <UserPlus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setNewChatModalOpen(true)}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Start a Conversation or Group"
            aria-label="Create Direct Message"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Prominent Find Friends & APK action banners */}
      <div className="px-2 pt-2.5 pb-1 flex flex-col gap-1.5">
        <button
          onClick={() => setIsFindFriendsOpen(true)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600/25 to-purple-600/25 hover:from-indigo-600/35 hover:to-purple-600/35 border border-indigo-500/30 text-indigo-200 text-xs font-semibold transition-all hover:scale-[1.01] shadow-sm"
        >
          <div className="flex items-center gap-2">
            <UserPlus className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span>Find Friends</span>
          </div>
          <span className="text-[10px] bg-indigo-500/30 text-indigo-300 font-bold px-1.5 py-0.2 rounded-full">
            Contacts
          </span>
        </button>

        <button
          onClick={() => setIsDownloadApkOpen(true)}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 text-xs font-medium transition-all"
        >
          <div className="flex items-center gap-2">
            <Smartphone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Download APK</span>
          </div>
          <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded-full">
            v2.1.0
          </span>
        </button>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto px-2 py-2 flex flex-col gap-1 custom-scrollbar">
        {conversations.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-slate-400 gap-3 my-auto">
            <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-white/5 flex items-center justify-center text-slate-400">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">No conversations yet</div>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                Connect with people you know from your device contacts or search registered users.
              </p>
            </div>
            <div className="flex flex-col gap-1.5 w-full pt-1">
              <button
                onClick={() => setIsFindFriendsOpen(true)}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors shadow-sm"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Find Friends</span>
              </button>
              <button
                onClick={() => setNewChatModalOpen(true)}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>Start a Conversation</span>
              </button>
            </div>
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = currentConversationId === conv.id;
            const otherParticipantId = conv.participantIds.find((id) => id !== currentUser.id);
            const otherUser = allUsers.find((u) => u.id === otherParticipantId);

            const title = conv.type === 'group' ? conv.name || 'Group Chat' : otherUser?.displayName || 'User';

            return (
              <button
                key={conv.id}
                onClick={() => {
                  setCurrentConversationId(conv.id);
                  setMobileSidebarOpen(false);
                }}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors relative group ${
                  isActive
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                {conv.type === 'group' ? (
                  <div className="w-9 h-9 rounded-full bg-indigo-600/30 border border-indigo-500/30 flex items-center justify-center text-indigo-300 shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                ) : (
                  <Avatar
                    name={otherUser?.displayName || 'User'}
                    color={otherUser?.avatarColor}
                    status={otherUser?.status}
                    size="sm"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold truncate text-white">{title}</span>
                    {conv.unreadCount && conv.unreadCount > 0 ? (
                      <span className="bg-indigo-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                        {conv.unreadCount}
                      </span>
                    ) : null}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">
                    {conv.lastMessageSnippet || 'No messages yet'}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* User Status Bar at Bottom */}
      <div className="h-14 px-3 bg-[#0a0e17] border-t border-white/5 flex items-center justify-between shrink-0">
        <button
          onClick={() => setIsSettingsOpen(true)}
          className="flex items-center gap-2.5 min-w-0 hover:bg-white/5 p-1 rounded-lg transition-colors flex-1 text-left"
          title="Open User Settings"
          aria-label="Open User Settings"
        >
          <Avatar
            name={currentUser.displayName}
            color={currentUser.avatarColor}
            status={currentUser.status}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-white truncate">{currentUser.displayName}</div>
            <div className="text-[10px] text-slate-400 truncate">
              {currentUser.customStatus || `@${currentUser.username}`}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-0.5 text-slate-400">
          <button
            onClick={toggleMute}
            className={`p-1.5 rounded-md hover:bg-white/10 transition-colors ${
              isMuted ? 'text-rose-400 bg-rose-500/10' : 'hover:text-white'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <button
            onClick={toggleDeafen}
            className={`p-1.5 rounded-md hover:bg-white/10 transition-colors ${
              isDeafened ? 'text-rose-400 bg-rose-500/10' : 'hover:text-white'
            }`}
            title={isDeafened ? 'Undeafen' : 'Deafen'}
            aria-label={isDeafened ? 'Undeafen' : 'Deafen'}
          >
            <Headphones className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-1.5 rounded-md hover:bg-white/10 hover:text-white transition-colors"
            title="User Settings"
            aria-label="User Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Start Conversation / Select Registered Users Modal */}
      {newChatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl shadow-2xl p-5 flex flex-col gap-4 animate-in zoom-in-95">
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Start a Conversation</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Select registered users for a 1:1 message or group chat.
              </p>
            </div>

            {/* Registered User Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search registered users by @username or name..."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {selectedUserIds.length > 1 && (
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Group Name</label>
                <input
                  type="text"
                  placeholder="e.g. Project Discussion Group"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            {/* Users list */}
            <div className="max-h-56 overflow-y-auto flex flex-col gap-1.5 custom-scrollbar pr-1">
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
                      className={`flex items-center justify-between p-2 rounded-xl transition-colors ${
                        isSelected
                          ? 'bg-indigo-600/30 border border-indigo-500/50 text-white'
                          : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Avatar name={u.displayName} color={u.avatarColor} status={u.status} size="sm" />
                        <div className="text-left">
                          <div className="text-xs font-semibold">{u.displayName}</div>
                          <div className="text-[10px] text-slate-400">@{u.username}</div>
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded border flex items-center justify-center text-xs ${
                          isSelected ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-500'
                        }`}
                      >
                        {isSelected ? '✓' : ''}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="p-6 rounded-xl bg-slate-800/40 text-center flex flex-col items-center gap-2">
                  <Users className="w-8 h-8 text-slate-500" />
                  <div className="text-xs font-semibold text-white">No other registered accounts found</div>
                  <p className="text-[11px] text-slate-400 max-w-xs">
                    {otherUsers.length === 0
                      ? 'No other users have registered on this instance yet. Use Find Friends to discover contacts!'
                      : 'No registered user matches your search term.'}
                  </p>
                  <button
                    onClick={() => {
                      setNewChatModalOpen(false);
                      setIsFindFriendsOpen(true);
                    }}
                    className="mt-1 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Find Friends from Contacts</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                onClick={() => {
                  setNewChatModalOpen(false);
                  setSelectedUserIds([]);
                  setUserSearchQuery('');
                }}
                className="px-3 py-2 text-xs font-medium text-slate-400 hover:text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={selectedUserIds.length === 0}
                onClick={handleStartChat}
                className="px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {selectedUserIds.length > 1 ? 'Create Group DM' : 'Start Conversation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
