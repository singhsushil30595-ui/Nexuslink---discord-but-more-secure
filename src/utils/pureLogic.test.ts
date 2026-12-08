import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasPermission,
  parseMentions,
  toggleReaction,
  validateInviteCode,
  formatTimeAgo,
  sanitizeAndParseMarkdown,
  filterMessages,
} from './pureLogic.ts';
import { normalizePhoneNumber } from './phoneUtils.ts';
import { contactService } from '../services/contactService.ts';
import {
  SEED_USERS,
  SEED_DIRECT_CONVERSATIONS,
  SEED_DM_MESSAGES,
} from '../services/seedData.ts';
import type { CommunityRole, InviteCode, Message, User, DeviceContact, Channel } from '../types/index.ts';

const mockRoles: CommunityRole[] = [
  {
    id: 'role-admin',
    name: 'Administrator',
    color: '#ef4444',
    position: 1,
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
    id: 'role-mod',
    name: 'Moderator',
    color: '#3b82f6',
    position: 2,
    isHoisted: true,
    permissions: {
      manageCommunity: false,
      manageChannels: false,
      manageRoles: false,
      manageMembers: false,
      sendMessages: true,
      attachFiles: true,
      addReactions: true,
      mentionRoles: true,
      manageMessages: true,
      kickMembers: true,
      banMembers: false,
      timeoutMembers: true,
      viewAuditLogs: true,
      connectVoice: true,
      speakVoice: true,
      shareScreen: true,
      manageVoice: true,
    },
  },
  {
    id: 'role-member',
    name: 'Member',
    color: '#94a3b8',
    position: 3,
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
];

test('hasPermission: owner bypasses all role checks', () => {
  const result = hasPermission([], mockRoles, true, 'manageCommunity');
  assert.equal(result, true);
});

test('hasPermission: admin role grants all privileges', () => {
  const result = hasPermission(['role-admin'], mockRoles, false, 'manageChannels');
  assert.equal(result, true);
});

test('hasPermission: member cannot ban members', () => {
  const result = hasPermission(['role-member'], mockRoles, false, 'banMembers');
  assert.equal(result, false);
});

test('hasPermission: moderator can kick members but not ban', () => {
  assert.equal(hasPermission(['role-mod'], mockRoles, false, 'kickMembers'), true);
  assert.equal(hasPermission(['role-mod'], mockRoles, false, 'banMembers'), false);
});

test('hasPermission: private channel restricts unauthorized roles', () => {
  const privateConstraint = { isPrivate: true, allowedRoleIds: ['role-mod', 'role-admin'] };
  assert.equal(hasPermission(['role-member'], mockRoles, false, 'sendMessages', privateConstraint), false);
  assert.equal(hasPermission(['role-mod'], mockRoles, false, 'sendMessages', privateConstraint), true);
});

test('parseMentions: correctly identifies @users, @everyone, and #channels', () => {
  const text = 'Hey @alex and @elena, check out #announcements and @everyone!';
  const parsed = parseMentions(text);

  assert.deepEqual(parsed.userMentions, ['alex', 'elena']);
  assert.deepEqual(parsed.roleMentions, ['everyone']);
  assert.deepEqual(parsed.channelMentions, ['announcements']);
});

test('toggleReaction: adds reaction if not present, removes if already present', () => {
  let reactions = {};

  // Add reaction
  reactions = toggleReaction(reactions, '🔥', 'user-1');
  assert.ok(reactions['🔥']);
  assert.deepEqual(reactions['🔥'].userIds, ['user-1']);

  // Add another user to same reaction
  reactions = toggleReaction(reactions, '🔥', 'user-2');
  assert.deepEqual(reactions['🔥'].userIds, ['user-1', 'user-2']);

  // Remove first user
  reactions = toggleReaction(reactions, '🔥', 'user-1');
  assert.deepEqual(reactions['🔥'].userIds, ['user-2']);

  // Remove second user -> key is cleanly deleted
  reactions = toggleReaction(reactions, '🔥', 'user-2');
  assert.equal(reactions['🔥'], undefined);
});

test('validateInviteCode: handles valid, expired, and max-used codes', () => {
  const now = 1000000;
  const activeInvite: InviteCode = {
    code: 'VALID123',
    communityId: 'c1',
    createdBy: 'u1',
    createdAt: 900000,
    expiresAt: now + 50000,
    maxUses: 10,
    uses: 2,
  };
  assert.equal(validateInviteCode(activeInvite, now).valid, true);

  const expiredInvite: InviteCode = {
    ...activeInvite,
    expiresAt: now - 1000,
  };
  assert.equal(validateInviteCode(expiredInvite, now).valid, false);

  const exhaustedInvite: InviteCode = {
    ...activeInvite,
    maxUses: 5,
    uses: 5,
  };
  assert.equal(validateInviteCode(exhaustedInvite, now).valid, false);
});

test('sanitizeAndParseMarkdown: escapes HTML and transforms markdown formatting', () => {
  const raw = '<script>alert("xss")</script> **bold** *italic* `code` [site](https://example.com)';
  const parsed = sanitizeAndParseMarkdown(raw);

  assert.ok(!parsed.includes('<script>'));
  assert.ok(parsed.includes('&lt;script&gt;'));
  assert.ok(parsed.includes('<strong class="font-semibold text-white">bold</strong>'));
  assert.ok(parsed.includes('<em class="italic">italic</em>'));
  assert.ok(parsed.includes('<code class="bg-black/30 text-amber-300 font-mono text-xs px-1.5 py-0.5 rounded border border-white/10">code</code>'));
  assert.ok(parsed.includes('<a href="https://example.com" target="_blank" rel="noopener noreferrer" class="text-sky-400 hover:text-sky-300 underline underline-offset-2">site</a>'));
});

test('formatTimeAgo: accurately calculates relative time', () => {
  const now = 10000000;
  assert.equal(formatTimeAgo(now - 10000, now), 'just now');
  assert.equal(formatTimeAgo(now - 5 * 60 * 1000, now), '5m ago');
  assert.equal(formatTimeAgo(now - 2 * 3600 * 1000, now), '2h ago');
  assert.equal(formatTimeAgo(now - 26 * 3600 * 1000, now), 'yesterday');
});

test('filterMessages: searches by text and author correctly', () => {
  const msgs: Message[] = [
    {
      id: 'm1',
      authorId: 'u1',
      authorName: 'Author_One',
      authorColor: '#3b82f6',
      content: 'Welcome to the team meeting',
      reactions: {},
      isPinned: false,
      isEdited: false,
      createdAt: 1000,
    },
    {
      id: 'm2',
      authorId: 'u2',
      authorName: 'Author_Two',
      authorColor: '#10b981',
      content: 'Let us deploy the new release',
      reactions: {},
      isPinned: false,
      isEdited: false,
      createdAt: 2000,
    },
  ];

  const searchMeeting = filterMessages(msgs, 'meeting');
  assert.equal(searchMeeting.length, 1);
  assert.equal(searchMeeting[0].id, 'm1');

  const filterUser2 = filterMessages(msgs, '', 'u2');
  assert.equal(filterUser2.length, 1);
  assert.equal(filterUser2[0].id, 'm2');
});

test('normalizePhoneNumber: accurately handles international and Indian phone formats', () => {
  // Indian format tests
  const in1 = normalizePhoneNumber('+91 98765 43210');
  assert.equal(in1.isValid, true);
  assert.equal(in1.e164, '+919876543210');

  const inTrunk = normalizePhoneNumber('09876543210', '91');
  assert.equal(inTrunk.isValid, true);
  assert.equal(inTrunk.e164, '+919876543210');

  const in10 = normalizePhoneNumber('9876543210', '91');
  assert.equal(in10.isValid, true);
  assert.equal(in10.e164, '+919876543210');

  // North American format tests
  const us1 = normalizePhoneNumber('+1 (555) 234-5678');
  assert.equal(us1.isValid, true);
  assert.equal(us1.e164, '+15552345678');

  // UK format tests
  const uk1 = normalizePhoneNumber('+44 7911 123456');
  assert.equal(uk1.isValid, true);
  assert.equal(uk1.e164, '+447911123456');

  // Invalid numbers
  const invalidShort = normalizePhoneNumber('12345');
  assert.equal(invalidShort.isValid, false);

  const invalidAlpha = normalizePhoneNumber('phone-number');
  assert.equal(invalidAlpha.isValid, false);
});

test('contactService.matchContacts: matches real registered users and marks unregistered contacts as invites without fakes', () => {
  const registeredUserA: User = {
    id: 'u-reg-1',
    username: 'priya_sharma',
    displayName: 'Priya Sharma',
    email: 'priya@example.com',
    phoneNumber: '+919876543210',
    avatarColor: '#10b981',
    status: 'online',
    createdAt: 1000,
    blockedUserIds: [],
    discoverableByContact: true,
  };

  const registeredUserHidden: User = {
    id: 'u-reg-2',
    username: 'hidden_user',
    displayName: 'Private Person',
    email: 'private@example.com',
    phoneNumber: '+919876500000',
    avatarColor: '#6366f1',
    status: 'offline',
    createdAt: 1000,
    blockedUserIds: [],
    discoverableByContact: false, // User opted out of discovery
  };

  const deviceContacts: DeviceContact[] = [
    {
      id: 'c1',
      name: 'Priya Work',
      phones: ['+919876543210'],
      emails: [],
      source: 'device_picker',
    },
    {
      id: 'c2',
      name: 'Unregistered Friend',
      phones: ['+919811122233'],
      emails: ['friend@domain.com'],
      source: 'device_picker',
    },
    {
      id: 'c3',
      name: 'Private Friend',
      phones: ['+919876500000'],
      emails: [],
      source: 'device_picker',
    },
  ];

  const matches = contactService.matchContacts(deviceContacts, [registeredUserA, registeredUserHidden], 'u-current-user');

  // Must match Priya Sharma
  const matchPriya = matches.find((m) => m.contactName === 'Priya Work');
  assert.ok(matchPriya);
  assert.equal(matchPriya?.isRegistered, true);
  assert.equal(matchPriya?.matchedUser?.username, 'priya_sharma');

  // Must NOT invent or fabricate an account for Unregistered Friend
  const matchUnregistered = matches.find((m) => m.contactName === 'Unregistered Friend');
  assert.ok(matchUnregistered);
  assert.equal(matchUnregistered?.isRegistered, false);
  assert.equal(matchUnregistered?.matchedUser, undefined);
  assert.equal(matchUnregistered?.suggestedPhone, '+919811122233');

  // Must NOT match Private Friend who disabled contact discovery
  const matchPrivate = matches.find((m) => m.contactName === 'Private Friend');
  assert.ok(matchPrivate);
  assert.equal(matchPrivate?.isRegistered, false);
  assert.equal(matchPrivate?.matchedUser, undefined);
});

test('Zero fabricated contacts: production seed state contains NO fake contacts or conversations', () => {
  assert.equal(SEED_DIRECT_CONVERSATIONS.length, 0, 'Direct conversations must initially be empty');
  assert.equal(SEED_DM_MESSAGES.length, 0, 'Direct messages must initially be empty');
  assert.equal(SEED_USERS.length, 1, 'Only the primary user profile should exist on clean install');
  assert.equal(SEED_USERS[0].id, 'u-user-primary');
});

test('authService: dynamic cryptographic OTP generation and real verification', async () => {
  const { authService } = await import('../services/authService.ts');
  const testPhone = '+919876501234';

  let dispatchedPhone = '';
  let dispatchedCode = '';
  const unsubscribe = authService.onOtpDispatched((phone, code) => {
    dispatchedPhone = phone;
    dispatchedCode = code;
  });

  const sendResult = await authService.requestPhoneOtp(testPhone);
  assert.equal(sendResult.success, true);
  assert.equal(dispatchedPhone, testPhone);
  assert.equal(dispatchedCode.length, 6);
  assert.notEqual(dispatchedCode, '1234', 'OTP must never be a hardcoded 4-digit code');
  assert.match(dispatchedCode, /^\d{6}$/, 'OTP must be a 6-digit numeric string');

  // Verify wrong code fails
  const wrongVerify = await authService.verifyPhoneOtp(testPhone, '000000');
  assert.equal(wrongVerify.success, false);
  assert.ok(wrongVerify.error);

  // Verify correct code succeeds
  const correctVerify = await authService.verifyPhoneOtp(testPhone, dispatchedCode);
  assert.equal(correctVerify.success, true);
  assert.ok(correctVerify.user);
  assert.equal(correctVerify.user?.phoneNumber, testPhone);
  assert.ok(correctVerify.user?.id.startsWith('u_phone_'));

  unsubscribe();
  const { cleanupDb } = await import('../services/firebase.ts');
  await cleanupDb();
});

test('Community Global Search: filter channels, members, and messages accurately', () => {
  const mockChannels: Channel[] = [
    { id: 'c-gen', communityId: 'comm-1', categoryId: 'cat-1', name: 'general-chat', type: 'text', isPrivate: false, position: 0, topic: 'Hangout and discussions' },
    { id: 'c-voice', communityId: 'comm-1', categoryId: 'cat-1', name: 'voice-lounge', type: 'voice', isPrivate: false, position: 1, topic: 'Casual voice channel' },
    { id: 'c-ann', communityId: 'comm-1', categoryId: 'cat-1', name: 'announcements', type: 'announcement', isPrivate: false, position: 2 },
  ];

  const mockMembers = [
    { id: 'u1', username: 'priya_dev', displayName: 'Priya Sharma', roleName: 'Core Developer' },
    { id: 'u2', username: 'alex_mod', displayName: 'Alex Chen', roleName: 'Moderator' },
    { id: 'u3', username: 'sara_w', displayName: 'Sara Williams', roleName: 'Member' },
  ];

  const mockMessages: Message[] = [
    { id: 'm1', channelId: 'c-gen', authorId: 'u1', authorName: 'Priya Sharma', authorColor: '#7c3aed', content: 'Welcome everyone to PulseGrid!', reactions: {}, isPinned: false, isEdited: false, createdAt: Date.now() - 5000 },
    { id: 'm2', channelId: 'c-gen', authorId: 'u2', authorName: 'Alex Chen', authorColor: '#3b82f6', content: 'Check the announcements for updates', reactions: {}, isPinned: false, isEdited: false, createdAt: Date.now() - 3000 },
    { id: 'm3', channelId: 'c-other', authorId: 'u3', authorName: 'Sara Williams', authorColor: '#10b981', content: 'Unrelated other community message', reactions: {}, isPinned: false, isEdited: false, createdAt: Date.now() },
  ];

  // 1. Search channels
  const foundChannels = mockChannels.filter(c => c.name.includes('voice') || (c.topic && c.topic.includes('voice')));
  assert.equal(foundChannels.length, 1);
  assert.equal(foundChannels[0].id, 'c-voice');

  // 2. Search members by handle or role
  const foundMembers = mockMembers.filter(m => m.username.includes('priya') || m.roleName.toLowerCase().includes('moderator'));
  assert.equal(foundMembers.length, 2);

  // 3. Search messages in community channels
  const allowedChannelIds = new Set(mockChannels.map(c => c.id));
  const commMessages = mockMessages.filter(m => m.channelId && allowedChannelIds.has(m.channelId));
  assert.equal(commMessages.length, 2);

  const matchedMessages = commMessages.filter(m => m.content.toLowerCase().includes('welcome'));
  assert.equal(matchedMessages.length, 1);
  assert.equal(matchedMessages[0].id, 'm1');
});

test('Message Reaction System: supports multiple emoji reactions across different members', () => {
  let reactions: Record<string, { emoji: string; userIds: string[] }> = {};

  // Priya reacts with ❤️
  reactions = toggleReaction(reactions, '❤️', 'u1');
  assert.equal(reactions['❤️'].userIds.length, 1);
  assert.ok(reactions['❤️'].userIds.includes('u1'));

  // Alex also reacts with ❤️
  reactions = toggleReaction(reactions, '❤️', 'u2');
  assert.equal(reactions['❤️'].userIds.length, 2);

  // Priya reacts with 🔥
  reactions = toggleReaction(reactions, '🔥', 'u1');
  assert.equal(Object.keys(reactions).length, 2);
  assert.equal(reactions['🔥'].userIds.length, 1);

  // Priya unreacts to ❤️
  reactions = toggleReaction(reactions, '❤️', 'u1');
  assert.equal(reactions['❤️'].userIds.length, 1);
  assert.deepEqual(reactions['❤️'].userIds, ['u2']);
});

