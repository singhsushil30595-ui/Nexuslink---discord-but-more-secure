import {
  AuditLogEntry,
  Community,
  CommunityBan,
  CommunityReport,
  DirectConversation,
  ForumThread,
  Message,
  NotificationItem,
  User,
  UserSettings,
} from '../types/index.ts';
import {
  SEED_AUDIT_LOGS,
  SEED_COMMUNITIES,
  SEED_DIRECT_CONVERSATIONS,
  SEED_DM_MESSAGES,
  SEED_FORUM_THREADS,
  SEED_MESSAGES,
  SEED_USERS,
} from './seedData.ts';

const STORAGE_KEYS = {
  USERS: 'pulsegrid_users_v2',
  CURRENT_USER_ID: 'pulsegrid_current_user_v2',
  COMMUNITIES: 'pulsegrid_communities_v2',
  MESSAGES: 'pulsegrid_messages_v2',
  FORUM_THREADS: 'pulsegrid_forum_threads_v2',
  DIRECT_CONVERSATIONS: 'pulsegrid_conversations_v2',
  NOTIFICATIONS: 'pulsegrid_notifications_v2',
  AUDIT_LOGS: 'pulsegrid_audit_logs_v2',
  BANS: 'pulsegrid_bans_v2',
  REPORTS: 'pulsegrid_reports_v2',
  SETTINGS: 'pulsegrid_user_settings_v2',
};

const LEGACY_FAKE_IDS = new Set(['u-alex', 'u-elena', 'u-marcus', 'u-sarah', 'u-david']);

export interface AppStoredState {
  users: User[];
  currentUserId: string;
  communities: Community[];
  messages: Message[];
  forumThreads: ForumThread[];
  conversations: DirectConversation[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
  bans: CommunityBan[];
  reports: CommunityReport[];
  settings: UserSettings;
}

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  messageDensity: 'cozy',
  soundEffects: true,
  inAppNotifications: true,
  micDeviceId: 'default',
  audioOutputDeviceId: 'default',
  cameraDeviceId: 'default',
  noiseSuppression: true,
  echoCancellation: true,
  fontSize: 'md',
  allowDMsFromCommunity: true,
  chatBackgroundVideo: 'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1610-large.mp4',
};

// Cross-tab broadcast channel for instant multi-window sync
const broadcastChannel = typeof window !== 'undefined' && 'BroadcastChannel' in window
  ? new BroadcastChannel('pulsegrid_cross_tab_sync')
  : null;

