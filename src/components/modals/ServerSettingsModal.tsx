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
      <div className="w-full max-w-5xl bg-slate-950 border border-white/10 rounded-3xl shadow-2xl flex flex-col md:flex-row h-[85vh] overflow-hidden animate-in fade-in zoom-in-95">
        {/* Navigation Rail */}
        <div className="w-full md:w-56 bg-slate-900/80 border-r border-white/5 p-4 flex flex-col gap-1 shrink-0">
          <div className="px-3 py-2 text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1 truncate">
            {currentCommunity.name}
          </div>

          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'overview' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Overview</span>
          </button>

          <button
            onClick={() => setActiveTab('roles')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'roles' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Roles ({currentCommunity.roles.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'audit' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Audit Log</span>
          </button>

          <button
            onClick={() => setActiveTab('bans')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'bans' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <UserX className="w-4 h-4" />
            <span>Bans ({communityBans.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('invites')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'invites' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Link className="w-4 h-4" />
            <span>Invites</span>
          </button>

          <div className="mt-auto pt-4 border-t border-white/5">
            <button
              onClick={() => {
                if (window.confirm(`Are you sure you want to delete "${currentCommunity.name}"? This cannot be undone.`)) {
                  deleteCommunity(currentCommunity.id);
                  setIsServerSettingsOpen(false);
                }
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors w-full"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Server</span>
            </button>
          </div>
        </div>

        {/* Content Pane */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar relative bg-[#0b0e17]">
          {/* Close button */}
          <button
            onClick={() => setIsServerSettingsOpen(false)}
            className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close server settings"
          >
            <X className="w-5 h-5" />
          </button>

          {/* TAB: Overview */}
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-5 max-w-xl">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Server Overview</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Update server identity, descriptions, and safety verification.
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Server Name</label>
                <input
                  type="text"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Server Description</label>
                <textarea
                  rows={3}
                  value={serverDescription}
                  onChange={(e) => setServerDescription(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 flex flex-col gap-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider">Safety & Moderation</span>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Explicit media filter is set to <strong>Scan all media from members</strong>. Slow mode: 0s.
                </p>
              </div>

              <button
                onClick={() => addToast('Server overview updated', 'success')}
                className="self-start px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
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
                  <h2 className="text-xl font-bold text-white tracking-tight">Roles & Permissions</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Configure granular permissions and hierarchy for server members.
                  </p>
                </div>

                <button
                  onClick={handleCreateNewRole}
                  className="px-3.5 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-500 flex items-center gap-1.5 shadow-md"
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
                      className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-colors ${
                        selectedRoleId === role.id
                          ? 'border-indigo-500 bg-indigo-600/20 text-white'
                          : 'border-white/5 bg-slate-900 text-slate-300 hover:bg-white/5'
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
                  <div className="col-span-2 bg-slate-900 border border-white/10 rounded-2xl p-5 flex flex-col gap-4 max-h-[550px] overflow-y-auto custom-scrollbar">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 pr-4">
                        <label className="text-[11px] font-semibold text-slate-400 mb-1 block">Role Name</label>
                        <input
                          type="text"
                          value={editingRole.name}
                          onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                          className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-400 mb-1 block">Color</label>
                        <input
                          type="color"
                          value={editingRole.color}
                          onChange={(e) => setEditingRole({ ...editingRole, color: e.target.value })}
                          className="w-10 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 border-t border-white/10 pt-3">
                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                        Role Permissions
                      </span>

                      {permissionList.map((perm) => (
                        <label
                          key={perm.key}
                          className="flex items-start justify-between p-2 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 transition-colors cursor-pointer"
                        >
                          <div className="pr-4">
                            <div className="text-xs font-semibold text-white">{perm.label}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{perm.desc}</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={Boolean(editingRole.permissions[perm.key])}
                            onChange={() => handlePermissionToggle(perm.key)}
                            className="w-4 h-4 mt-1 accent-indigo-600 rounded"
                          />
                        </label>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-white/10">
                      <button
                        onClick={() => deleteRole(editingRole.id)}
                        className="px-3 py-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 text-xs font-semibold"
                      >
                        Delete Role
                      </button>

                      <button
                        onClick={handleSaveRole}
                        className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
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
                <h2 className="text-xl font-bold text-white tracking-tight">Audit Logs</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tamper-proof record of all moderation, channel, and permission actions.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                {communityAuditLogs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No moderation actions recorded yet.
                  </div>
                ) : (
                  communityAuditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3.5 rounded-2xl bg-slate-900 border border-white/5 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-indigo-400">{log.action}</span>
                          <span className="text-xs text-slate-300">by <strong>{log.actorName}</strong></span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {formatTimeAgo(log.timestamp, Date.now())}
                        </span>
                      </div>
                      {log.targetName && (
                        <div className="text-xs text-slate-300">
                          Target: <span className="font-semibold text-white">{log.targetName}</span>
                        </div>
                      )}
                      {log.reason && (
                        <div className="text-xs text-slate-400 italic">"{log.reason}"</div>
                      )}
                      {log.details && (
                        <div className="text-[11px] text-slate-400 font-mono">{log.details}</div>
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
                <h2 className="text-xl font-bold text-white tracking-tight">Banned Users</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Manage accounts prohibited from re-entering this community.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                {communityBans.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No members are currently banned from this server.
                  </div>
                ) : (
                  communityBans.map((ban) => (
                    <div
                      key={ban.id}
                      className="p-3.5 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-xs font-bold text-white">{ban.userName}</div>
                        <div className="text-[11px] text-rose-400 mt-0.5">Reason: {ban.reason}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Banned by {ban.bannedBy} · {formatTimeAgo(ban.bannedAt, Date.now())}
                        </div>
                      </div>
                      <button
                        onClick={() => unbanMember(ban.userId)}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors"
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
                  <h2 className="text-xl font-bold text-white tracking-tight">Invite Links</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Track invite link usage counts and create new codes.
                  </p>
                </div>
                <button
                  onClick={() => createInvite(currentCommunity.id)}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Generate New Link</span>
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {currentCommunity.invites.map((inv) => (
                  <div
                    key={inv.code}
                    className="p-3.5 rounded-2xl bg-slate-900 border border-white/5 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-mono font-bold text-indigo-300">{inv.code}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Used <strong className="text-white font-mono">{inv.uses}</strong> times ·{' '}
                        {inv.expiresAt ? `Expires in ${formatTimeAgo(inv.expiresAt, Date.now())}` : 'Never expires'}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(inv.code);
                        addToast(`Copied invite code ${inv.code}`, 'info');
                      }}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl"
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
