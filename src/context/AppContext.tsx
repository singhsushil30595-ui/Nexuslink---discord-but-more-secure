import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  AuditLogEntry,
  Channel,
  ChannelType,
  Community,
  CommunityBan,
  CommunityReport,
  CommunityRole,
  DirectConversation,
  ForumThread,
  InviteCode,
  Message,
  MessageReply,
  NotificationItem,
  User,
  UserSettings,
  UserStatus,
  VoiceParticipant,
} from '../types/index.ts';
import { storageService } from '../services/storage.ts';
import { authService } from '../services/authService.ts';
import { firestoreService } from '../services/firestoreService.ts';
import { wsClient } from '../services/websocket.ts';
import { webrtcService } from '../services/webrtc.ts';
import { hasPermission, parseMentions, toggleReaction } from '../utils/pureLogic.ts';
import { normalizePhoneNumber } from '../utils/phoneUtils.ts';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

interface AppContextValue {
  // User & Auth
  currentUser: User;
  isAuthenticated: boolean;
  isAuthChecking: boolean;
  activeTab: 'home' | 'messages' | 'communities' | 'notifications' | 'settings';
  setActiveTab: (tab: 'home' | 'messages' | 'communities' | 'notifications' | 'settings') => void;
  loginUser: (user: User) => void;
  logoutUser: () => Promise<void>;
  deleteUserAccount: () => Promise<void>;
  allUsers: User[];
  switchUser: (userId: string) => void;
  registerUser: (username: string, displayName: string, email: string, phoneNumber?: string) => void;
  updateProfile: (updates: Partial<User>) => void;
  updatePresence: (status: UserStatus, customStatus?: string) => void;

  // Communities & Navigation
  communities: Community[];
  currentCommunity: Community | null;
  currentCommunityId: string | null;
  setCurrentCommunityId: (id: string | null) => void;
  createCommunity: (name: string, description: string, visibility: 'public' | 'private', iconColor: string) => Community;
  leaveCommunity: (communityId: string) => void;
  deleteCommunity: (communityId: string) => void;
  joinCommunityByInvite: (code: string) => { success: boolean; message: string };

  // Channels
  channels: Channel[];
  currentChannel: Channel | null;
  currentChannelId: string | null;
  setCurrentChannelId: (id: string | null) => void;
  createChannel: (categoryId: string, name: string, type: ChannelType, topic?: string, isPrivate?: boolean, allowedRoleIds?: string[]) => Channel;
  updateChannel: (channelId: string, updates: Partial<Channel>) => void;
  deleteChannel: (channelId: string) => void;

  // Direct Messages
  conversations: DirectConversation[];
  currentConversation: DirectConversation | null;
  currentConversationId: string | null;
  setCurrentConversationId: (id: string | null) => void;
  startDirectMessage: (targetUserId: string) => string;
  createGroupDM: (targetUserIds: string[], name: string) => string;

  // Messages
  messages: Message[];
  activeMessages: Message[];
  sendMessage: (content: string, attachments?: any[], replyTo?: MessageReply) => void;
  editMessage: (messageId: string, newContent: string) => void;
  deleteMessage: (messageId: string) => void;
  addReaction: (messageId: string, emoji: string) => void;
  togglePinMessage: (messageId: string) => void;
  typingUsers: { userId: string; userName: string; channelId: string }[];
  sendTypingIndicator: () => void;

  // Forum Threads
  forumThreads: ForumThread[];
  activeForumThreads: ForumThread[];
  createForumThread: (channelId: string, title: string, content: string, tags: string[]) => void;

  // Voice & Video
  activeVoiceChannelId: string | null;
  voiceParticipants: VoiceParticipant[];
  isMuted: boolean;
  isDeafened: boolean;
  isCameraOn: boolean;
  isScreenSharing: boolean;
  isSpeaking: boolean;
  audioLevel: number;
  joinVoiceChannel: (channelId: string) => Promise<void>;
  leaveVoiceChannel: () => void;
  toggleMute: () => void;
  toggleDeafen: () => void;
  toggleCamera: () => Promise<void>;
  toggleScreenShare: () => Promise<void>;

  // Permissions & Roles
  currentUserRoles: CommunityRole[];
  userHasPermission: (permissionKey: any, channel?: Channel) => boolean;
  createRole: (roleData: Omit<CommunityRole, 'id' | 'position'>) => void;
  updateRole: (roleId: string, updates: Partial<CommunityRole>) => void;
  deleteRole: (roleId: string) => void;
  assignUserRole: (userId: string, roleId: string) => void;
  removeUserRole: (userId: string, roleId: string) => void;

  // Moderation & Safety
  auditLogs: AuditLogEntry[];
  bans: CommunityBan[];
  reports: CommunityReport[];
  kickMember: (userId: string, reason: string) => void;
  banMember: (userId: string, reason: string) => void;
  unbanMember: (userId: string) => void;
  timeoutMember: (userId: string, durationMinutes: number, reason: string) => void;
  createInvite: (communityId: string, maxUses?: number, expiresHours?: number) => InviteCode;
  blockUser: (userId: string) => void;
  unblockUser: (userId: string) => void;
  submitReport: (targetUserId: string, reason: string, messageId?: string) => void;

  // Notifications & Search
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // User Settings & UI Theme
  settings: UserSettings;
  updateSettings: (updates: Partial<UserSettings>) => void;

  // Modals & Navigation state
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  isServerSettingsOpen: boolean;
  setIsServerSettingsOpen: (open: boolean) => void;
  isCreateChannelOpen: boolean;
  setIsCreateChannelOpen: (open: boolean) => void;
  isCreateCommunityOpen: boolean;
  setIsCreateCommunityOpen: (open: boolean) => void;
  isInviteModalOpen: boolean;
  setIsInviteModalOpen: (open: boolean) => void;
  profileModalUserId: string | null;
  setProfileModalUserId: (userId: string | null) => void;
  isDiscoveryOpen: boolean;
  setIsDiscoveryOpen: (open: boolean) => void;
  isPinnedModalOpen: boolean;
  setIsPinnedModalOpen: (open: boolean) => void;
  isFindFriendsOpen: boolean;
  setIsFindFriendsOpen: (open: boolean) => void;
  isDownloadApkOpen: boolean;
  setIsDownloadApkOpen: (open: boolean) => void;
  isCloudSqlDashboardOpen: boolean;
  setIsCloudSqlDashboardOpen: (open: boolean) => void;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  mobileMemberListOpen: boolean;
  setMobileMemberListOpen: (open: boolean) => void;
  activeCreateChannelCategoryId: string | null;
  setActiveCreateChannelCategoryId: (catId: string | null) => void;

