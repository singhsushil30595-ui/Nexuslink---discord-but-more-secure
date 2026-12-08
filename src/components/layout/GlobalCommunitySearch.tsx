import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  Search,
  Hash,
  Volume2,
  Video,
  Megaphone,
  MessagesSquare,
  Image as ImageIcon,
  User as UserIcon,
  MessageSquare,
  Clock,
  ArrowRight,
  X,
  CornerDownLeft,
  Command,
  Shield,
  Sparkles,
} from 'lucide-react';
import { Avatar } from '../common/Avatar.tsx';
import { formatTimeAgo } from '../../utils/pureLogic.ts';
import type { Channel, Message, User } from '../../types/index.ts';

interface GlobalCommunitySearchProps {
  isOpen: boolean;
  onClose: () => void;
}

type SearchCategory = 'all' | 'channels' | 'members' | 'messages';

interface ChannelResult {
  type: 'channel';
  item: Channel;
}

interface MemberResult {
  type: 'member';
  user: User;
  roleName?: string;
  roleColor?: string;
}

interface MessageResult {
  type: 'message';
  message: Message;
  channelName: string;
}

type SearchResultItem = ChannelResult | MemberResult | MessageResult;

export const GlobalCommunitySearch: React.FC<GlobalCommunitySearchProps> = ({ isOpen, onClose }) => {
  const {
    currentCommunity,
    channels,
    setCurrentChannelId,
    allUsers,
    messages,
    setProfileModalUserId,
    startDirectMessage,
    setCurrentConversationId,
    setCurrentCommunityId,
    conversations,
  } = useApp();

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Focus input whenever opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setActiveCategory('all');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Community channels
  const communityChannels = useMemo(() => {
    return channels || [];
  }, [channels]);

  // Channel map for fast lookup
  const channelMap = useMemo(() => {
    const map = new Map<string, Channel>();
    communityChannels.forEach((c) => map.set(c.id, c));
    return map;
  }, [communityChannels]);

  // Community members resolved to User objects with their highest role
  const communityMembers = useMemo(() => {
    if (!currentCommunity) {
      // In DMs/Home: show direct conversation contacts and users
      return allUsers.map((u) => ({ user: u, roleName: undefined, roleColor: undefined }));
    }

    const membersWithRoles: { user: User; roleName?: string; roleColor?: string }[] = [];
    currentCommunity.members.forEach((m) => {
      const user = allUsers.find((u) => u.id === m.userId);
      if (user) {
        // Find highest hoisted role or first role
        let highestRole = undefined;
        if (m.roleIds && m.roleIds.length > 0 && currentCommunity.roles) {
          highestRole = currentCommunity.roles.find((r) => m.roleIds.includes(r.id));
        }
        membersWithRoles.push({
          user,
          roleName: highestRole?.name,
          roleColor: highestRole?.color,
        });
      }
    });

    return membersWithRoles;
  }, [currentCommunity, allUsers]);

  // Community messages (filter all messages down to channels in this community)
  const communityMessages = useMemo(() => {
    if (currentCommunity) {
      const channelIds = new Set(communityChannels.map((c) => c.id));
      return messages.filter((m) => m.channelId && channelIds.has(m.channelId));
    }
    // If not in a community, search recent messages in current direct conversations
    return messages;
  }, [currentCommunity, communityChannels, messages]);

  // Filtered Results
  const { matchedChannels, matchedMembers, matchedMessages, flattenedResults } = useMemo(() => {
    const q = query.trim().toLowerCase();

    // If query starts with specific trigger prefixes
    const isChannelFilter = q.startsWith('#') || activeCategory === 'channels';
    const isMemberFilter = q.startsWith('@') || activeCategory === 'members';
    const isMessageFilter = q.startsWith('!') || q.startsWith('msg:') || activeCategory === 'messages';

    const cleanQuery = q.replace(/^[#@!]|^(msg:)/, '').trim();

    // 1. Filter Channels
    let chList: ChannelResult[] = [];
    if (!isMemberFilter && !isMessageFilter) {
      const filtered = communityChannels.filter((c) => {
        if (!cleanQuery) return true;
        return c.name.toLowerCase().includes(cleanQuery) || (c.topic && c.topic.toLowerCase().includes(cleanQuery));
      });
      chList = filtered.slice(0, 10).map((item) => ({ type: 'channel', item }));
    }

    // 2. Filter Members
    let memList: MemberResult[] = [];
    if (!isChannelFilter && !isMessageFilter) {
      const filtered = communityMembers.filter(({ user, roleName }) => {
        if (!cleanQuery) return true;
        return (
          user.displayName.toLowerCase().includes(cleanQuery) ||
          user.username.toLowerCase().includes(cleanQuery) ||
          (roleName && roleName.toLowerCase().includes(cleanQuery))
        );
      });
      memList = filtered.slice(0, 10).map(({ user, roleName, roleColor }) => ({
        type: 'member',
        user,
        roleName,
        roleColor,
      }));
    }

    // 3. Filter Messages
    let msgList: MessageResult[] = [];
    if (!isChannelFilter && !isMemberFilter && cleanQuery.length >= 1) {
      const filtered = communityMessages.filter((m) => {
        const textMatch = m.content.toLowerCase().includes(cleanQuery);
        const authorMatch = m.authorName.toLowerCase().includes(cleanQuery);
        return textMatch || authorMatch;
      });
      msgList = filtered.slice(0, 15).map((message) => {
        const ch = message.channelId ? channelMap.get(message.channelId) : undefined;
        return {
          type: 'message',
          message,
          channelName: ch ? ch.name : 'direct-message',
        };
      });
    }

    const flat: SearchResultItem[] = [];
    if (activeCategory === 'all' || activeCategory === 'channels') {
      flat.push(...chList);
    }
    if (activeCategory === 'all' || activeCategory === 'members') {
      flat.push(...memList);
    }
    if (activeCategory === 'all' || activeCategory === 'messages') {
      flat.push(...msgList);
    }

    return {
      matchedChannels: chList,
      matchedMembers: memList,
      matchedMessages: msgList,
      flattenedResults: flat,
    };
  }, [query, activeCategory, communityChannels, communityMembers, communityMessages, channelMap]);

  // Adjust selection bounds
  useEffect(() => {
    if (selectedIndex >= flattenedResults.length) {
      setSelectedIndex(Math.max(0, flattenedResults.length - 1));
    }
  }, [flattenedResults.length, selectedIndex]);

  // Scroll active item into view
  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.querySelector('[data-active="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  const handleSelectResult = (item: SearchResultItem) => {
    if (item.type === 'channel') {
      setCurrentChannelId(item.item.id);
      onClose();
    } else if (item.type === 'member') {
      setProfileModalUserId(item.user.id);
      onClose();
    } else if (item.type === 'message') {
      if (item.message.channelId) {
        setCurrentChannelId(item.message.channelId);
      } else if (item.message.conversationId) {
        setCurrentConversationId(item.message.conversationId);
      }
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1 < flattenedResults.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : flattenedResults.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (flattenedResults[selectedIndex]) {
        handleSelectResult(flattenedResults[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  const renderChannelIcon = (type: Channel['type']) => {
    switch (type) {
      case 'announcement':
        return <Megaphone className="w-4 h-4 text-amber-400 shrink-0" />;
      case 'voice':
        return <Volume2 className="w-4 h-4 text-sky-400 shrink-0" />;
      case 'video':
        return <Video className="w-4 h-4 text-sky-400 shrink-0" />;
      case 'forum':
        return <MessagesSquare className="w-4 h-4 text-cyan-400 shrink-0" />;
      case 'media':
        return <ImageIcon className="w-4 h-4 text-pink-400 shrink-0" />;
      default:
        return <Hash className="w-4 h-4 text-slate-400 shrink-0" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-14 sm:pt-20 px-3 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150 transition-colors"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Header Bar */}
        <div className="relative flex items-center px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <Search className="w-5 h-5 text-sky-400 shrink-0 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={
              currentCommunity
                ? `Search in ${currentCommunity.name} (channels, members, messages)...`
                : 'Search channels, friends, or messages...'
            }
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-subtle)] focus:outline-none"
          />

          {query && (
            <button
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 mr-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <kbd className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-[var(--text-muted)] bg-[var(--bg-input)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-md">
            ESC
          </kbd>
        </div>

        {/* Filter Chips Bar */}
        <div className="flex items-center gap-1.5 px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-app)] overflow-x-auto custom-scrollbar text-xs">
          <span className="text-[11px] text-[var(--text-muted)] font-semibold uppercase tracking-wider mr-1">Filter:</span>
          {(['all', 'channels', 'members', 'messages'] as SearchCategory[]).map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setSelectedIndex(0);
                }}
                className={`px-2.5 py-1 rounded-full font-medium transition-all capitalize text-[11px] cursor-pointer ${
                  isActive
                    ? 'water-pill text-[var(--text-primary)] font-bold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
                }`}
              >
                {cat === 'all'
                  ? 'All'
                  : cat === 'channels'
                  ? `Channels (${matchedChannels.length})`
                  : cat === 'members'
                  ? `Members (${matchedMembers.length})`
                  : `Messages (${matchedMessages.length})`}
              </button>
            );
          })}
        </div>

        {/* Results List */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-2 flex flex-col gap-1 custom-scrollbar">
          {flattenedResults.length === 0 ? (
            <div className="py-12 px-4 text-center flex flex-col items-center justify-center gap-2 text-slate-400">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500 mb-1">
                <Search className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-300">
                {query ? `No results found for "${query}"` : 'No items to display'}
              </p>
              <p className="text-xs text-[var(--text-muted)] max-w-sm">
                Try searching with prefixes: <span className="text-sky-400 font-mono">#</span> for channels,{' '}
                <span className="text-sky-400 font-mono">@</span> for members, or any keyword for message content.
              </p>
            </div>
          ) : (
            <>
              {/* Category: Channels */}
              {(activeCategory === 'all' || activeCategory === 'channels') && matchedChannels.length > 0 && (
                <div className="mb-2">
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                    <Hash className="w-3 h-3 text-sky-400" />
                    <span>Channels</span>
                    <span className="text-[var(--text-subtle)]">({matchedChannels.length})</span>
                  </div>
                  {matchedChannels.map((item) => {
                    const globalIdx = flattenedResults.indexOf(item);
                    const isSelected = globalIdx === selectedIndex;
                    return (
                      <button
                        key={`ch-${item.item.id}`}
                        data-active={isSelected}
                        onClick={() => handleSelectResult(item)}
                        onMouseEnter={() => setSelectedIndex(globalIdx)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-sky-500/15 border border-sky-500/35 text-[var(--text-primary)]'
                            : 'hover:bg-white/5 text-[var(--text-muted)] border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {renderChannelIcon(item.item.type)}
                          <div className="min-w-0">
                            <span className="text-xs font-semibold truncate block text-[var(--text-primary)]">{item.item.name}</span>
                            {item.item.topic && (
                              <span className="text-[10px] text-[var(--text-muted)] truncate block max-w-md">
                                {item.item.topic}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)] shrink-0 font-mono">
                          <span className="capitalize">{item.item.type}</span>
                          <ArrowRight className="w-3 h-3 text-[var(--text-subtle)]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Category: Members */}
              {(activeCategory === 'all' || activeCategory === 'members') && matchedMembers.length > 0 && (
                <div className="mb-2">
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                    <UserIcon className="w-3 h-3 text-sky-400" />
                    <span>Community Members</span>
                    <span className="text-[var(--text-subtle)]">({matchedMembers.length})</span>
                  </div>
                  {matchedMembers.map((item) => {
                    const globalIdx = flattenedResults.indexOf(item);
                    const isSelected = globalIdx === selectedIndex;
                    return (
                      <button
                        key={`mem-${item.user.id}`}
                        data-active={isSelected}
                        onClick={() => handleSelectResult(item)}
                        onMouseEnter={() => setSelectedIndex(globalIdx)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-sky-500/15 border border-sky-500/35 text-[var(--text-primary)]'
                            : 'hover:bg-white/5 text-[var(--text-muted)] border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar
                            name={item.user.displayName}
                            color={item.user.avatarColor}
                            status={item.user.status}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                                {item.user.displayName}
                              </span>
                              {item.roleName && (
                                <span
                                  className="text-[9px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider"
                                  style={{
                                    backgroundColor: `${item.roleColor || '#0284c7'}25`,
                                    color: item.roleColor || '#38bdf8',
                                  }}
                                >
                                  {item.roleName}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-[var(--text-muted)] block truncate">
                              @{item.user.username}
                              {item.user.customStatus ? ` • ${item.user.customStatus}` : ''}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)] shrink-0 font-mono">
                          <span>View Profile</span>
                          <ArrowRight className="w-3 h-3 text-[var(--text-subtle)]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Category: Messages */}
              {(activeCategory === 'all' || activeCategory === 'messages') && matchedMessages.length > 0 && (
                <div className="mb-2">
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                    <MessageSquare className="w-3 h-3 text-sky-400" />
                    <span>Matching Messages</span>
                    <span className="text-[var(--text-subtle)]">({matchedMessages.length})</span>
                  </div>
                  {matchedMessages.map((item) => {
                    const globalIdx = flattenedResults.indexOf(item);
                    const isSelected = globalIdx === selectedIndex;
                    return (
                      <button
                        key={`msg-${item.message.id}`}
                        data-active={isSelected}
                        onClick={() => handleSelectResult(item)}
                        onMouseEnter={() => setSelectedIndex(globalIdx)}
                        className={`w-full flex items-start justify-between px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-sky-500/15 border border-sky-500/35 text-[var(--text-primary)]'
                            : 'hover:bg-white/5 text-[var(--text-muted)] border border-transparent'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <Avatar
                            name={item.message.authorName}
                            color={item.message.authorColor}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-[var(--text-primary)]">
                                {item.message.authorName}
                              </span>
                              <span className="water-badge">
                                #{item.channelName}
                              </span>
                              <span className="text-[10px] text-[var(--text-subtle)]">
                                {formatTimeAgo(item.message.createdAt)}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--text-muted)] truncate mt-0.5 max-w-lg">
                              {item.message.content}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)] shrink-0 font-mono mt-1">
                          <span>Jump</span>
                          <ArrowRight className="w-3 h-3 text-[var(--text-subtle)]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer shortcuts hint */}
        <div className="px-4 py-2 bg-[#080b13] border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/10 text-[10px] text-slate-300">
                ↑
              </kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/10 text-[10px] text-slate-300">
                ↓
              </kbd>{' '}
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/10 text-[10px] text-slate-300">
                ↵
              </kbd>{' '}
              Open
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-slate-500 text-[10px]">
            <span>{currentCommunity ? currentCommunity.name : 'PulseGrid'}</span>
            <span>•</span>
            <span>{flattenedResults.length} results</span>
          </div>
        </div>
      </div>
    </div>
  );
};
