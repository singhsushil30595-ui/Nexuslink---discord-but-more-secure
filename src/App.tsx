import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { ServerRail } from './components/layout/ServerRail.tsx';
import { ChannelSidebar } from './components/layout/ChannelSidebar.tsx';
import { DirectMessageSidebar } from './components/layout/DirectMessageSidebar.tsx';
import { TopHeader } from './components/layout/TopHeader.tsx';
import { MemberList } from './components/layout/MemberList.tsx';
import { MessageList } from './components/chat/MessageList.tsx';
import { MessageInput } from './components/chat/MessageInput.tsx';
import { ForumView } from './components/chat/ForumView.tsx';
import { VoiceRoom } from './components/voice/VoiceRoom.tsx';
import { PinnedMessagesModal } from './components/chat/PinnedMessagesModal.tsx';
import { UserSettingsModal } from './components/modals/UserSettingsModal.tsx';
import { ServerSettingsModal } from './components/modals/ServerSettingsModal.tsx';
import { CreateChannelModal } from './components/modals/CreateChannelModal.tsx';
import { CreateCommunityModal } from './components/modals/CreateCommunityModal.tsx';
import { InviteModal } from './components/modals/InviteModal.tsx';
import { UserProfileModal } from './components/modals/UserProfileModal.tsx';
import { FindFriendsModal } from './components/modals/FindFriendsModal.tsx';
import { CloudSqlDashboardModal } from './components/modals/CloudSqlDashboardModal.tsx';
import { CommunityDiscovery } from './components/discovery/CommunityDiscovery.tsx';
import { ToastContainer } from './components/common/ToastContainer.tsx';
import { SplashScreen } from './components/auth/SplashScreen.tsx';
import { WelcomeScreen } from './components/auth/WelcomeScreen.tsx';
import { AuthModal } from './components/auth/AuthModal.tsx';
import { ProfileSetupModal } from './components/auth/ProfileSetupModal.tsx';
import { HomeScreen } from './components/home/HomeScreen.tsx';
import { BottomNavigation } from './components/layout/BottomNavigation.tsx';
import { OtpNotificationBanner } from './components/common/OtpNotificationBanner.tsx';
import type { MessageReply, User } from './types/index.ts';