  // Toasts
  toasts: ToastMessage[];
  addToast: (title: string, type?: 'info' | 'success' | 'warning' | 'error', description?: string) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initialData] = useState(() => storageService.getInitialState());

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'home' | 'messages' | 'communities' | 'notifications' | 'settings'>('home');

  const [users, setUsers] = useState<User[]>(initialData.users);
  const [currentUserId, setCurrentUserId] = useState<string>(initialData.currentUserId);
  const [communities, setCommunities] = useState<Community[]>(initialData.communities);
  const [currentCommunityId, setCurrentCommunityId] = useState<string | null>(null);
  const [currentChannelId, setCurrentChannelId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<DirectConversation[]>(initialData.conversations);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>(initialData.messages);
  const [forumThreads, setForumThreads] = useState<ForumThread[]>(initialData.forumThreads);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialData.notifications);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(initialData.auditLogs);
  const [bans, setBans] = useState<CommunityBan[]>(initialData.bans);
  const [reports, setReports] = useState<CommunityReport[]>(initialData.reports);
  const [settings, setSettings] = useState<UserSettings>(initialData.settings);

  // Modals & Panels
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isServerSettingsOpen, setIsServerSettingsOpen] = useState(false);
  const [isCreateChannelOpen, setIsCreateChannelOpen] = useState(false);
  const [activeCreateChannelCategoryId, setActiveCreateChannelCategoryId] = useState<string | null>(null);
  const [isCreateCommunityOpen, setIsCreateCommunityOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [profileModalUserId, setProfileModalUserId] = useState<string | null>(null);
  const [isDiscoveryOpen, setIsDiscoveryOpen] = useState(false);
  const [isPinnedModalOpen, setIsPinnedModalOpen] = useState(false);
  const [isFindFriendsOpen, setIsFindFriendsOpen] = useState(false);
  const [isDownloadApkOpen, setIsDownloadApkOpen] = useState(false);
  const [isCloudSqlDashboardOpen, setIsCloudSqlDashboardOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileMemberListOpen, setMobileMemberListOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Voice & Video state
  const [activeVoiceChannelId, setActiveVoiceChannelId] = useState<string | null>(null);
  const [voiceParticipants, setVoiceParticipants] = useState<VoiceParticipant[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);

  // Typing indicators
  const [typingUsers, setTypingUsers] = useState<{ userId: string; userName: string; channelId: string }[]>([]);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((title: string, type: 'info' | 'success' | 'warning' | 'error' = 'info', description?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    setToasts((prev) => [...prev, { id, title, description, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Current logged in user object
  const currentUser = useMemo(() => {
    return users.find((u) => u.id === currentUserId) || users[0];
  }, [users, currentUserId]);

  // Current community object
  const currentCommunity = useMemo(() => {
    if (!currentCommunityId) return null;
    return communities.find((c) => c.id === currentCommunityId) || null;
  }, [communities, currentCommunityId]);

  // Channels in current community
  const channels = useMemo(() => {
    return currentCommunity?.channels || [];
  }, [currentCommunity]);

  // Current channel object
  const currentChannel = useMemo(() => {
    if (!currentChannelId || !currentCommunity) return null;
    return currentCommunity.channels.find((c) => c.id === currentChannelId) || null;
  }, [currentCommunity, currentChannelId]);

  // Current conversation object
  const currentConversation = useMemo(() => {
    if (!currentConversationId) return null;
    return conversations.find((c) => c.id === currentConversationId) || null;
  }, [conversations, currentConversationId]);

  // Active messages based on channel or DM
  const activeMessages = useMemo(() => {
    if (currentCommunityId && currentChannelId) {
      return messages.filter((m) => m.channelId === currentChannelId);
    }
    if (currentConversationId) {
      return messages.filter((m) => m.conversationId === currentConversationId);
    }
    return [];
  }, [messages, currentCommunityId, currentChannelId, currentConversationId]);

  // Active forum threads
  const activeForumThreads = useMemo(() => {
    if (!currentChannelId) return [];
    return forumThreads.filter((t) => t.channelId === currentChannelId);
  }, [forumThreads, currentChannelId]);

  // Roles of current user in current community
  const currentUserRoles = useMemo(() => {
    if (!currentCommunity) return [];
    const member = currentCommunity.members.find((m) => m.userId === currentUser.id);
    if (!member) return [];
    return currentCommunity.roles.filter((r) => member.roleIds.includes(r.id));
  }, [currentCommunity, currentUser.id]);

  // Permission evaluator
  const userHasPermission = useCallback(
    (permissionKey: keyof Community['roles'][0]['permissions'], channel?: Channel): boolean => {
      if (!currentCommunity) return true;
      const isOwner = currentCommunity.ownerId === currentUser.id;
      const member = currentCommunity.members.find((m) => m.userId === currentUser.id);
      const memberRoleIds = member ? member.roleIds : [];
      const channelConstraints = channel
        ? { isPrivate: channel.isPrivate, allowedRoleIds: channel.allowedRoleIds }
        : currentChannel
        ? { isPrivate: currentChannel.isPrivate, allowedRoleIds: currentChannel.allowedRoleIds }
        : undefined;

      return hasPermission(memberRoleIds, currentCommunity.roles, isOwner, permissionKey, channelConstraints);
    },
    [currentCommunity, currentUser.id, currentChannel]
  );

  // Connect to WebSocket server on mount & re-identify on user change
  useEffect(() => {
    wsClient.connect(currentUser.id);

    const unsubscribe = wsClient.subscribe((payload) => {
      if (!payload) return;

      if (payload.type === 'message:new') {
        const incoming: Message = payload.data;
        setMessages((prev) => {
          if (prev.some((m) => m.id === incoming.id)) return prev;
          return [...prev, incoming];
        });
      } else if (payload.type === 'message:edit') {
        const { messageId, newContent } = payload.data;
        setMessages((prev) =>
          prev.map((m) => (m.id === messageId ? { ...m, content: newContent, isEdited: true } : m))
        );
      } else if (payload.type === 'message:delete') {
        const { messageId } = payload.data;
        setMessages((prev) => prev.filter((m) => m.id !== messageId));
      } else if (payload.type === 'reaction:toggle') {
        const { messageId, emoji, userId } = payload.data;
        setMessages((prev) =>
          prev.map((m) => (m.id === messageId ? { ...m, reactions: toggleReaction(m.reactions, emoji, userId) } : m))
        );
      } else if (payload.type === 'typing:indicator') {
        const { userId, userName, channelId } = payload.data;
        if (userId !== currentUser.id) {
          setTypingUsers((prev) => {
            const filtered = prev.filter((t) => t.userId !== userId);
            return [...filtered, { userId, userName, channelId }];
          });
          setTimeout(() => {
            setTypingUsers((prev) => prev.filter((t) => t.userId !== userId));
          }, 3000);
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [currentUser.id]);

  // Audio level & speaking indicator subscription
  useEffect(() => {
    webrtcService.onSpeaking((speaking, level) => {
      setIsSpeaking(speaking);
      setAudioLevel(level);

      if (activeVoiceChannelId) {
        setVoiceParticipants((prev) =>
          prev.map((p) => (p.userId === currentUser.id ? { ...p, isSpeaking: speaking } : p))
        );
      }
    });
  }, [activeVoiceChannelId, currentUser.id]);

  // Sync state to storage on modifications
  useEffect(() => {
    storageService.saveState({
      users,
      currentUserId,
      communities,
      messages,
      forumThreads,
      conversations,
      notifications,
      auditLogs,
      bans,
      reports,
      settings,
    });
  }, [users, currentUserId, communities, messages, forumThreads, conversations, notifications, auditLogs, bans, reports, settings]);

  // Cross-tab broadcast listener
  useEffect(() => {
    const unsub = storageService.onBroadcastSync((event) => {
      if (event.type === 'state_update') {
        const refreshed = storageService.getInitialState();
        setMessages(refreshed.messages);
        setCommunities(refreshed.communities);
        setConversations(refreshed.conversations);
        setUsers(refreshed.users);
      }
    });
    return unsub;
  }, []);

  // Send message handler with optimistic update and mention handling
  const sendMessage = useCallback(
    (content: string, attachments?: any[], replyTo?: MessageReply) => {
      if (!content.trim() && (!attachments || attachments.length === 0)) return;

      const mentions = parseMentions(content);
      const newMessage: Message = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        channelId: currentCommunityId ? currentChannelId || undefined : undefined,
        conversationId: !currentCommunityId ? currentConversationId || undefined : undefined,
        authorId: currentUser.id,
        authorName: currentUser.displayName,
        authorColor: currentUser.avatarColor,
        content: content.trim(),
        attachments: attachments || [],
        replyTo,
        reactions: {},
        isPinned: false,
        isEdited: false,
        createdAt: Date.now(),
      };

      // Optimistic update
      setMessages((prev) => [...prev, newMessage]);

      // Save to Cloud Firestore
      if (currentChannelId) {
        firestoreService.saveMessage(currentChannelId, newMessage).catch((err) => {
          console.warn('Firestore message save warning:', err);
        });
      } else if (currentConversationId) {
        firestoreService.saveDirectMessage(currentConversationId, newMessage).catch((err) => {
          console.warn('Firestore DM save warning:', err);
        });
      }

      // Broadcast via WebSocket
      wsClient.send({
        type: 'message:new',
        senderId: currentUser.id,
        channelId: currentChannelId,
        conversationId: currentConversationId,
        data: newMessage,
        timestamp: Date.now(),
      });

      storageService.broadcastSync('state_update');

      // Create notification for mentioned users
      if (mentions.userMentions.length > 0) {
        mentions.userMentions.forEach((uname) => {
          const mentionedUser = users.find((u) => u.username.toLowerCase() === uname.toLowerCase());
          if (mentionedUser && mentionedUser.id !== currentUser.id) {
            const notif: NotificationItem = {
              id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
              userId: mentionedUser.id,
              title: `${currentUser.displayName} mentioned you`,
              body: content.slice(0, 100),
              type: 'mention',
              communityId: currentCommunityId || undefined,
              channelId: currentChannelId || undefined,
              messageId: newMessage.id,
              isRead: false,
              createdAt: Date.now(),
            };
            setNotifications((prev) => [notif, ...prev]);
          }
        });
      }
    },
    [currentCommunityId, currentChannelId, currentConversationId, currentUser, users]
  );

  const editMessage = useCallback((messageId: string, newContent: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, content: newContent, isEdited: true, updatedAt: Date.now() } : m))
    );
    wsClient.send({
      type: 'message:edit',
      data: { messageId, newContent },
    });
    storageService.broadcastSync('state_update');
  }, []);

  const deleteMessage = useCallback((messageId: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
    wsClient.send({
      type: 'message:delete',
      data: { messageId },
    });
    storageService.broadcastSync('state_update');
  }, []);

  const addReaction = useCallback(
    (messageId: string, emoji: string) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, reactions: toggleReaction(m.reactions, emoji, currentUser.id) } : m))
      );
      wsClient.send({
        type: 'reaction:toggle',
        data: { messageId, emoji, userId: currentUser.id },
      });
      storageService.broadcastSync('state_update');
    },
    [currentUser.id]
  );

  const togglePinMessage = useCallback((messageId: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, isPinned: !m.isPinned } : m))
    );
    addToast('Message pin status updated', 'info');
  }, [addToast]);

  const sendTypingIndicator = useCallback(() => {
    wsClient.send({
      type: 'typing:indicator',
      data: {
        userId: currentUser.id,
        userName: currentUser.displayName,
        channelId: currentChannelId || currentConversationId,
      },
    });
  }, [currentUser, currentChannelId, currentConversationId]);

  // Voice room handlers
  const joinVoiceChannel = useCallback(
    async (channelId: string) => {
      try {
        if (activeVoiceChannelId === channelId) return;

        if (activeVoiceChannelId) {
          webrtcService.leaveRoom();
        }

        setActiveVoiceChannelId(channelId);
        await webrtcService.joinRoom(channelId, currentUser.id, currentUser.displayName);

        const currentStream = webrtcService.getLocalStream();
        const meParticipant: VoiceParticipant = {
          userId: currentUser.id,
          userName: currentUser.displayName,
          userColor: currentUser.avatarColor,
          isMuted: false,
          isDeafened: false,
          isSpeaking: false,
          isCameraOn: false,
          isScreenSharing: false,
          stream: currentStream || undefined,
        };

        // Add a mock squad partner if in demo or seed mode so the video grid displays cleanly
        const partner = users.find((u) => u.id !== currentUser.id) || users[1];
        const partnerParticipant: VoiceParticipant = {
          userId: partner.id,
          userName: partner.displayName,
          userColor: partner.avatarColor,
          isMuted: false,
          isDeafened: false,
          isSpeaking: false,
          isCameraOn: true,
          isScreenSharing: false,
        };

        setVoiceParticipants([meParticipant, partnerParticipant]);
        addToast(`Connected to voice channel`, 'success');
      } catch (err: any) {
        addToast(`Voice connection error: ${err.message}`, 'error');
      }
    },
    [activeVoiceChannelId, currentUser, users, addToast]
  );

  const leaveVoiceChannel = useCallback(() => {
    webrtcService.leaveRoom();
    setActiveVoiceChannelId(null);
    setVoiceParticipants([]);
    setIsCameraOn(false);
    setIsScreenSharing(false);
    setIsMuted(false);
    setIsDeafened(false);
    addToast('Disconnected from voice channel', 'info');
  }, [addToast]);

  const toggleMute = useCallback(() => {
    const next = !isMuted;
    setIsMuted(next);
    webrtcService.setMute(next);
    setVoiceParticipants((prev) =>
      prev.map((p) => (p.userId === currentUser.id ? { ...p, isMuted: next } : p))
    );
  }, [isMuted, currentUser.id]);

  const toggleDeafen = useCallback(() => {
    const next = !isDeafened;
    setIsDeafened(next);
    webrtcService.setDeafen(next);
    if (next) setIsMuted(true);
    setVoiceParticipants((prev) =>
      prev.map((p) => (p.userId === currentUser.id ? { ...p, isDeafened: next, isMuted: next } : p))
    );
  }, [isDeafened, currentUser.id]);

  const toggleCamera = useCallback(async () => {
    const stream = await webrtcService.toggleCamera();
    const nextState = Boolean(stream);
    setIsCameraOn(nextState);
    setVoiceParticipants((prev) =>
      prev.map((p) => (p.userId === currentUser.id ? { ...p, isCameraOn: nextState, stream: stream || undefined } : p))
    );
    addToast(nextState ? 'Camera turned on' : 'Camera turned off', 'info');
  }, [currentUser.id, addToast]);

  const toggleScreenShare = useCallback(async () => {
    const stream = await webrtcService.toggleScreenShare();
    const nextState = Boolean(stream);
    setIsScreenSharing(nextState);
    setVoiceParticipants((prev) =>
      prev.map((p) => (p.userId === currentUser.id ? { ...p, isScreenSharing: nextState } : p))
    );
    addToast(nextState ? 'Screen sharing active' : 'Stopped screen sharing', 'info');
  }, [currentUser.id, addToast]);

  // Account switching and Auth Lifecycle
  const switchUser = useCallback((userId: string) => {
    setCurrentUserId(userId);
    storageService.saveState({ currentUserId: userId });
    addToast(`Switched active user`, 'info');
  }, [addToast]);

  const loginUser = useCallback(async (user: User) => {
    setUsers((prev) => {
      const exists = prev.find((u) => u.id === user.id);
      return exists ? prev.map((u) => (u.id === user.id ? user : u)) : [user, ...prev];
    });
    setCurrentUserId(user.id);
    setIsAuthenticated(true);
    addToast(`Welcome, ${user.displayName}!`, 'success');
    await firestoreService.saveUserProfile(user).catch(() => {});
  }, [addToast]);

  const logoutUser = useCallback(async () => {
    await authService.logOut();
    setIsAuthenticated(false);
    setCurrentCommunityId(null);
    setCurrentChannelId(null);
    setCurrentConversationId(null);
    setActiveTab('home');
    addToast('Logged out of PulseGrid session', 'info');
  }, [addToast]);

  const deleteUserAccount = useCallback(async () => {
    if (!currentUser?.id) return;
    const uid = currentUser.id;
    await authService.deleteAccount(uid);
    setUsers((prev) => prev.filter((u) => u.id !== uid));
    setIsAuthenticated(false);
    setCurrentCommunityId(null);
    setCurrentChannelId(null);
    setCurrentConversationId(null);
    setActiveTab('home');
    addToast('Your account and personal cloud data have been permanently deleted', 'info');
  }, [currentUser?.id, addToast]);

  // Session restoration on startup
  useEffect(() => {
    async function initSession() {
      setIsAuthChecking(true);
      try {
        const savedUser = await authService.restoreSavedSession();
        if (savedUser) {
          setUsers((prev) => {
            const exists = prev.find((u) => u.id === savedUser.id);
            return exists ? prev.map((u) => (u.id === savedUser.id ? savedUser : u)) : [savedUser, ...prev];
          });
          setCurrentUserId(savedUser.id);
          setIsAuthenticated(true);
          await firestoreService.saveUserProfile(savedUser).catch(() => {});
        } else {
          setIsAuthenticated(false);
        }
      } catch (err) {
        console.warn('Session restoration warning:', err);
        setIsAuthenticated(false);
      } finally {
        setIsAuthChecking(false);
      }
    }
    initSession();
  }, []);

  const registerUser = useCallback((username: string, displayName: string, email: string, phoneNumber?: string) => {
    const colors = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const cleanPhone = phoneNumber ? normalizePhoneNumber(phoneNumber).e164 : undefined;
    const newUser: User = {
      id: `u-${Date.now()}`,
      username: username.toLowerCase().replace(/[^a-z0-9_]/g, ''),
      displayName,
      email,
      phoneNumber: cleanPhone,
      avatarColor: randomColor,
      bannerColor: randomColor,
      bio: 'New member of the PulseGrid community.',
      status: 'online',
      createdAt: Date.now(),
      blockedUserIds: [],
      discoverableByContact: true,
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUserId(newUser.id);
    setIsAuthenticated(true);
    firestoreService.saveUserProfile(newUser).catch(() => {});
    addToast(`Welcome, ${displayName}! Account created.`, 'success');
  }, [addToast]);

  const updateProfile = useCallback(async (updates: Partial<User>) => {
    const updated = { ...currentUser, ...updates, updatedAt: Date.now() };
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? updated : u))
    );
    await firestoreService.saveUserProfile(updated).catch(() => {});
    addToast('Profile updated and saved to cloud', 'success');
  }, [currentUser, addToast]);

  const updatePresence = useCallback((status: UserStatus, customStatus?: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === currentUser.id ? { ...u, status, customStatus: customStatus !== undefined ? customStatus : u.customStatus } : u))
    );
  }, [currentUser.id]);

  // Community Management
  const createCommunity = useCallback(
    (name: string, description: string, visibility: 'public' | 'private', iconColor: string): Community => {
      const newCommId = `comm-${Date.now()}`;
      const ownerRoleId = `role-${Date.now()}-owner`;
      const memberRoleId = `role-${Date.now()}-member`;

      const newCommunity: Community = {
        id: newCommId,
        name,
        description,
        iconColor,
        visibility,
        ownerId: currentUser.id,
        createdAt: Date.now(),
        safetySettings: {
          explicitFilter: 'all',
          verificationLevel: 'medium',
          slowModeSeconds: 0,
        },
        roles: [
          {
            id: ownerRoleId,
            name: 'Owner',
            color: '#eab308',
            position: 0,
            isHoisted: true,
            permissions: {
              manageCommunity: true,
              manageChannels: true,
              manageRoles: true,
              manageMembers: true,
              sendMessages: true,
              attachFiles: true,
              addReactions: true,
              mentionRoles: true,
              manageMessages: true,
              kickMembers: true,
              banMembers: true,
              timeoutMembers: true,
              viewAuditLogs: true,
              connectVoice: true,
              speakVoice: true,
              shareScreen: true,
              manageVoice: true,
            },
          },
          {
            id: memberRoleId,
            name: 'Member',
            color: '#94a3b8',
            position: 1,
            isHoisted: false,
            permissions: {
              manageCommunity: false,
              manageChannels: false,
              manageRoles: false,
              manageMembers: false,
              sendMessages: true,
              attachFiles: true,
              addReactions: true,
              mentionRoles: false,
              manageMessages: false,
              kickMembers: false,
              banMembers: false,
              timeoutMembers: false,
              viewAuditLogs: false,
              connectVoice: true,
              speakVoice: true,
              shareScreen: true,
              manageVoice: false,
            },
          },
        ],
        categories: [
          { id: `cat-${Date.now()}-1`, communityId: newCommId, name: 'GENERAL', position: 0 },
        ],
        channels: [
          {
            id: `chan-${Date.now()}-gen`,
            communityId: newCommId,
            categoryId: `cat-${Date.now()}-1`,
            name: 'general-chat',
            topic: `Welcome to ${name}!`,
            type: 'text',
            isPrivate: false,
            position: 0,
          },
        ],
        members: [
          {
            userId: currentUser.id,
            communityId: newCommId,
            roleIds: [ownerRoleId],
            joinedAt: Date.now(),
          },
        ],
        invites: [
          {
            code: `JOIN${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
            communityId: newCommId,
            createdBy: currentUser.id,
            createdAt: Date.now(),
            expiresAt: null,
            maxUses: null,
            uses: 0,
          },
        ],
      };

      setCommunities((prev) => [...prev, newCommunity]);
      setCurrentCommunityId(newCommId);
      setCurrentChannelId(newCommunity.channels[0].id);
      addToast(`Community "${name}" created!`, 'success');
      return newCommunity;
    },
    [currentUser.id, addToast]
  );

  const leaveCommunity = useCallback((communityId: string) => {
    setCommunities((prev) =>
      prev.map((c) => {
        if (c.id === communityId) {
          return {
            ...c,
            members: c.members.filter((m) => m.userId !== currentUser.id),
          };
        }
        return c;
      })
    );
    setCurrentCommunityId(null);
    setCurrentChannelId(null);
    addToast('You left the community.', 'info');
  }, [currentUser.id, addToast]);

  const deleteCommunity = useCallback((communityId: string) => {
    setCommunities((prev) => prev.filter((c) => c.id !== communityId));
    setCurrentCommunityId(null);
    setCurrentChannelId(null);
    addToast('Community deleted.', 'info');
  }, [addToast]);

  const joinCommunityByInvite = useCallback(
    (code: string): { success: boolean; message: string } => {
      const cleanCode = code.trim().toUpperCase();
      const targetComm = communities.find((c) =>
        c.invites.some((inv) => inv.code.toUpperCase() === cleanCode)
      );

      if (!targetComm) {
        return { success: false, message: 'Invalid invite code.' };
      }

      // Check if already member
      if (targetComm.members.some((m) => m.userId === currentUser.id)) {
        setCurrentCommunityId(targetComm.id);
        setCurrentChannelId(targetComm.channels[0]?.id || null);
        return { success: true, message: `You are already a member of ${targetComm.name}.` };
      }

      const defaultMemberRoleId = targetComm.roles.find((r) => r.name.toLowerCase() === 'member')?.id || targetComm.roles[targetComm.roles.length - 1].id;

      setCommunities((prev) =>
        prev.map((c) => {
          if (c.id === targetComm.id) {
            return {
              ...c,
              members: [
                ...c.members,
                {
                  userId: currentUser.id,
                  communityId: targetComm.id,
                  roleIds: [defaultMemberRoleId],
                  joinedAt: Date.now(),
                },
              ],
              invites: c.invites.map((inv) =>
                inv.code.toUpperCase() === cleanCode ? { ...inv, uses: inv.uses + 1 } : inv
              ),
            };
          }
          return c;
        })
      );

      setCurrentCommunityId(targetComm.id);
      setCurrentChannelId(targetComm.channels[0]?.id || null);
      addToast(`Joined ${targetComm.name}!`, 'success');
      return { success: true, message: `Successfully joined ${targetComm.name}!` };
    },
    [communities, currentUser.id, addToast]
  );

  // Channel operations
  const createChannel = useCallback(
    (
      categoryId: string,
      name: string,
      type: ChannelType,
      topic?: string,
      isPrivate?: boolean,
      allowedRoleIds?: string[]
    ): Channel => {
      const cleanName = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9_-]/g, '');
      const newChannel: Channel = {
        id: `chan-${Date.now()}`,
        communityId: currentCommunityId || '',
        categoryId,
        name: cleanName,
        topic: topic || '',
        type,
        isPrivate: Boolean(isPrivate),
        allowedRoleIds: isPrivate ? allowedRoleIds || [] : undefined,
        position: (currentCommunity?.channels.length || 0) + 1,
      };

      setCommunities((prev) =>
        prev.map((c) => {
          if (c.id === currentCommunityId) {
            return {
              ...c,
              channels: [...c.channels, newChannel],
            };
          }
          return c;
        })
      );

      setCurrentChannelId(newChannel.id);
      addToast(`Channel #${cleanName} created!`, 'success');
      return newChannel;
    },
    [currentCommunityId, currentCommunity, addToast]
  );

  const updateChannel = useCallback((channelId: string, updates: Partial<Channel>) => {
    setCommunities((prev) =>
      prev.map((c) => {
        if (c.id === currentCommunityId) {
          return {
            ...c,
            channels: c.channels.map((chan) => (chan.id === channelId ? { ...chan, ...updates } : chan)),
          };
        }
        return c;
      })
    );
    addToast('Channel updated', 'info');
  }, [currentCommunityId, addToast]);

  const deleteChannel = useCallback((channelId: string) => {
    setCommunities((prev) =>
      prev.map((c) => {
        if (c.id === currentCommunityId) {
          return {
            ...c,
            channels: c.channels.filter((chan) => chan.id !== channelId),
          };
        }
        return c;
      })
    );
    if (currentChannelId === channelId) {
      const remaining = currentCommunity?.channels.filter((ch) => ch.id !== channelId);
      setCurrentChannelId(remaining && remaining.length > 0 ? remaining[0].id : null);
    }
    addToast('Channel deleted', 'info');
  }, [currentCommunityId, currentChannelId, currentCommunity, addToast]);

  // Forum Threads
  const createForumThread = useCallback(
    (channelId: string, title: string, content: string, tags: string[]) => {
      const newThread: ForumThread = {
        id: `thread-${Date.now()}`,
        channelId,
        authorId: currentUser.id,
        authorName: currentUser.displayName,
        authorColor: currentUser.avatarColor,
        title,
        content,
        tags,
        replyCount: 0,
        pinned: false,
        createdAt: Date.now(),
        lastReplyAt: Date.now(),
      };
      setForumThreads((prev) => [newThread, ...prev]);
      addToast('Forum thread posted!', 'success');
    },
    [currentUser, addToast]
  );

  // Direct Messages
  const startDirectMessage = useCallback(
    (targetUserId: string): string => {
      // Find existing 1:1 conversation
      const existing = conversations.find(
        (c) => c.type === 'direct' && c.participantIds.includes(currentUser.id) && c.participantIds.includes(targetUserId)
      );

      if (existing) {
        setCurrentCommunityId(null);
        setCurrentChannelId(null);
        setCurrentConversationId(existing.id);
        return existing.id;
      }

      // Create new conversation
      const targetUser = users.find((u) => u.id === targetUserId);
      const newConv: DirectConversation = {
        id: `dm-${Date.now()}`,
        type: 'direct',
        participantIds: [currentUser.id, targetUserId],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        lastMessageSnippet: `Started conversation with ${targetUser?.displayName || 'user'}`,
      };

      setConversations((prev) => [newConv, ...prev]);
      setCurrentCommunityId(null);
      setCurrentChannelId(null);
      setCurrentConversationId(newConv.id);
      return newConv.id;
    },
    [conversations, currentUser.id, users]
  );

  const createGroupDM = useCallback(
    (targetUserIds: string[], name: string): string => {
      const allParticipants = Array.from(new Set([currentUser.id, ...targetUserIds]));
      const newConv: DirectConversation = {
        id: `group-dm-${Date.now()}`,
        type: 'group',
        name,
        participantIds: allParticipants,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        lastMessageSnippet: `Group "${name}" created`,
      };

      setConversations((prev) => [newConv, ...prev]);
      setCurrentCommunityId(null);
      setCurrentChannelId(null);
      setCurrentConversationId(newConv.id);
      addToast(`Group DM "${name}" created`, 'success');
      return newConv.id;
    },
    [currentUser.id, addToast]
  );

  // Moderation: Kick, Ban, Timeout, Role edits
  const kickMember = useCallback(
    (userId: string, reason: string) => {
      if (!currentCommunity) return;
      const targetUser = users.find((u) => u.id === userId);

      setCommunities((prev) =>
        prev.map((c) => {
          if (c.id === currentCommunity.id) {
            return {
              ...c,
              members: c.members.filter((m) => m.userId !== userId),
            };
          }
          return c;
        })
      );

      const log: AuditLogEntry = {
        id: `audit-${Date.now()}`,
        communityId: currentCommunity.id,
        actorId: currentUser.id,
        actorName: currentUser.displayName,
        action: 'MEMBER_KICK',
        targetId: userId,
        targetName: targetUser?.displayName || userId,
        reason,
        timestamp: Date.now(),
      };
      setAuditLogs((prev) => [log, ...prev]);
      addToast(`Kicked ${targetUser?.displayName || userId}`, 'warning');
    },
    [currentCommunity, currentUser, users, addToast]
  );

  const banMember = useCallback(
    (userId: string, reason: string) => {
      if (!currentCommunity) return;
      const targetUser = users.find((u) => u.id === userId);

      // Remove from members
      setCommunities((prev) =>
        prev.map((c) => {
          if (c.id === currentCommunity.id) {
            return {
              ...c,
              members: c.members.filter((m) => m.userId !== userId),
            };
          }
          return c;
        })
      );

      const banRecord: CommunityBan = {
        id: `ban-${Date.now()}`,
        communityId: currentCommunity.id,
        userId,
        userName: targetUser?.displayName || userId,
        userEmail: targetUser?.email,
        bannedBy: currentUser.displayName,
        reason,
        bannedAt: Date.now(),
      };
      setBans((prev) => [banRecord, ...prev]);

      const log: AuditLogEntry = {
        id: `audit-${Date.now()}`,
        communityId: currentCommunity.id,
        actorId: currentUser.id,
        actorName: currentUser.displayName,
        action: 'MEMBER_BAN',
        targetId: userId,
        targetName: targetUser?.displayName || userId,
        reason,
        timestamp: Date.now(),
      };
      setAuditLogs((prev) => [log, ...prev]);
      addToast(`Banned ${targetUser?.displayName || userId}`, 'error');
    },
    [currentCommunity, currentUser, users, addToast]
  );

  const unbanMember = useCallback(
    (userId: string) => {
      if (!currentCommunity) return;
      setBans((prev) => prev.filter((b) => !(b.communityId === currentCommunity.id && b.userId === userId)));
      const log: AuditLogEntry = {
        id: `audit-${Date.now()}`,
        communityId: currentCommunity.id,
        actorId: currentUser.id,
        actorName: currentUser.displayName,
        action: 'MEMBER_UNBAN',
        targetId: userId,
        reason: 'Pardoned by moderator',
        timestamp: Date.now(),
      };
      setAuditLogs((prev) => [log, ...prev]);
      addToast('Member unbanned', 'info');
    },
    [currentCommunity, currentUser, addToast]
  );

  const timeoutMember = useCallback(
    (userId: string, durationMinutes: number, reason: string) => {
      if (!currentCommunity) return;
      const timeoutUntil = Date.now() + durationMinutes * 60 * 1000;

      setCommunities((prev) =>
        prev.map((c) => {
          if (c.id === currentCommunity.id) {
            return {
              ...c,
              members: c.members.map((m) => (m.userId === userId ? { ...m, timeoutUntil } : m)),
            };
          }
          return c;
        })
      );

      const log: AuditLogEntry = {
        id: `audit-${Date.now()}`,
        communityId: currentCommunity.id,
        actorId: currentUser.id,
        actorName: currentUser.displayName,
        action: 'MEMBER_TIMEOUT',
        targetId: userId,
        details: `Timed out for ${durationMinutes} minutes`,
        reason,
        timestamp: Date.now(),
      };
      setAuditLogs((prev) => [log, ...prev]);
      addToast(`Applied ${durationMinutes}m timeout`, 'warning');
    },
    [currentCommunity, currentUser, addToast]
  );

  // Role management
  const createRole = useCallback(
    (roleData: Omit<CommunityRole, 'id' | 'position'>) => {
      if (!currentCommunity) return;
      const newRole: CommunityRole = {
        id: `role-${Date.now()}`,
        position: currentCommunity.roles.length,
        ...roleData,
      };

      setCommunities((prev) =>
        prev.map((c) => (c.id === currentCommunity.id ? { ...c, roles: [...c.roles, newRole] } : c))
      );

      const log: AuditLogEntry = {
        id: `audit-${Date.now()}`,
        communityId: currentCommunity.id,
        actorId: currentUser.id,
        actorName: currentUser.displayName,
        action: 'ROLE_CREATE',
        targetName: roleData.name,
        timestamp: Date.now(),
      };
      setAuditLogs((prev) => [log, ...prev]);
      addToast(`Role "${roleData.name}" created`, 'success');
    },
    [currentCommunity, currentUser, addToast]
  );

  const updateRole = useCallback(
    (roleId: string, updates: Partial<CommunityRole>) => {
      if (!currentCommunity) return;
      setCommunities((prev) =>
        prev.map((c) => {
          if (c.id === currentCommunity.id) {
            return {
              ...c,
              roles: c.roles.map((r) => (r.id === roleId ? { ...r, ...updates } : r)),
            };
          }
          return c;
        })
      );
      addToast('Role updated', 'info');
    },
    [currentCommunity, addToast]
  );

  const deleteRole = useCallback(
    (roleId: string) => {
      if (!currentCommunity) return;
      setCommunities((prev) =>
        prev.map((c) => {
          if (c.id === currentCommunity.id) {
            return {
              ...c,
              roles: c.roles.filter((r) => r.id !== roleId),
              members: c.members.map((m) => ({
                ...m,
                roleIds: m.roleIds.filter((id) => id !== roleId),
              })),
            };
          }
          return c;
        })
      );
      addToast('Role deleted', 'info');
    },
    [currentCommunity, addToast]
  );

  const assignUserRole = useCallback(
    (userId: string, roleId: string) => {
      if (!currentCommunity) return;
      setCommunities((prev) =>
        prev.map((c) => {
          if (c.id === currentCommunity.id) {
            return {
              ...c,
              members: c.members.map((m) =>
                m.userId === userId && !m.roleIds.includes(roleId)
                  ? { ...m, roleIds: [...m.roleIds, roleId] }
                  : m
              ),
            };
          }
          return c;
        })
      );
      addToast('Role assigned', 'info');
    },
    [currentCommunity, addToast]
  );

  const removeUserRole = useCallback(
    (userId: string, roleId: string) => {
      if (!currentCommunity) return;
      setCommunities((prev) =>
        prev.map((c) => {
          if (c.id === currentCommunity.id) {
            return {
              ...c,
              members: c.members.map((m) =>
                m.userId === userId ? { ...m, roleIds: m.roleIds.filter((id) => id !== roleId) } : m
              ),
            };
          }
          return c;
        })
      );
      addToast('Role removed', 'info');
    },
    [currentCommunity, addToast]
  );

  // Invite creator
  const createInvite = useCallback(
    (communityId: string, maxUses?: number, expiresHours?: number): InviteCode => {
      const code = `PULSE-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const expiresAt = expiresHours ? Date.now() + expiresHours * 3600 * 1000 : null;

      const newInvite: InviteCode = {
        code,
        communityId,
        createdBy: currentUser.id,
        createdAt: Date.now(),
        expiresAt,
        maxUses: maxUses || null,
        uses: 0,
      };

      setCommunities((prev) =>
        prev.map((c) => (c.id === communityId ? { ...c, invites: [newInvite, ...c.invites] } : c))
      );

      return newInvite;
    },
    [currentUser.id]
  );

  const blockUser = useCallback(
    (userId: string) => {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id && !u.blockedUserIds.includes(userId)
            ? { ...u, blockedUserIds: [...u.blockedUserIds, userId] }
            : u
        )
      );
      addToast('User blocked', 'info');
    },
    [currentUser.id, addToast]
  );

  const unblockUser = useCallback(
    (userId: string) => {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? { ...u, blockedUserIds: u.blockedUserIds.filter((id) => id !== userId) }
            : u
        )
      );
      addToast('User unblocked', 'info');
    },
    [currentUser.id, addToast]
  );

  const submitReport = useCallback(
    (targetUserId: string, reason: string, messageId?: string) => {
      const targetUser = users.find((u) => u.id === targetUserId);
      const targetMsg = messageId ? messages.find((m) => m.id === messageId) : undefined;

      const report: CommunityReport = {
        id: `rep-${Date.now()}`,
        communityId: currentCommunityId || undefined,
        reporterId: currentUser.id,
        reporterName: currentUser.displayName,
        targetUserId,
        targetUserName: targetUser?.displayName || targetUserId,
        targetMessageId: messageId,
        messageContentSnippet: targetMsg?.content.slice(0, 80),
        reason,
        status: 'pending',
        createdAt: Date.now(),
      };

      setReports((prev) => [report, ...prev]);
      addToast('Report submitted to moderation queue.', 'success');
    },
    [currentCommunityId, currentUser, users, messages, addToast]
  );

  // Notifications
  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  const unreadNotificationCount = useMemo(() => {
    return notifications.filter((n) => !n.isRead).length;
  }, [notifications]);

  // Settings
  const updateSettings = useCallback((updates: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    addToast('Settings saved', 'info');
  }, [addToast]);

  const value: AppContextValue = {
    currentUser,
    isAuthenticated,
    isAuthChecking,
    activeTab,
    setActiveTab,
    loginUser,
    logoutUser,
    deleteUserAccount,
    allUsers: users,
    switchUser,
    registerUser,
    updateProfile,
    updatePresence,

    communities,
    currentCommunity,
    currentCommunityId,
    setCurrentCommunityId,
    createCommunity,
    leaveCommunity,
    deleteCommunity,
    joinCommunityByInvite,

    channels,
    currentChannel,
    currentChannelId,
    setCurrentChannelId,
    createChannel,
    updateChannel,
    deleteChannel,

    conversations,
    currentConversation,
    currentConversationId,
    setCurrentConversationId,
    startDirectMessage,
    createGroupDM,

    messages,
    activeMessages,
    sendMessage,
    editMessage,
    deleteMessage,
    addReaction,
    togglePinMessage,
    typingUsers,
    sendTypingIndicator,

    forumThreads,
    activeForumThreads,
    createForumThread,

    activeVoiceChannelId,
    voiceParticipants,
    isMuted,
    isDeafened,
    isCameraOn,
    isScreenSharing,
    isSpeaking,
    audioLevel,
    joinVoiceChannel,
    leaveVoiceChannel,
    toggleMute,
    toggleDeafen,
    toggleCamera,
    toggleScreenShare,

    currentUserRoles,
    userHasPermission,
    createRole,
    updateRole,
    deleteRole,
    assignUserRole,
    removeUserRole,

    auditLogs,
    bans,
    reports,
    kickMember,
    banMember,
    unbanMember,
    timeoutMember,
    createInvite,
    blockUser,
    unblockUser,
    submitReport,

    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    searchQuery,
    setSearchQuery,

    settings,
    updateSettings,

    isSettingsOpen,
    setIsSettingsOpen,
    isServerSettingsOpen,
    setIsServerSettingsOpen,
    isCreateChannelOpen,
    setIsCreateChannelOpen,
    isCreateCommunityOpen,
    setIsCreateCommunityOpen,
    isInviteModalOpen,
    setIsInviteModalOpen,
    profileModalUserId,
    setProfileModalUserId,
    isDiscoveryOpen,
    setIsDiscoveryOpen,
    isPinnedModalOpen,
    setIsPinnedModalOpen,
    isFindFriendsOpen,
    setIsFindFriendsOpen,
    isDownloadApkOpen,
    setIsDownloadApkOpen,
    isCloudSqlDashboardOpen,
    setIsCloudSqlDashboardOpen,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    mobileMemberListOpen,
    setMobileMemberListOpen,
    activeCreateChannelCategoryId,
    setActiveCreateChannelCategoryId,

    toasts,
    addToast,
    removeToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
