import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { PWAInstallButton } from '../common/PWAInstallButton.tsx';
import { GlobalCommunitySearch } from './GlobalCommunitySearch.tsx';
import {
  Hash,
  Volume2,
  Video,
  MessagesSquare,
  Megaphone,
  Image as ImageIcon,
  Pin,
  Search,
  Users,
  Menu,
  Bell,
  BellOff,
  AtSign,
  UserPlus,
  Download,
  Database,
  Sun,
  Moon,
} from 'lucide-react';

export const TopHeader: React.FC = () => {
  const {
    currentCommunity,
    currentChannel,
    currentConversation,
    allUsers,
    currentUser,
    searchQuery,
    setSearchQuery,
    setIsPinnedModalOpen,
    setIsFindFriendsOpen,
    setIsDownloadApkOpen,
    setIsCloudSqlDashboardOpen,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    mobileMemberListOpen,
    setMobileMemberListOpen,
    activeMessages,
    settings,
    updateSettings,
  } = useApp();

  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);

  // Global Cmd+K / Ctrl+K shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsGlobalSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const otherParticipantId = currentConversation?.participantIds.find((id) => id !== currentUser.id);
  const otherUser = allUsers.find((u) => u.id === otherParticipantId);

  const getChannelIcon = () => {
    if (!currentChannel) return null;
    switch (currentChannel.type) {
      case 'announcement':
        return <Megaphone className="w-5 h-5 text-amber-400 shrink-0" />;
      case 'voice':
        return <Volume2 className="w-5 h-5 text-sky-400 shrink-0" />;
      case 'video':
        return <Video className="w-5 h-5 text-sky-400 shrink-0" />;
      case 'forum':
        return <MessagesSquare className="w-5 h-5 text-sky-300 shrink-0" />;
      case 'media':
        return <ImageIcon className="w-5 h-5 text-sky-300 shrink-0" />;
      default:
        return <Hash className="w-5 h-5 text-slate-400 shrink-0" />;
    }
  };

  const title = currentCommunity && currentChannel
    ? currentChannel.name
    : currentConversation?.type === 'group'
    ? currentConversation.name || 'Group Chat'
    : otherUser?.displayName || 'Direct Message';

  const subtitle = currentCommunity && currentChannel
    ? currentChannel.topic
    : currentConversation?.type === 'group'
    ? `${currentConversation.participantIds.length} members`
    : otherUser?.customStatus || `@${otherUser?.username || 'user'}`;

  const pinnedCount = activeMessages.filter((m) => m.isPinned).length;

  const cycleTheme = () => {
    if (settings.theme === 'dark') {
      updateSettings({ theme: 'midnight' });
    } else if (settings.theme === 'midnight') {
      updateSettings({ theme: 'light' });
    } else {
      updateSettings({ theme: 'dark' });
    }
  };

  return (
    <header className="h-12 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 flex items-center justify-between gap-4 shrink-0 z-10 transition-colors">
      {/* Left: Mobile hamburger & Channel Name / Topic */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="md:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/10 dark:hover:bg-white/10"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          {currentCommunity ? (
            getChannelIcon()
          ) : (
            <AtSign className="w-5 h-5 text-sky-400 shrink-0" />
          )}

          <h2 className="text-sm font-bold text-[var(--text-primary)] truncate tracking-tight">{title}</h2>

          {subtitle && (
            <div className="hidden lg:flex items-center gap-2 text-xs text-[var(--text-muted)] truncate border-l border-[var(--border-subtle)] pl-3">
              <span className="truncate max-w-md">{subtitle}</span>
            </div>
          )}
        </div>
      </div>

      {/* Right: Search, Pinned, Notifications, Member panel toggle */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Find Friends Button (prominent in Direct Messages mode) */}
        {!currentCommunity && (
          <button
            onClick={() => setIsFindFriendsOpen(true)}
            className="water-pill flex items-center gap-1.5 px-3 py-1 text-sky-300 dark:text-sky-200 text-xs font-semibold cursor-pointer"
            title="Find Friends from Contacts"
            aria-label="Find Friends from Contacts"
          >
            <UserPlus className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Find Friends</span>
          </button>
        )}

        {/* Download Android APK Button (Cute Water-Pill Button) */}
        <button
          onClick={() => setIsDownloadApkOpen(true)}
          className="water-pill flex items-center gap-1.5 px-3 py-1 text-white text-xs font-semibold cursor-pointer"
          title="Download PulseGrid Android APK"
          aria-label="Download Android APK"
        >
          <Download className="w-3.5 h-3.5 text-sky-300" />
          <span className="hidden sm:inline">Download APK</span>
        </button>

        {/* Cloud SQL Performance & Maintenance Button (Cute Water-Pill Button) */}
        <button
          onClick={() => setIsCloudSqlDashboardOpen(true)}
          className="water-pill flex items-center gap-1.5 px-3 py-1 text-white text-xs font-semibold cursor-pointer"
          title="Cloud SQL Database Performance & Maintenance"
          aria-label="Cloud SQL Database"
        >
          <Database className="w-3.5 h-3.5 text-sky-300" />
          <span className="hidden md:inline">Cloud SQL</span>
        </button>

        {/* Quick Theme Switcher Button (Cute Water-Bubble) */}
        <button
          onClick={cycleTheme}
          className="water-bubble w-8 h-8 flex items-center justify-center cursor-pointer text-sky-200"
          title={`Theme: ${settings.theme === 'light' ? 'Clean White' : settings.theme === 'midnight' ? 'Midnight Black' : 'Discord Dark'} (Click to switch)`}
          aria-label="Switch Theme"
        >
          {settings.theme === 'light' ? (
            <Sun className="w-4 h-4 text-amber-300 fill-amber-300" />
          ) : (
            <Moon className="w-4 h-4 text-sky-200 fill-sky-200" />
          )}
        </button>

        {/* PWA Install App Button */}
        <PWAInstallButton />

        {/* Mobile Search Button */}
        <button
          onClick={() => setIsGlobalSearchOpen(true)}
          className="sm:hidden p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          title="Search messages, members, and channels"
          aria-label="Search"
        >
          <Search className="w-4 h-4 text-sky-400" />
        </button>

        {/* Global Community Search Bar Trigger (Cmd/Ctrl + K) - Sleek Discord Style */}
        <button
          onClick={() => setIsGlobalSearchOpen(true)}
          className="hidden sm:flex items-center justify-between gap-3 w-44 md:w-64 px-3 py-1.5 rounded-xl bg-[var(--bg-input)] hover:bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-all shadow-inner group cursor-pointer"
          title="Quick search messages, members, and channels (⌘K)"
        >
          <div className="flex items-center gap-2 truncate min-w-0">
            <Search className="w-3.5 h-3.5 text-sky-400 group-hover:scale-110 transition-transform shrink-0" />
            <span className="truncate text-[11px]">
              {currentCommunity ? `Search in ${currentCommunity.name}...` : 'Search PulseGrid...'}
            </span>
          </div>
          <kbd className="hidden md:inline-flex items-center text-[10px] font-mono font-semibold text-[var(--text-muted)] bg-[var(--bg-canvas)] px-1.5 py-0.5 rounded border border-[var(--border-subtle)] shrink-0">
            ⌘K
          </kbd>
        </button>

        {/* Pinned Messages Trigger */}
        <button
          onClick={() => setIsPinnedModalOpen(true)}
          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors relative"
          title="Pinned Messages"
          aria-label="View Pinned Messages"
        >
          <Pin className="w-4 h-4" />
          {pinnedCount > 0 && (
            <span className="water-dot absolute -top-1 -right-1 flex items-center justify-center text-[8px] font-bold text-white px-1">
              {pinnedCount}
            </span>
          )}
        </button>

        {/* Notification Sound Toggle */}
        <button
          onClick={() => updateSettings({ soundEffects: !settings.soundEffects })}
          className={`p-1.5 rounded-lg transition-colors ${
            settings.soundEffects ? 'text-sky-400 hover:text-sky-300' : 'text-slate-500 hover:text-slate-400'
          }`}
          title={settings.soundEffects ? 'Mute Notifications' : 'Unmute Notifications'}
          aria-label="Toggle notification sounds"
        >
          {settings.soundEffects ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
        </button>

        {/* Member List Toggle */}
        {currentCommunity && (
          <button
            onClick={() => setMobileMemberListOpen(!mobileMemberListOpen)}
            className={`p-1.5 rounded-lg transition-colors ${
              mobileMemberListOpen ? 'text-sky-400 bg-white/10' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-black/10 dark:hover:bg-white/10'
            }`}
            title="Toggle Member List"
            aria-label="Toggle Member List"
          >
            <Users className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Global Community Search Modal */}
      <GlobalCommunitySearch
        isOpen={isGlobalSearchOpen}
        onClose={() => setIsGlobalSearchOpen(false)}
      />
    </header>
  );
};