const AppShell: React.FC = () => {
  const {
    currentCommunity,
    currentChannel,
    currentConversationId,
    activeVoiceChannelId,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    settings,
    joinCommunityByInvite,
    isAuthenticated,
    isAuthChecking,
    activeTab,
    loginUser,
    registerUser,
  } = useApp();

  const [showSplash, setShowSplash] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [isProfileSetupOpen, setIsProfileSetupOpen] = useState(false);
  const [newUserDraft, setNewUserDraft] = useState<User | null>(null);
  const [replyingTo, setReplyingTo] = useState<MessageReply | null>(null);

  // Check URL parameters for invites on initial mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const inviteParam = params.get('invite');
    if (inviteParam) {
      joinCommunityByInvite(inviteParam);
    }
  }, [joinCommunityByInvite]);

  // Apply theme class to root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-dark', 'theme-midnight', 'theme-light', 'dark');
    if (settings.theme === 'midnight') {
      root.classList.add('theme-midnight', 'dark');
      document.body.style.backgroundColor = '#000000';
    } else if (settings.theme === 'light') {
      root.classList.add('theme-light');
      document.body.style.backgroundColor = '#ffffff';
    } else {
      root.classList.add('theme-dark', 'dark');
      document.body.style.backgroundColor = '#313338';
    }
  }, [settings.theme]);

  // Handle first splash screen finish
  const handleSplashFinish = () => {
    setShowSplash(false);
  };

  // If splash is showing, render Splash Screen
  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  // If restoring persistent cloud session from Firebase Auth / Firestore
  if (isAuthChecking) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors">
        <div className="relative flex items-center justify-center mb-4">
          <div className="w-16 h-16 water-bubble flex items-center justify-center shadow-lg shadow-sky-500/25 animate-pulse">
            <span className="text-2xl font-black tracking-tighter text-white">PG</span>
          </div>
        </div>
        <p className="text-sm font-semibold text-slate-300 tracking-wide animate-pulse">
          Restoring secure PulseGrid session...
        </p>
      </div>
    );
  }

  // If unauthenticated, show Welcome & Authentication Experience
  if (!isAuthenticated) {
    return (
      <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-hidden flex flex-col transition-colors">
        <OtpNotificationBanner />
        <WelcomeScreen
          onCreateAccount={() => {
            setAuthMode('register');
            setIsAuthModalOpen(true);
          }}
          onLogIn={() => {
            setAuthMode('login');
            setIsAuthModalOpen(true);
          }}
          onExplorePublic={() => {
            // Allow instant guest exploration if user clicks Explore
            registerUser('explorer', 'PulseGrid Guest', 'guest@pulsegrid.net');
          }}
        />

        <AuthModal
          isOpen={isAuthModalOpen}
          initialMode={authMode}
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={(user, isNewUser) => {
            setIsAuthModalOpen(false);
            if (isNewUser) {
              setNewUserDraft(user);
              setIsProfileSetupOpen(true);
            } else {
              loginUser(user);
            }
          }}
        />

        {newUserDraft && (
          <ProfileSetupModal
            userDraft={newUserDraft}
            onComplete={(completedUser) => {
              setIsProfileSetupOpen(false);
              setNewUserDraft(null);
              loginUser(completedUser);
            }}
          />
        )}

        <ToastContainer />
      </div>
    );
  }

  const isVoiceActiveInCurrentChannel =
    Boolean(currentChannel && (currentChannel.type === 'voice' || currentChannel.type === 'video') && activeVoiceChannelId === currentChannel.id);

  const isForumChannel = currentChannel?.type === 'forum';

  // Determine whether to display the modern Home Screen
  const shouldShowHomeScreen = !currentCommunity && !currentConversationId && activeTab === 'home';

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden font-sans text-[var(--text-primary)] bg-[var(--bg-canvas)] select-none relative transition-colors">
      {/* Real Video Background: Flowing yellow, pink, and bluish aurora */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed inset-0 w-full h-full object-cover pointer-events-none z-[-1] opacity-45 mix-blend-screen"
      >
        <source src="https://assets.mixkit.co/videos/preview/mixkit-colorful-aurora-borealis-in-the-sky-42862-large.mp4" type="video/mp4" />
      </video>

      {/* Global simulated SMS verification banner */}
      <OtpNotificationBanner />

      {/* Main App Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Navigation Container: Desktop side-by-side; Mobile slide-out drawer */}
        <div
          className={`md:flex h-full shrink-0 z-40 transition-transform duration-200 ${
            mobileSidebarOpen
              ? 'flex fixed inset-y-0 left-0 shadow-2xl'
              : 'hidden md:flex'
          }`}
        >
          <ServerRail />
          <div className="h-full">
            {currentCommunity ? <ChannelSidebar /> : <DirectMessageSidebar />}
          </div>
        </div>

        {/* Mobile Drawer Backdrop */}
        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 bg-black/70 z-30 md:hidden backdrop-blur-xs animate-in fade-in"
          />
        )}

        {/* Central Stage Area */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          {/* Top Header Bar */}
          <TopHeader />

          {/* Content Body */}
          <div className="flex-1 flex overflow-hidden">
            <main className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden bg-[var(--bg-canvas)]">
              {shouldShowHomeScreen ? (
                <HomeScreen />
              ) : isVoiceActiveInCurrentChannel ? (
                <VoiceRoom />
              ) : isForumChannel ? (
                <ForumView />
              ) : currentChannel || currentConversationId ? (
                <>
                  <MessageList onReply={(reply) => setReplyingTo(reply)} />
                  <MessageInput
                    replyingTo={replyingTo}
                    onCancelReply={() => setReplyingTo(null)}
                    channelName={currentChannel?.name || ''}
                  />
                </>
              ) : (
                <HomeScreen />
              )}
            </main>

            {/* Right Contextual Member List (When in community) */}
            {currentCommunity && !isVoiceActiveInCurrentChannel && <MemberList />}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNavigation />

      {/* Modals & Dialogs */}
      <UserSettingsModal />
      <ServerSettingsModal />
      <CreateChannelModal />
      <CreateCommunityModal />
      <InviteModal />
      <UserProfileModal />
      <FindFriendsModal />
      <CloudSqlDashboardModal />
      <PinnedMessagesModal />
      <CommunityDiscovery />
      <ToastContainer />

      {/* Additional Auth / Profile setup modals when invoked from settings */}
      {newUserDraft && (
        <ProfileSetupModal
          userDraft={newUserDraft}
          onComplete={(completedUser) => {
            setIsProfileSetupOpen(false);
            setNewUserDraft(null);
            loginUser(completedUser);
          }}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
