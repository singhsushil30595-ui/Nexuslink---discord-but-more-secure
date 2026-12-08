import React from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  Home,
  MessageSquare,
  Users,
  Bell,
  User,
} from 'lucide-react';

export const BottomNavigation: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    unreadNotificationCount,
    currentUser,
    setCurrentCommunityId,
    setCurrentConversationId,
    setCurrentChannelId,
    setMobileSidebarOpen,
    setIsSettingsOpen,
  } = useApp();

  const handleTabClick = (tab: 'home' | 'messages' | 'communities' | 'notifications' | 'settings') => {
    if (setActiveTab) setActiveTab(tab);

    if (tab === 'home') {
      setCurrentCommunityId(null);
      setCurrentConversationId(null);
      setCurrentChannelId(null);
    } else if (tab === 'messages') {
      setCurrentCommunityId(null);
      setMobileSidebarOpen(true);
    } else if (tab === 'communities') {
      setCurrentConversationId(null);
      setMobileSidebarOpen(true);
    } else if (tab === 'settings') {
      setIsSettingsOpen(true);
    }
  };

  return (
    <nav className="md:hidden h-20 bg-[var(--bg-sidebar)] border-t border-[var(--border-subtle)] flex items-center justify-around px-3 z-30 shrink-0 pb-safe shadow-xl backdrop-blur-xl">
      {/* Tab: Home */}
      <button
        onClick={() => handleTabClick('home')}
        className={`w-12 h-12 flex flex-col items-center justify-center water-bubble cursor-pointer ${
          activeTab === 'home' ? 'water-bubble-active ring-2 ring-white/60 scale-105' : 'opacity-85 hover:opacity-100'
        }`}
        title="Home"
        aria-label="Home"
      >
        <Home className="w-5 h-5 text-white drop-shadow-md" />
      </button>

      {/* Tab: DMs */}
      <button
        onClick={() => handleTabClick('messages')}
        className={`w-12 h-12 flex flex-col items-center justify-center water-bubble cursor-pointer ${
          activeTab === 'messages' ? 'water-bubble-active ring-2 ring-white/60 scale-105' : 'opacity-85 hover:opacity-100'
        }`}
        title="Direct Messages"
        aria-label="Direct Messages"
      >
        <MessageSquare className="w-5 h-5 text-white drop-shadow-md" />
      </button>

      {/* Tab: Communities */}
      <button
        onClick={() => handleTabClick('communities')}
        className={`w-12 h-12 flex flex-col items-center justify-center water-bubble cursor-pointer ${
          activeTab === 'communities' ? 'water-bubble-active ring-2 ring-white/60 scale-105' : 'opacity-85 hover:opacity-100'
        }`}
        title="Servers"
        aria-label="Servers"
      >
        <Users className="w-5 h-5 text-white drop-shadow-md" />
      </button>

      {/* Tab: Notifications */}
      <button
        onClick={() => handleTabClick('notifications')}
        className={`w-12 h-12 flex flex-col items-center justify-center water-bubble relative cursor-pointer ${
          activeTab === 'notifications' ? 'water-bubble-active ring-2 ring-white/60 scale-105' : 'opacity-85 hover:opacity-100'
        }`}
        title="Alerts"
        aria-label="Alerts"
      >
        <Bell className="w-5 h-5 text-white drop-shadow-md" />
        {unreadNotificationCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white shadow-sm" />
        )}
      </button>

      {/* Tab: You / Settings */}
      <button
        onClick={() => handleTabClick('settings')}
        className={`w-12 h-12 flex flex-col items-center justify-center water-bubble cursor-pointer ${
          activeTab === 'settings' ? 'water-bubble-active ring-2 ring-white/60 scale-105' : 'opacity-85 hover:opacity-100'
        }`}
        title="You"
        aria-label="User Settings"
      >
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white border border-white/60 shadow-sm"
          style={{ backgroundColor: currentUser?.avatarColor || '#0284c7' }}
        >
          {(currentUser?.displayName || 'U').slice(0, 1).toUpperCase()}
        </div>
      </button>
    </nav>
  );
};
