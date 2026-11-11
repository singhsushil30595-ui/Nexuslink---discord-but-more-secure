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
    <nav className="md:hidden h-16 bg-[#090d16] border-t border-white/10 flex items-center justify-around px-2 z-30 shrink-0 pb-safe">
      {/* Tab: Home */}
      <button
        onClick={() => handleTabClick('home')}
        className={`flex flex-col items-center justify-center flex-1 py-1 gap-1 transition-all ${
          activeTab === 'home' ? 'text-violet-400 font-bold' : 'text-slate-400 hover:text-white'
        }`}
      >
        <Home className={`w-5 h-5 ${activeTab === 'home' ? 'stroke-[2.5]' : 'stroke-2'}`} />
        <span className="text-[10px] tracking-tight">Home</span>
      </button>

      {/* Tab: DMs */}
      <button
        onClick={() => handleTabClick('messages')}
        className={`flex flex-col items-center justify-center flex-1 py-1 gap-1 transition-all ${
          activeTab === 'messages' ? 'text-violet-400 font-bold' : 'text-slate-400 hover:text-white'
        }`}
      >
        <MessageSquare className={`w-5 h-5 ${activeTab === 'messages' ? 'stroke-[2.5]' : 'stroke-2'}`} />
        <span className="text-[10px] tracking-tight">DMs</span>
      </button>

      {/* Tab: Communities */}
      <button
        onClick={() => handleTabClick('communities')}
        className={`flex flex-col items-center justify-center flex-1 py-1 gap-1 transition-all ${
          activeTab === 'communities' ? 'text-violet-400 font-bold' : 'text-slate-400 hover:text-white'
        }`}
      >
        <Users className={`w-5 h-5 ${activeTab === 'communities' ? 'stroke-[2.5]' : 'stroke-2'}`} />
        <span className="text-[10px] tracking-tight">Servers</span>
      </button>

      {/* Tab: Notifications */}
      <button
        onClick={() => handleTabClick('notifications')}
        className={`flex flex-col items-center justify-center flex-1 py-1 gap-1 relative transition-all ${
          activeTab === 'notifications' ? 'text-violet-400 font-bold' : 'text-slate-400 hover:text-white'
        }`}
      >
        <div className="relative">
          <Bell className={`w-5 h-5 ${activeTab === 'notifications' ? 'stroke-[2.5]' : 'stroke-2'}`} />
          {unreadNotificationCount > 0 && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-violet-500 border border-[#090d16]" />
          )}
        </div>
        <span className="text-[10px] tracking-tight">Alerts</span>
      </button>

      {/* Tab: You / Settings */}
      <button
        onClick={() => handleTabClick('settings')}
        className={`flex flex-col items-center justify-center flex-1 py-1 gap-1 transition-all ${
          activeTab === 'settings' ? 'text-violet-400 font-bold' : 'text-slate-400 hover:text-white'
        }`}
      >
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white border border-white/20"
          style={{ backgroundColor: currentUser?.avatarColor || '#7c3aed' }}
        >
          {(currentUser?.displayName || 'U').slice(0, 1).toUpperCase()}
        </div>
        <span className="text-[10px] tracking-tight">You</span>
      </button>
    </nav>
  );
};
