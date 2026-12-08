/**
 * Core type definitions for PulseGrid Community Communication Platform
 */

export type UserStatus = 'online' | 'idle' | 'dnd' | 'offline';

export interface User {
  id: string;
  username: string;
  displayName: string;
  email?: string;
  phoneNumber?: string;
  phoneHash?: string;
  emailHash?: string;
  avatarUrl?: string;
  avatarColor: string;
  bannerColor?: string;
  bio?: string;
  status: UserStatus;
  customStatus?: string;
  createdAt: number;
  updatedAt?: number;
  blockedUserIds: string[];
  discoverableByContact?: boolean; // Privacy setting: allow friends with my phone/email to discover me
}

export interface DeviceContact {
  id: string;
  name: string;
  phones: string[];
  emails: string[];
  source: 'device_picker' | 'vcard_import' | 'manual';
}

export interface ContactMatchResult {
  contactName: string;
  matchedUser?: User; // Set ONLY if an actual registered account matched
  matchedIdentifier: string; // The normalized phone or email that matched
  isRegistered: boolean;
  suggestedPhone?: string;
  suggestedEmail?: string;
}

export interface CommunityPermissions {
  manageCommunity: boolean;
  manageChannels: boolean;
  manageRoles: boolean;
  manageMembers: boolean;
  sendMessages: boolean;
  attachFiles: boolean;
  addReactions: boolean;
  mentionRoles: boolean;
  manageMessages: boolean;
  kickMembers: boolean;
  banMembers: boolean;
  timeoutMembers: boolean;
  viewAuditLogs: boolean;
  connectVoice: boolean;
  speakVoice: boolean;
  shareScreen: boolean;
  manageVoice: boolean;
}

export interface CommunityRole {
  id: string;
  name: string;
  color: string;
  position: number;
  isHoisted: boolean;
  permissions: CommunityPermissions;
}

export interface CommunityMember {
  userId: string;
  communityId: string;
  roleIds: string[];
  nickname?: string;
  joinedAt: number;
  timeoutUntil?: number | null;
}

export type ChannelType = 'text' | 'announcement' | 'voice' | 'video' | 'forum' | 'media';

export interface Channel {
  id: string;
  communityId: string;
  categoryId: string;
  name: string;
  topic?: string;
  type: ChannelType;
  isPrivate: boolean;
  allowedRoleIds?: string[];
  position: number;
  pinnedMessageIds?: string[];
}

export interface ChannelCategory {
  id: string;
  communityId: string;
  name: string;
  position: number;
}

export interface CommunitySafetySettings {
  explicitFilter: 'all' | 'members_without_roles' | 'disabled';
  verificationLevel: 'none' | 'low' | 'medium' | 'high';
  slowModeSeconds: number;
}

export interface InviteCode {
  code: string;
  communityId: string;
  createdBy: string;
  createdAt: number;
  expiresAt: number | null; // null = never
  maxUses: number | null; // null = infinite
  uses: number;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  icon?: string;
  iconUrl?: string;
  iconColor: string;
  banner?: string;
  visibility: 'public' | 'private';
  ownerId: string;
  categories: ChannelCategory[];
  channels: Channel[];
  roles: CommunityRole[];
  members: CommunityMember[];
  invites: InviteCode[];
  safetySettings: CommunitySafetySettings;
  tags?: string[];
  createdAt: number;
  memberCount?: number;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video' | 'audio' | 'document';
  size: number;
  mimeType: string;
}

export interface ReactionGroup {
  emoji: string;
  userIds: string[];
}

export interface MessageReply {
  messageId: string;
  authorId: string;
  authorName: string;
  contentSnippet: string;
}

export interface Message {
  id: string;
  channelId?: string;
  conversationId?: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorColor: string;
  content: string;
  attachments?: Attachment[];
  replyTo?: MessageReply;
  reactions: Record<string, ReactionGroup>;
  readBy?: string[];
  isPinned: boolean;
  isEdited: boolean;
  createdAt: number;
  updatedAt?: number;
}

export type DirectMessage = Message;

export interface ForumThread {
  id: string;
  channelId: string;
  authorId: string;
  authorName: string;
  authorColor: string;
  title: string;
  content: string;
  tags: string[];
  replyCount: number;
  pinned: boolean;
  createdAt: number;
  lastReplyAt: number;
}

export interface DirectConversation {
  id: string;
  type: 'direct' | 'group';
  isGroup?: boolean;
  name?: string; // For group chats
  participantIds: string[];
  createdAt: number;
  updatedAt: number;
  lastMessage?: string;
  lastMessageSnippet?: string;
  unreadCount?: number;
}

export type AuditActionType =
  | 'MEMBER_KICK'
  | 'MEMBER_BAN'
  | 'MEMBER_UNBAN'
  | 'MEMBER_TIMEOUT'
  | 'ROLE_CREATE'
  | 'ROLE_UPDATE'
  | 'ROLE_DELETE'
  | 'CHANNEL_CREATE'
  | 'CHANNEL_UPDATE'
  | 'CHANNEL_DELETE'
  | 'MESSAGE_DELETE'
  | 'COMMUNITY_UPDATE';

export interface AuditLogEntry {
  id: string;
  communityId: string;
  actorId: string;
  actorName: string;
  action: AuditActionType;
  targetId?: string;
  targetName?: string;
  reason?: string;
  details?: string;
  timestamp: number;
}

export interface CommunityBan {
  id: string;
  communityId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  bannedBy: string;
  reason: string;
  bannedAt: number;
}

export interface CommunityReport {
  id: string;
  communityId?: string;
  reporterId: string;
  reporterName: string;
  targetUserId: string;
  targetUserName: string;
  targetMessageId?: string;
  messageContentSnippet?: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: number;
}

export interface VoiceParticipant {
  userId: string;
  userName: string;
  userAvatar?: string;
  userColor: string;
  isMuted: boolean;
  isDeafened: boolean;
  isSpeaking: boolean;
  isCameraOn: boolean;
  isScreenSharing: boolean;
  stream?: MediaStream;
}

export interface VoiceRoomState {
  communityId: string;
  channelId: string;
  channelName: string;
  participants: VoiceParticipant[];
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'mention' | 'dm' | 'system' | 'role';
  communityId?: string;
  channelId?: string;
  conversationId?: string;
  messageId?: string;
  isRead: boolean;
  createdAt: number;
}

export interface UserSettings {
  theme: 'dark' | 'light' | 'midnight';
  messageDensity: 'cozy' | 'compact';
  soundEffects: boolean;
  inAppNotifications: boolean;
  micDeviceId: string;
  audioOutputDeviceId: string;
  cameraDeviceId: string;
  noiseSuppression: boolean;
  echoCancellation: boolean;
  fontSize: 'sm' | 'md' | 'lg';
  allowDMsFromCommunity: boolean;
  chatBackgroundVideo?: string;
}

export interface WsMessagePayload {
  type:
    | 'message:new'
    | 'message:edit'
    | 'message:delete'
    | 'reaction:toggle'
    | 'typing:indicator'
    | 'presence:update'
    | 'voice:join'
    | 'voice:leave'
    | 'voice:state'
    | 'webrtc:signal';
  senderId: string;
  channelId?: string;
  conversationId?: string;
  data: any;
  timestamp: number;
}
