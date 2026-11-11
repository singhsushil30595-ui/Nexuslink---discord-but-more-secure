import React from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { Avatar } from '../common/Avatar.tsx';
import { ShieldAlert, ShieldCheck, Crown } from 'lucide-react';
import { CommunityRole, User } from '../../types/index.ts';

export const MemberList: React.FC = () => {
  const {
    currentCommunity,
    allUsers,
    setProfileModalUserId,
    mobileMemberListOpen,
  } = useApp();

  if (!currentCommunity) return null;

  // Get members belonging to current community
  const communityMembers = currentCommunity.members
    .map((m) => {
      const user = allUsers.find((u) => u.id === m.userId);
      const roles = currentCommunity.roles.filter((r) => m.roleIds.includes(r.id));
      const highestRole = roles.sort((a, b) => a.position - b.position)[0];
      return {
        member: m,
        user,
        highestRole,
      };
    })
    .filter((item): item is { member: any; user: User; highestRole: CommunityRole | undefined } => Boolean(item.user));

  // Separate online vs offline
  const onlineMembers = communityMembers.filter((m) => m.user.status !== 'offline');
  const offlineMembers = communityMembers.filter((m) => m.user.status === 'offline');

  // Group online members by role
  const groups: { title: string; count: number; members: typeof communityMembers; roleColor?: string }[] = [];

  // Group by hoisted roles
  currentCommunity.roles
    .filter((r) => r.isHoisted)
    .sort((a, b) => a.position - b.position)
    .forEach((role) => {
      const matched = onlineMembers.filter((m) => m.highestRole?.id === role.id);
      if (matched.length > 0) {
        groups.push({
          title: role.name,
          count: matched.length,
          members: matched,
          roleColor: role.color,
        });
      }
    });

  // Remaining online
  const remainingOnline = onlineMembers.filter(
    (m) => !m.highestRole || !m.highestRole.isHoisted
  );
  if (remainingOnline.length > 0) {
    groups.push({
      title: 'Online',
      count: remainingOnline.length,
      members: remainingOnline,
    });
  }

  // Offline group
  if (offlineMembers.length > 0) {
    groups.push({
      title: 'Offline',
      count: offlineMembers.length,
      members: offlineMembers,
    });
  }

  const getRoleBadge = (roleName?: string) => {
    if (!roleName) return null;
    const lower = roleName.toLowerCase();
    if (lower.includes('founder') || lower.includes('owner')) {
      return <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    }
    if (lower.includes('admin')) {
      return <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />;
    }
    if (lower.includes('mod')) {
      return <ShieldCheck className="w-3.5 h-3.5 text-blue-400 shrink-0" />;
    }
    return null;
  };

  return (
    <aside
      className={`w-60 bg-[#0d121c] border-l border-white/5 flex flex-col shrink-0 select-none overflow-y-auto custom-scrollbar p-3 gap-4 transition-all duration-200 z-30 ${
        mobileMemberListOpen
          ? 'fixed right-0 top-12 bottom-0 shadow-2xl flex'
          : 'hidden xl:flex h-[calc(100vh-48px)]'
      }`}
      aria-label="Community Member List"
    >
      {groups.map((group) => (
        <div key={group.title} className="flex flex-col gap-1">
          {/* Group Header */}
          <div className="flex items-center gap-1.5 px-2 text-[11px] font-bold text-slate-400 tracking-wider uppercase">
            <span>{group.title}</span>
            <span className="text-[10px] text-slate-400 font-mono">({group.count})</span>
          </div>

          {/* Members in Group */}
          <div className="flex flex-col gap-0.5">
            {group.members.map(({ user, highestRole }) => (
              <button
                key={user.id}
                onClick={() => setProfileModalUserId(user.id)}
                className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-white/5 transition-colors text-left group w-full"
                title={`${user.displayName} (@${user.username})`}
              >
                <Avatar
                  name={user.displayName}
                  color={user.avatarColor}
                  status={user.status}
                  size="sm"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      style={{ color: highestRole?.color || '#ffffff' }}
                      className="text-xs font-semibold truncate group-hover:underline"
                    >
                      {user.displayName}
                    </span>
                    {getRoleBadge(highestRole?.name)}
                  </div>
                  {user.customStatus && (
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">
                      {user.customStatus}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
};
