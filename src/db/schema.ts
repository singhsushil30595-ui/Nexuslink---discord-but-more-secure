import { relations } from 'drizzle-orm';
import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

// Users table using Firebase Auth UID as unique identifier
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  displayName: text('display_name'),
  username: text('username'),
  phoneNumber: text('phone_number'),
  avatarUrl: text('avatar_url'),
  status: text('status').default('online'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Communities table
export const communities = pgTable('communities', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  ownerId: text('owner_id').notNull(),
  visibility: text('visibility').default('public'),
  icon: text('icon'),
  banner: text('banner'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Community Memberships
export const communityMembers = pgTable('community_members', {
  id: serial('id').primaryKey(),
  communityId: text('community_id')
    .references(() => communities.id)
    .notNull(),
  userId: text('user_id')
    .references(() => users.uid)
    .notNull(),
  role: text('role').default('member'),
  joinedAt: timestamp('joined_at').defaultNow(),
});

// Channels within communities
export const channels = pgTable('channels', {
  id: text('id').primaryKey(),
  communityId: text('community_id')
    .references(() => communities.id)
    .notNull(),
  name: text('name').notNull(),
  type: text('type').default('text'),
  topic: text('topic'),
  position: integer('position').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// Channel Messages
export const messages = pgTable('messages', {
  id: text('id').primaryKey(),
  channelId: text('channel_id')
    .references(() => channels.id)
    .notNull(),
  authorId: text('author_id')
    .references(() => users.uid)
    .notNull(),
  authorName: text('author_name').notNull(),
  authorAvatar: text('author_avatar'),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Direct Conversations
export const directConversations = pgTable('direct_conversations', {
  id: text('id').primaryKey(),
  type: text('type').default('direct'),
  lastMessageSnippet: text('last_message_snippet'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Direct Conversation Participants
export const conversationParticipants = pgTable('conversation_participants', {
  id: serial('id').primaryKey(),
  conversationId: text('conversation_id')
    .references(() => directConversations.id)
    .notNull(),
  userId: text('user_id')
    .references(() => users.uid)
    .notNull(),
  joinedAt: timestamp('joined_at').defaultNow(),
});

// Direct Messages
export const directMessages = pgTable('direct_messages', {
  id: text('id').primaryKey(),
  conversationId: text('conversation_id')
    .references(() => directConversations.id)
    .notNull(),
  authorId: text('author_id')
    .references(() => users.uid)
    .notNull(),
  authorName: text('author_name').notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relations definitions
export const usersRelations = relations(users, ({ many }) => ({
  communityMemberships: many(communityMembers),
  messages: many(messages),
  directMessages: many(directMessages),
  conversationParticipations: many(conversationParticipants),
}));

export const communitiesRelations = relations(communities, ({ many }) => ({
  members: many(communityMembers),
  channels: many(channels),
}));

export const communityMembersRelations = relations(communityMembers, ({ one }) => ({
  community: one(communities, {
    fields: [communityMembers.communityId],
    references: [communities.id],
  }),
  user: one(users, {
    fields: [communityMembers.userId],
    references: [users.uid],
  }),
}));

export const channelsRelations = relations(channels, ({ one, many }) => ({
  community: one(communities, {
    fields: [channels.communityId],
    references: [communities.id],
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  channel: one(channels, {
    fields: [messages.channelId],
    references: [channels.id],
  }),
  author: one(users, {
    fields: [messages.authorId],
    references: [users.uid],
  }),
}));

export const directConversationsRelations = relations(directConversations, ({ many }) => ({
  participants: many(conversationParticipants),
  messages: many(directMessages),
}));

export const conversationParticipantsRelations = relations(
  conversationParticipants,
  ({ one }) => ({
    conversation: one(directConversations, {
      fields: [conversationParticipants.conversationId],
      references: [directConversations.id],
    }),
    user: one(users, {
      fields: [conversationParticipants.userId],
      references: [users.uid],
    }),
  })
);

export const directMessagesRelations = relations(directMessages, ({ one }) => ({
  conversation: one(directConversations, {
    fields: [directMessages.conversationId],
    references: [directConversations.id],
  }),
  author: one(users, {
    fields: [directMessages.authorId],
    references: [users.uid],
  }),
}));

// Database Backups and Maintenance Snapshots
export const databaseBackups = pgTable('database_backups', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull(),
  instanceId: text('instance_id').notNull(),
  databaseName: text('database_name').notNull(),
  backupType: text('backup_type').default('MANUAL'),
  status: text('status').notNull(), // 'COMPLETED' | 'IN_PROGRESS' | 'FAILED'
  sizeBytes: text('size_bytes'),
  sizePretty: text('size_pretty'),
  tablesCount: integer('tables_count'),
  rowsCount: text('rows_count'),
  checksum: text('checksum'),
  durationMs: integer('duration_ms'),
  triggeredBy: text('triggered_by'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
});
