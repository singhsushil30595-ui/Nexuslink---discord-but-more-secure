/**
 * Pure business logic for PulseGrid Platform:
 * Decoupled from UI and state management for deterministic unit testing.
 */

import type { CommunityPermissions, CommunityRole, InviteCode, Message, ReactionGroup } from '../types/index.ts';

/**
 * Evaluates whether a user has a specific permission based on their roles and channel constraints.
 */
export function hasPermission(
  memberRoleIds: string[],
  allRoles: CommunityRole[],
  isOwner: boolean,
  permissionKey: keyof CommunityPermissions,
  channelConstraints?: { isPrivate: boolean; allowedRoleIds?: string[] }
): boolean {
  // Community owners have absolute authority
  if (isOwner) {
    return true;
  }

  // Get active roles for member
  const memberRoles = allRoles.filter((r) => memberRoleIds.includes(r.id));
  if (memberRoles.length === 0) {
    return false;
  }

  // Administrator power check: manageCommunity grants all privileges
  const hasAdmin = memberRoles.some((r) => r.permissions.manageCommunity);
  if (hasAdmin) {
    return true;
  }

  // Check channel privacy restrictions if applicable
  if (channelConstraints && channelConstraints.isPrivate) {
    const allowed = channelConstraints.allowedRoleIds || [];
    const hasAllowedRole = memberRoleIds.some((id) => allowed.includes(id));
    if (!hasAllowedRole) {
      return false;
    }
  }

  // Check if any role grants the specific requested permission
  return memberRoles.some((r) => Boolean(r.permissions[permissionKey]));
}

/**
 * Mention parser to extract @mentions, @role, and #channel references from message text.
 */
export interface ExtractedMentions {
  userMentions: string[];
  roleMentions: string[];
  channelMentions: string[];
}

export function parseMentions(content: string): ExtractedMentions {
  const userMentions: string[] = [];
  const roleMentions: string[] = [];
  const channelMentions: string[] = [];

  // Match @username (alphanumeric and underscore)
  const userRegex = /@([a-zA-Z0-9_]+)/g;
  let match;
  while ((match = userRegex.exec(content)) !== null) {
    const name = match[1];
    if (name.toLowerCase() === 'everyone' || name.toLowerCase() === 'here' || name.toLowerCase() === 'admin') {
      roleMentions.push(name.toLowerCase());
    } else {
      userMentions.push(name);
    }
  }

  // Match #channel-name
  const channelRegex = /#([a-zA-Z0-9_-]+)/g;
  while ((match = channelRegex.exec(content)) !== null) {
    channelMentions.push(match[1]);
  }

  return {
    userMentions: Array.from(new Set(userMentions)),
    roleMentions: Array.from(new Set(roleMentions)),
    channelMentions: Array.from(new Set(channelMentions)),
  };
}

/**
 * Toggles an emoji reaction on a message for a given user.
 * Returns a new reaction dictionary with idempotency and immutability.
 */
export function toggleReaction(
  reactions: Record<string, ReactionGroup>,
  emoji: string,
  userId: string
): Record<string, ReactionGroup> {
  const updated = { ...reactions };
  const existingGroup = updated[emoji];

  if (!existingGroup) {
    // Add new reaction group
    updated[emoji] = {
      emoji,
      userIds: [userId],
    };
    return updated;
  }

  const userIndex = existingGroup.userIds.indexOf(userId);
  if (userIndex > -1) {
    // User already reacted: remove them
    const newUserIds = existingGroup.userIds.filter((id) => id !== userId);
    if (newUserIds.length === 0) {
      delete updated[emoji];
    } else {
      updated[emoji] = {
        ...existingGroup,
        userIds: newUserIds,
      };
    }
  } else {
    // User hasn't reacted: add them
    updated[emoji] = {
      ...existingGroup,
      userIds: [...existingGroup.userIds, userId],
    };
  }

  return updated;
}

/**
 * Validates whether an invite code is currently active and usable.
 */
export function validateInviteCode(invite: InviteCode, now: number): { valid: boolean; reason?: string } {
  if (invite.expiresAt !== null && now > invite.expiresAt) {
    return { valid: false, reason: 'Invite link has expired.' };
  }

  if (invite.maxUses !== null && invite.uses >= invite.maxUses) {
    return { valid: false, reason: 'Invite link has reached maximum usage limit.' };
  }

  return { valid: true };
}

/**
 * Formats timestamps into human-readable relative or calendar strings.
 */
export function formatTimeAgo(timestamp: number, now: number = Date.now()): string {
  const elapsed = Math.max(0, now - timestamp);
  const seconds = Math.floor(elapsed / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 45) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days}d ago`;

  const date = new Date(timestamp);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Formats timestamp into human-readable time (e.g. '12:45 PM')
 */
export function formatMessageTime(timestamp: number): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

/**
 * Safe markdown parser that escapes raw HTML tags to prevent XSS attacks
 * and converts standard markdown elements (*italic*, **bold**, `code`, ```block```, [link](url)).
 */
export function sanitizeAndParseMarkdown(text: string): string {
  if (!text) return '';

  // 1. Escape raw HTML entities
  let sanitized = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  // 2. Multiline code blocks ```lang\ncode```
  sanitized = sanitized.replace(
    /```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g,
    (_match, _lang, code) =>
      `<pre class="bg-black/40 border border-white/10 rounded-lg p-3 my-2 text-xs font-mono text-sky-300 overflow-x-auto"><code>${code.trim()}</code></pre>`
  );

  // 3. Inline code `code`
  sanitized = sanitized.replace(
    /`([^`]+)`/g,
    '<code class="bg-black/30 text-amber-300 font-mono text-xs px-1.5 py-0.5 rounded border border-white/10">$1</code>'
  );

  // 4. Bold **text**
  sanitized = sanitized.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-white">$1</strong>');

  // 5. Italic *text*
  sanitized = sanitized.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em class="italic">$1</em>');

  // 6. Strikethrough ~~text~~
  sanitized = sanitized.replace(/~~([^~]+)~~/g, '<del class="line-through text-slate-400">$1</del>');

  // 7. Safe Links [text](url) - strictly disallow javascript: and data:
  sanitized = sanitized.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-sky-400 hover:text-sky-300 underline underline-offset-2">$1</a>'
  );

  return sanitized;
}

/**
 * Filters and searches messages with author and text matching.
 */
export function filterMessages(
  messages: Message[],
  query: string,
  filterAuthorId?: string
): Message[] {
  const trimmed = query.trim().toLowerCase();

  return messages.filter((m) => {
    if (filterAuthorId && m.authorId !== filterAuthorId) {
      return false;
    }
    if (!trimmed) {
      return true;
    }
    return m.content.toLowerCase().includes(trimmed) || m.authorName.toLowerCase().includes(trimmed);
  });
}
