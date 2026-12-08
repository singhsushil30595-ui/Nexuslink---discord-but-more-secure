import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  X,
  Sliders,
  Shield,
  FileText,
  UserX,
  Link,
  Trash2,
  Plus,
  Check,
} from 'lucide-react';
import { CommunityPermissions, CommunityRole } from '../../types/index.ts';
import { formatTimeAgo } from '../../utils/pureLogic.ts';

export const ServerSettingsModal: React.FC = () => {
  const {
    isServerSettingsOpen,
    setIsServerSettingsOpen,
    currentCommunity,
    createRole,
    updateRole,
    deleteRole,
    auditLogs,
    bans,
    unbanMember,
    createInvite,
    deleteCommunity,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'roles' | 'audit' | 'bans' | 'invites'>('overview');

  // Overview edit state
  const [serverName, setServerName] = useState(currentCommunity?.name || '');
  const [serverDescription, setServerDescription] = useState(currentCommunity?.description || '');

  // Role editor state
  const [selectedRoleId, setSelectedRoleId] = useState<string>(
    currentCommunity?.roles[0]?.id || ''
  );
  const [editingRole, setEditingRole] = useState<CommunityRole | null>(
    currentCommunity?.roles[0] || null
  );

  if (!isServerSettingsOpen || !currentCommunity) return null;

  const handleSelectRole = (role: CommunityRole) => {
    setSelectedRoleId(role.id);
    setEditingRole({ ...role });
  };

  const handlePermissionToggle = (permKey: keyof CommunityPermissions) => {
    if (!editingRole) return;
    setEditingRole({
      ...editingRole,
      permissions: {
        ...editingRole.permissions,
        [permKey]: !editingRole.permissions[permKey],
      },
    });
  };

  const handleSaveRole = () => {
    if (!editingRole) return;
    updateRole(editingRole.id, editingRole);
    addToast('Role saved successfully', 'success');
  };

  const handleCreateNewRole = () => {
    createRole({
      name: 'New Custom Role',
      color: '#38bdf8',
      isHoisted: true,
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
    });
  };

  const communityAuditLogs = auditLogs.filter((l) => l.communityId === currentCommunity.id);
  const communityBans = bans.filter((b) => b.communityId === currentCommunity.id);

  const permissionList: { key: keyof CommunityPermissions; label: string; desc: string }[] = [
    { key: 'manageCommunity', label: 'Administrator', desc: 'Grants absolute administrative bypass over all permissions' },
    { key: 'manageChannels', label: 'Manage Channels', desc: 'Allows creating, editing, and deleting text and voice channels' },
    { key: 'manageRoles', label: 'Manage Roles', desc: 'Allows creating and customizing roles below this role' },
    { key: 'manageMessages', label: 'Manage Messages', desc: 'Allows deleting and pinning messages sent by other members' },
    { key: 'kickMembers', label: 'Kick Members', desc: 'Allows kicking lower-ranked members from the server' },
    { key: 'banMembers', label: 'Ban Members', desc: 'Allows permanently banning members from the server' },
    { key: 'timeoutMembers', label: 'Timeout Members', desc: 'Allows temporarily restricting members from sending messages' },
    { key: 'viewAuditLogs', label: 'View Audit Logs', desc: 'Allows viewing historical moderation and channel actions' },
    { key: 'sendMessages', label: 'Send Messages', desc: 'Allows posting messages in text channels' },
    { key: 'attachFiles', label: 'Attach Files & Media', desc: 'Allows uploading images, audio, video, and documents' },
    { key: 'addReactions', label: 'Add Reactions', desc: 'Allows reacting to messages with emojis' },
    { key: 'mentionRoles', label: 'Mention Roles', desc: 'Allows triggering notifications for @everyone and custom roles' },
    { key: 'connectVoice', label: 'Connect to Voice', desc: 'Allows joining voice and video channels' },
    { key: 'speakVoice', label: 'Speak in Voice', desc: 'Allows broadcasting microphone audio in voice rooms' },
    { key: 'shareScreen', label: 'Video & Screen Sharing', desc: 'Allows turning on webcam and sharing screen' },
    { key: 'manageVoice', label: 'Manage Voice Rooms', desc: 'Allows muting and disconnecting other participants' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 sm:p-6">
      <div className="w-full max-w-5xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl shadow-2xl flex flex-col md:flex-row h-[85vh] overflow-hidden animate-in fade-in zoom-in-95">
        {/* Navigation Rail */}
        <div className="w-full md:w-56 bg-[var(--bg-rail)] border-r border-[var(--border-subtle)] p-4 flex flex-col gap-1 shrink-0">
          <div className="px-3 py-2 text-[11px] font-bold text-[var(--text-muted)] tracking-wider uppercase mb-1 truncate">
            {currentCommunity.name}
          </div>

          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'water-pill'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('roles')}
            className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'roles'
                ? 'water-pill'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Roles ({currentCommunity.roles.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'audit'
                ? 'water-pill'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Audit Log</span>
          </button>

          <button
            onClick={() => setActiveTab('bans')}
            className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'bans'
                ? 'water-pill'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <UserX className="w-4 h-4" />
            <span>Bans ({communityBans.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('invites')}
            className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'invites'
                ? 'water-pill'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <Link className="w-4 h-4" />
            <span>Invites</span>
          </button>

          <div className="mt-auto pt-4 border-t border-[var(--border-subtle)]">
            <button
              onClick={() => {
                if (window.confirm(`Are you sure you want to delete "${currentCommunity.name}"? This cannot be undone.`)) {
                  deleteCommunity(currentCommunity.id);
                  setIsServerSettingsOpen(false);
                }
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 w-full transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Server</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar bg-[var(--bg-canvas)]">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
            <div>
              <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
                {activeTab === 'overview' && 'Server Overview'}
                {activeTab === 'roles' && 'Roles & Permissions'}
                {activeTab === 'audit' && 'Audit Log'}
                {activeTab === 'bans' && 'Banned Members'}
                {activeTab === 'invites' && 'Active Invites'}
              </h1>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Manage and customize {currentCommunity.name} settings.
              </p>
            </div>
            <button
              onClick={() => setIsServerSettingsOpen(false)}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close server settings"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* TAB: Overview */}
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-4 max-w-lg">
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">Server Name</label>
                <input
                  type="text"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">Server Description</label>
                <textarea
                  rows={3}
                  value={serverDescription}
                  onChange={(e) => setServerDescription(e.target.value)}
                  className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-3 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col gap-2">
                <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">Safety & Moderation</span>
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  Explicit media filter is set to <strong>Scan all media from members</strong>. Slow mode: 0s.
                </p>
              </div>

              <button
                onClick={() => addToast('Server overview updated', 'success')}
                className="self-start px-5 py-2.5 rounded-xl water-btn-primary text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          )}

          {/* TAB: Roles */}
          {activeTab === 'roles' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">Roles & Permissions</h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Configure granular permissions and hierarchy for server members.
                  </p>
                </div>

                <button
                  onClick={handleCreateNewRole}
                  className="px-4 py-2 water-btn-primary text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Role</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {/* Role List */}
                <div className="flex flex-col gap-1 max-h-96 overflow-y-auto custom-scrollbar pr-1">
                  {currentCommunity.roles.map((role) => (
                    <button
                      key={role.id}
                      onClick={() => handleSelectRole(role)}
                      className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        selectedRoleId === role.id
                          ? 'border-sky-400 bg-sky-500/15 text-[var(--text-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          style={{ backgroundColor: role.color }}
                          className="w-3 h-3 rounded-full shrink-0"
                        />
                        <span className="text-xs font-semibold truncate">{role.name}</span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Role Details & Permissions */}
                {editingRole && (
                  <div className="col-span-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 flex flex-col gap-4 max-h-[550px] overflow-y-auto custom-scrollbar">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 pr-4">
                        <label className="text-[11px] font-semibold text-[var(--text-muted)] mb-1 block">Role Name</label>
                        <input
                          type="text"
                          value={editingRole.name}
                          onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                          className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-sky-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-[var(--text-muted)] mb-1 block">Color</label>
                        <input
                          type="color"
                          value={editingRole.color}
                          onChange={(e) => setEditingRole({ ...editingRole, color: e.target.value })}
                          className="w-10 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 border-t border-[var(--border-subtle)] pt-3">
                      <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
                        Role Permissions
                      </span>

                      {permissionList.map((perm) => (
                        <label
                          key={perm.key}
                          className="flex items-start justify-between p-2 rounded-xl bg-[var(--bg-canvas)] hover:border-sky-500/30 border border-transparent transition-colors cursor-pointer"
                        >
                          <div className="pr-4">
                            <div className="text-xs font-semibold text-[var(--text-primary)]">{perm.label}</div>
                            <div className="text-[10px] text-[var(--text-muted)] mt-0.5">{perm.desc}</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={Boolean(editingRole.permissions[perm.key])}
                            onChange={() => handlePermissionToggle(perm.key)}
                            className="w-4 h-4 mt-1 accent-sky-500 rounded"
                          />
                        </label>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
                      <button
                        onClick={() => deleteRole(editingRole.id)}
                        className="px-3 py-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 text-xs font-semibold cursor-pointer"
                      >
                        Delete Role
                      </button>

                      <button
                        onClick={handleSaveRole}
                        className="px-5 py-2 water-btn-primary text-white rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Save Role
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: Audit Log */}
          {activeTab === 'audit' && (
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">Audit Logs</h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Tamper-proof record of all moderation, channel, and permission actions.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                {communityAuditLogs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[var(--text-muted)]">
                    No moderation actions recorded yet.
                  </div>
                ) : (
                  communityAuditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-sky-400">{log.action}</span>
                          <span className="text-xs text-[var(--text-secondary)]">by <strong>{log.actorName}</strong></span>
                        </div>
                        <span className="text-[11px] text-[var(--text-muted)] font-mono">
                          {formatTimeAgo(log.timestamp, Date.now())}
                        </span>
                      </div>
                      {log.targetName && (
                        <div className="text-xs text-[var(--text-secondary)]">
                          Target: <span className="font-semibold text-[var(--text-primary)]">{log.targetName}</span>
                        </div>
                      )}
                      {log.reason && (
                        <div className="text-xs text-[var(--text-muted)] italic">"{log.reason}"</div>
                      )}
                      {log.details && (
                        <div className="text-[11px] text-[var(--text-muted)] font-mono">{log.details}</div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: Bans */}
          {activeTab === 'bans' && (
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">Banned Users</h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Manage accounts prohibited from re-entering this community.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                {communityBans.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[var(--text-muted)]">
                    No members are currently banned from this server.
                  </div>
                ) : (
                  communityBans.map((ban) => (
                    <div
                      key={ban.id}
                      className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-[var(--text-primary)]">{ban.userName}</div>
                        <div className="text-[11px] text-rose-400 mt-0.5">Reason: {ban.reason}</div>
                        <div className="text-[10px] text-[var(--text-muted)] font-mono">
                          Banned by {ban.bannedBy} · {formatTimeAgo(ban.bannedAt, Date.now())}
                        </div>
                      </div>
                      <button
                        onClick={() => unbanMember(ban.userId)}
                        className="px-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] hover:bg-white/10 text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
                      >
                        Revoke Ban
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: Invites */}
          {activeTab === 'invites' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">Invite Links</h2>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Track invite link usage counts and create new codes.
                  </p>
                </div>
                <button
                  onClick={() => createInvite(currentCommunity.id)}
                  className="px-4 py-2 water-btn-primary text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Generate New Link</span>
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {currentCommunity.invites.map((inv) => (
                  <div
                    key={inv.code}
                    className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-mono font-bold text-sky-400">{inv.code}</div>
                      <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        Used <strong className="text-[var(--text-primary)] font-mono">{inv.uses}</strong> times ·{' '}
                        {inv.expiresAt ? `Expires in ${formatTimeAgo(inv.expiresAt, Date.now())}` : 'Never expires'}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(inv.code);
                        addToast(`Copied invite code ${inv.code}`, 'info');
                      }}
                      className="px-3.5 py-1.5 bg-[var(--bg-canvas)] hover:border-sky-500/40 border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-semibold rounded-xl cursor-pointer"
                    >
                      Copy Code
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