export const storageService = {
  getInitialState(): AppStoredState {
    if (typeof window === 'undefined') {
      return {
        users: SEED_USERS,
        currentUserId: 'u-user-primary',
        communities: SEED_COMMUNITIES,
        messages: [...SEED_MESSAGES, ...SEED_DM_MESSAGES],
        forumThreads: SEED_FORUM_THREADS,
        conversations: SEED_DIRECT_CONVERSATIONS,
        notifications: [],
        auditLogs: SEED_AUDIT_LOGS,
        bans: [],
        reports: [],
        settings: DEFAULT_SETTINGS,
      };
    }

    try {
      // Purge legacy v1 fake data keys if present
      if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        localStorage.removeItem('pulsegrid_users_v1');
        localStorage.removeItem('pulsegrid_conversations_v1');
        localStorage.removeItem('pulsegrid_messages_v1');
      }

      const storedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
      const storedUserId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
      const storedCommunities = localStorage.getItem(STORAGE_KEYS.COMMUNITIES);
      const storedMessages = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      const storedThreads = localStorage.getItem(STORAGE_KEYS.FORUM_THREADS);
      const storedConversations = localStorage.getItem(STORAGE_KEYS.DIRECT_CONVERSATIONS);
      const storedNotifications = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      const storedAudit = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      const storedBans = localStorage.getItem(STORAGE_KEYS.BANS);
      const storedReports = localStorage.getItem(STORAGE_KEYS.REPORTS);
      const storedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);

      let parsedUsers: User[] = storedUsers ? JSON.parse(storedUsers) : SEED_USERS;
      // Filter out any legacy fake users
      parsedUsers = parsedUsers.filter((u) => !LEGACY_FAKE_IDS.has(u.id));
      if (parsedUsers.length === 0) {
        parsedUsers = SEED_USERS;
      }

      let parsedConversations: DirectConversation[] = storedConversations
        ? JSON.parse(storedConversations)
        : SEED_DIRECT_CONVERSATIONS;
      // Filter out any conversations involving legacy fake user IDs
      parsedConversations = parsedConversations.filter(
        (c) => !c.participantIds.some((pid) => LEGACY_FAKE_IDS.has(pid))
      );

      const activeUserId = (storedUserId && !LEGACY_FAKE_IDS.has(storedUserId) && parsedUsers.some((u) => u.id === storedUserId))
        ? storedUserId
        : parsedUsers[0]?.id || 'u-user-primary';

      return {
        users: parsedUsers,
        currentUserId: activeUserId,
        communities: storedCommunities ? JSON.parse(storedCommunities) : SEED_COMMUNITIES,
        messages: storedMessages ? JSON.parse(storedMessages) : [...SEED_MESSAGES, ...SEED_DM_MESSAGES],
        forumThreads: storedThreads ? JSON.parse(storedThreads) : SEED_FORUM_THREADS,
        conversations: parsedConversations,
        notifications: storedNotifications ? JSON.parse(storedNotifications) : [],
        auditLogs: storedAudit ? JSON.parse(storedAudit) : SEED_AUDIT_LOGS,
        bans: storedBans ? JSON.parse(storedBans) : [],
        reports: storedReports ? JSON.parse(storedReports) : [],
        settings: storedSettings ? JSON.parse(storedSettings) : DEFAULT_SETTINGS,
      };
    } catch (e) {
      console.warn('Failed to parse state from localStorage, falling back to clean seed data:', e);
      return {
        users: SEED_USERS,
        currentUserId: 'u-user-primary',
        communities: SEED_COMMUNITIES,
        messages: [...SEED_MESSAGES, ...SEED_DM_MESSAGES],
        forumThreads: SEED_FORUM_THREADS,
        conversations: SEED_DIRECT_CONVERSATIONS,
        notifications: [],
        auditLogs: SEED_AUDIT_LOGS,
        bans: [],
        reports: [],
        settings: DEFAULT_SETTINGS,
      };
    }
  },

  saveState(state: Partial<AppStoredState>) {
    if (typeof window === 'undefined') return;

    try {
      if (state.users) localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(state.users));
      if (state.currentUserId) localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, state.currentUserId);
      if (state.communities) localStorage.setItem(STORAGE_KEYS.COMMUNITIES, JSON.stringify(state.communities));
      if (state.messages) localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(state.messages));
      if (state.forumThreads) localStorage.setItem(STORAGE_KEYS.FORUM_THREADS, JSON.stringify(state.forumThreads));
      if (state.conversations) localStorage.setItem(STORAGE_KEYS.DIRECT_CONVERSATIONS, JSON.stringify(state.conversations));
      if (state.notifications) localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(state.notifications));
      if (state.auditLogs) localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(state.auditLogs));
      if (state.bans) localStorage.setItem(STORAGE_KEYS.BANS, JSON.stringify(state.bans));
      if (state.reports) localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(state.reports));
      if (state.settings) localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
    } catch (err) {
      console.error('Failed to save state to localStorage:', err);
    }
  },

  broadcastSync(eventType: string, payload?: any) {
    if (broadcastChannel) {
      broadcastChannel.postMessage({ type: eventType, payload, timestamp: Date.now() });
    }
  },

  onBroadcastSync(callback: (event: { type: string; payload?: any; timestamp: number }) => void) {
    if (!broadcastChannel) return () => {};

    const handler = (msg: MessageEvent) => {
      callback(msg.data);
    };

    broadcastChannel.addEventListener('message', handler);
    return () => {
      broadcastChannel.removeEventListener('message', handler);
    };
  },

  resetToDefault() {
    if (typeof window === 'undefined') return;
    localStorage.clear();
    window.location.reload();
  },
};
