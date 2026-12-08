import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  X,
  MessageSquare,
  Phone,
  ShieldAlert,
  Ban,
  Clock,
  UserX,
  Flag,
  Calendar,
} from 'lucide-react';
import { Avatar } from '../common/Avatar.tsx';
import { formatTimeAgo } from '../../utils/pureLogic.ts';

export const UserProfileModal: React.FC = () => {
  const {
    profileModalUserId,
    setProfileModalUserId,
    allUsers,
    currentUser,
    currentCommunity,
    startDirectMessage,
    joinVoiceChannel,
    kickMember,
    banMember,
    timeoutMember,
    blockUser,
    unblockUser,
    submitReport,
    userHasPermission,
    addToast,
  } = useApp();

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  if (!profileModalUserId) return null;

  const targetUser = allUsers.find((u) => u.id === profileModalUserId);
  if (!targetUser) return null;

  const isSelf = targetUser.id === currentUser.id;
  const isBlocked = currentUser.blockedUserIds?.includes(targetUser.id);

  // Moderator permissions
  const canKick = !isSelf && userHasPermission('kickMembers');
  const canBan = !isSelf && userHasPermission('banMembers');
  const canTimeout = !isSelf && userHasPermission('timeoutMembers');

  // Member roles in current community
  const memberRecord = currentCommunity?.members.find((m) => m.userId === targetUser.id);
  const userRoles = currentCommunity
    ? currentCommunity.roles.filter((r) => memberRecord?.roleIds.includes(r.id))
    : [];

  const handleStartDM = () => {
    startDirectMessage(targetUser.id);
    setProfileModalUserId(null);
  };

  const handleStartCall = () => {
    if (currentCommunity) {
      const voiceChan = currentCommunity.channels.find(
        (c) => c.type === 'voice' || c.type === 'video'
      );
      if (voiceChan) {
        joinVoiceChannel(voiceChan.id);
        setProfileModalUserId(null);
      } else {
        addToast('No voice channel available in current community', 'warning');
      }
    } else {
      addToast('Join a voice room to start audio call', 'info');
    }
  };

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    submitReport(targetUser.id, reportReason.trim());
    setReportModalOpen(false);
    setReportReason('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95">
        {/* Banner */}
        <div
          style={{ backgroundColor: targetUser.bannerColor || targetUser.avatarColor || '#0284c7' }}
          className="h-24 w-full relative"
        >
          <button
            onClick={() => setProfileModalUserId(null)}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-black/40 text-white hover:bg-black/70 transition-colors cursor-pointer"
            aria-label="Close user profile"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Card Body */}
        <div className="px-5 pb-5 pt-0 flex flex-col gap-4 -mt-10">
          {/* Avatar & Online status */}
          <div className="flex items-end justify-between">
            <Avatar
              name={targetUser.displayName}
              color={targetUser.avatarColor}
              avatarUrl={targetUser.avatarUrl}
              status={targetUser.status}
              size="xl"
              className="ring-4 ring-[var(--bg-surface)] shadow-xl"
            />

            {!isSelf && (
              <div className="flex items-center gap-2 pt-10">
                <button
                  onClick={handleStartDM}
                  className="water-btn-primary px-3.5 py-2 rounded-xl text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md"
                  title="Direct Message"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Message</span>
                </button>

                <button
                  onClick={handleStartCall}
                  className="water-bubble w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
                  title="Voice Call"
                  aria-label="Voice Call"
                >
                  <Phone className="w-4 h-4 text-sky-400" />
                </button>
              </div>
            )}
          </div>

          {/* User Name & Bio */}
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] tracking-tight">{targetUser.displayName}</h2>
            <div className="text-xs text-[var(--text-muted)] font-mono">@{targetUser.username}</div>
            {targetUser.customStatus && (
              <div className="text-xs text-sky-400 font-medium mt-1">
                {targetUser.customStatus}
              </div>
            )}
          </div>

          {targetUser.bio && (
            <div className="p-3 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] leading-relaxed">
              <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block mb-1">About Me</span>
              {targetUser.bio}
            </div>
          )}

          {/* Member since & Mutual Roles */}
          <div className="flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-3">
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <span>Joined PulseGrid {formatTimeAgo(targetUser.createdAt, Date.now())}</span>
            </div>

            {userRoles.length > 0 && (
              <div>
                <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wider block mb-1.5">
                  Roles in {currentCommunity?.name}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {userRoles.map((role) => (
                    <span
                      key={role.id}
                      style={{ borderColor: `${role.color}40`, color: role.color }}
                      className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg border bg-white/[0.03] flex items-center gap-1.5"
                    >
                      <span
                        style={{ backgroundColor: role.color }}
                        className="w-1.5 h-1.5 rounded-full"
                      />
                      <span>{role.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Moderation & Safety Actions */}
          {!isSelf && (
            <div className="border-t border-[var(--border-subtle)] pt-3 flex flex-wrap gap-2">
              {canKick && (
                <button
                  onClick={() => {
                    const reason = window.prompt(`Reason for kicking ${targetUser.displayName}:`);
                    if (reason !== null) kickMember(targetUser.id, reason || 'Kicked by moderator');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <ShieldAlert className="w-3 h-3" />
                  <span>Kick</span>
                </button>
              )}

              {canBan && (
                <button
                  onClick={() => {
                    const reason = window.prompt(`Reason for banning ${targetUser.displayName}:`);
                    if (reason !== null) banMember(targetUser.id, reason || 'Banned by administrator');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Ban className="w-3 h-3" />
                  <span>Ban</span>
                </button>
              )}

              {canTimeout && (
                <button
                  onClick={() => {
                    const mins = window.prompt(`Timeout duration in minutes (e.g. 60):`, '60');
                    if (mins) timeoutMember(targetUser.id, Number(mins) || 60, 'Temporary timeout');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Clock className="w-3 h-3" />
                  <span>Timeout</span>
                </button>
              )}

              <button
                onClick={() => (isBlocked ? unblockUser(targetUser.id) : blockUser(targetUser.id))}
                className="px-2.5 py-1 rounded-lg bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer"
              >
                <UserX className="w-3 h-3" />
                <span>{isBlocked ? 'Unblock' : 'Block'}</span>
              </button>

              <button
                onClick={() => setReportModalOpen(true)}
                className="px-2.5 py-1 rounded-lg bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-rose-400 text-xs font-semibold transition-colors flex items-center gap-1 ml-auto cursor-pointer"
              >
                <Flag className="w-3 h-3" />
                <span>Report</span>
              </button>
            </div>
          )}
        </div>

        {/* Report Dialog */}
        {reportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <form
              onSubmit={handleReport}
              className="w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 flex flex-col gap-3 animate-in fade-in zoom-in-95"
            >
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Report {targetUser.displayName}</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Please specify the reason for this report. Moderation will review recent logs.
              </p>
              <textarea
                required
                rows={3}
                placeholder="Reason (harassment, spam, inappropriate content)..."
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
