import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  ChevronDown,
  Hash,
  Megaphone,
  Volume2,
  Video,
  MessagesSquare,
  Image as ImageIcon,
  Lock,
  Plus,
  Settings,
  UserPlus,
  LogOut,
  Mic,
  MicOff,
  Headphones,
  PhoneOff,
  Radio,
} from 'lucide-react';
import { Avatar } from '../common/Avatar.tsx';
import { Channel } from '../../types/index.ts';

export const ChannelSidebar: React.FC = () => {
  const {
    currentCommunity,
    currentChannelId,
    setCurrentChannelId,
    activeVoiceChannelId,
    joinVoiceChannel,
    leaveVoiceChannel,
    voiceParticipants,
    isMuted,
    toggleMute,
    isDeafened,
    toggleDeafen,
    currentUser,
    userHasPermission,
    setIsServerSettingsOpen,
    setIsInviteModalOpen,
    setIsCreateChannelOpen,
    setActiveCreateChannelCategoryId,
    setIsSettingsOpen,
    leaveCommunity,
    setMobileSidebarOpen,
  } = useApp();

  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  if (!currentCommunity) return null;

  const toggleCategory = (catId: string) => {
    setCollapsedCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const getChannelIcon = (type: Channel['type'], isPrivate?: boolean) => {
    if (isPrivate) return <Lock className="w-4 h-4 text-slate-400 shrink-0" />;
    switch (type) {
      case 'announcement':
        return <Megaphone className="w-4 h-4 text-amber-400 shrink-0" />;
      case 'voice':
        return <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'video':
        return <Video className="w-4 h-4 text-indigo-400 shrink-0" />;
      case 'forum':
        return <MessagesSquare className="w-4 h-4 text-cyan-400 shrink-0" />;
      case 'media':
        return <ImageIcon className="w-4 h-4 text-pink-400 shrink-0" />;
      default:
        return <Hash className="w-4 h-4 text-slate-400 shrink-0" />;
    }
  };

  const canManageChannels = userHasPermission('manageChannels');
  const canManageCommunity = userHasPermission('manageCommunity');

  return (
    <aside
      className="w-60 h-screen bg-[#0d121c] border-r border-white/5 flex flex-col shrink-0 select-none z-20"
      aria-label="Channel Sidebar"
    >
      {/* Community Header with Dropdown */}
      <div className="relative border-b border-white/5">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="w-full h-12 px-4 flex items-center justify-between font-bold text-sm text-white hover:bg-white/5 transition-colors tracking-tight text-left"
          aria-expanded={menuOpen}
        >
          <span className="truncate">{currentCommunity.name}</span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              menuOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Community Dropdown Menu */}
        {menuOpen && (
          <div className="absolute top-13 left-2 right-2 bg-slate-900 border border-white/10 rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 backdrop-blur-xl flex flex-col gap-0.5">
            <button
              onClick={() => {
                setIsInviteModalOpen(true);
                setMenuOpen(false);
              }}
              className="flex items-center justify-between w-full px-3 py-2 text-xs font-medium text-indigo-300 hover:bg-indigo-600 hover:text-white rounded-lg transition-colors"
            >
              <span>Invite People</span>
              <UserPlus className="w-4 h-4" />
            </button>

            {canManageCommunity && (
              <button
                onClick={() => {
                  setIsServerSettingsOpen(true);
                  setMenuOpen(false);
                }}
                className="flex items-center justify-between w-full px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white rounded-lg transition-colors"
              >
                <span>Server Settings</span>
                <Settings className="w-4 h-4" />
              </button>
            )}

            {canManageChannels && (
              <button
                onClick={() => {
                  setActiveCreateChannelCategoryId(null);
                  setIsCreateChannelOpen(true);
                  setMenuOpen(false);
                }}
                className="flex items-center justify-between w-full px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white rounded-lg transition-colors"
              >
                <span>Create Channel</span>
                <Plus className="w-4 h-4" />
              </button>
            )}

            <div className="h-[1px] bg-white/10 my-1" />

            <button
              onClick={() => {
                leaveCommunity(currentCommunity.id);
                setMenuOpen(false);
              }}
              className="flex items-center justify-between w-full px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-600 hover:text-white rounded-lg transition-colors"
            >
              <span>Leave Server</span>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Channel Categories & Channels List */}
      <div className="flex-1 overflow-y-auto px-2 py-3 flex flex-col gap-4 custom-scrollbar">
        {currentCommunity.categories.map((category) => {
          const categoryChannels = currentCommunity.channels.filter(
            (ch) => ch.categoryId === category.id
          );
          const isCollapsed = collapsedCategories[category.id];

          return (
            <div key={category.id} className="flex flex-col gap-0.5">
              {/* Category Header */}
              <div className="flex items-center justify-between px-2 py-1 text-[11px] font-bold text-slate-400 tracking-wider uppercase group">
                <button
                  onClick={() => toggleCategory(category.id)}
                  className="flex items-center gap-1 hover:text-slate-200 transition-colors"
                >
                  <ChevronDown
                    className={`w-3 h-3 transition-transform ${isCollapsed ? '-rotate-90' : ''}`}
                  />
                  <span>{category.name}</span>
                </button>

                {canManageChannels && (
                  <button
                    onClick={() => {
                      setActiveCreateChannelCategoryId(category.id);
                      setIsCreateChannelOpen(true);
                    }}
                    className="opacity-0 group-hover:opacity-100 hover:text-white p-0.5 rounded transition-opacity"
                    title="Create Channel in Category"
                    aria-label={`Create Channel in ${category.name}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Channels */}
              {!isCollapsed &&
                categoryChannels.map((channel) => {
                  const isActive = currentChannelId === channel.id;
                  const isVoiceType = channel.type === 'voice' || channel.type === 'video';
                  const isCurrentVoice = activeVoiceChannelId === channel.id;

                  return (
                    <div key={channel.id} className="flex flex-col">
                      <button
                        onClick={() => {
                          if (isVoiceType) {
                            joinVoiceChannel(channel.id);
                          }
                          setCurrentChannelId(channel.id);
                          setMobileSidebarOpen(false);
                        }}
                        className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-slate-800 text-white shadow-sm'
                            : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {getChannelIcon(channel.type, channel.isPrivate)}
                          <span className="truncate">{channel.name}</span>
                        </div>

                        {channel.pinnedMessageIds && channel.pinnedMessageIds.length > 0 && (
                          <span className="text-[10px] text-slate-400 opacity-60 group-hover:opacity-100">
                            📌
                          </span>
                        )}
                      </button>

                      {/* Connected participants list under voice channel */}
                      {isVoiceType && isCurrentVoice && voiceParticipants.length > 0 && (
                        <div className="pl-6 pr-2 py-1 flex flex-col gap-1">
                          {voiceParticipants.map((p) => (
                            <div
                              key={p.userId}
                              className="flex items-center gap-2 py-0.5 text-xs text-slate-300"
                            >
                              <div className="relative">
                                <Avatar
                                  name={p.userName}
                                  color={p.userColor}
                                  size="xs"
                                  className={p.isSpeaking ? 'ring-2 ring-emerald-400' : ''}
                                />
                              </div>
                              <span className="truncate flex-1 text-[11px] font-normal">{p.userName}</span>
                              {p.isMuted && <MicOff className="w-3 h-3 text-rose-400 shrink-0" />}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          );
        })}
      </div>

      {/* Active Voice Room Status Bar (if in Voice) */}
      {activeVoiceChannelId && (
        <div className="px-3 py-2.5 bg-emerald-950/40 border-t border-emerald-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                Voice Connected
              </div>
              <div className="text-[10px] text-emerald-400/80 truncate">Low Latency · 48kHz</div>
            </div>
          </div>
          <button
            onClick={leaveVoiceChannel}
            className="p-1.5 rounded-lg bg-rose-600/20 text-rose-300 hover:bg-rose-600 hover:text-white transition-colors"
            title="Disconnect Voice"
            aria-label="Disconnect Voice"
          >
            <PhoneOff className="w-4 h-4" />
          </button>
        </div>
      )}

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
            title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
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
    </aside>
  );
};
