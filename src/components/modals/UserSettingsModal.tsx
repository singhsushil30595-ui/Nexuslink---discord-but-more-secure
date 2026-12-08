import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  X,
  User as UserIcon,
  Mic,
  Palette,
  Bell,
  Shield,
  RotateCcw,
  Check,
  Volume2,
  Users,
  Download,
  Monitor,
  Smartphone,
  Terminal,
  Code2,
  CheckCircle2,
  LogOut,
  Trash2,
  Cloud,
  ShieldCheck,
  KeyRound,
  Database,
} from 'lucide-react';
import { Avatar } from '../common/Avatar.tsx';
import { AudioMeter } from '../common/AudioMeter.tsx';
import { webrtcService, AvailableDevices } from '../../services/webrtc.ts';
import { storageService } from '../../services/storage.ts';
import { contactService } from '../../services/contactService.ts';
import { normalizePhoneNumber } from '../../utils/phoneUtils.ts';

export const UserSettingsModal: React.FC = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    setIsCloudSqlDashboardOpen,
    currentUser,
    updateProfile,
    settings,
    updateSettings,
    allUsers,
    switchUser,
    registerUser,
    unblockUser,
    addToast,
    logoutUser,
    deleteUserAccount,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'profile' | 'voice' | 'appearance' | 'notifications' | 'privacy' | 'accounts'
  >('profile');

  // Profile Form state
  const [displayName, setDisplayName] = useState(currentUser.displayName);
  const [bio, setBio] = useState(currentUser.bio || '');
  const [customStatus, setCustomStatus] = useState(currentUser.customStatus || '');
  const [avatarColor, setAvatarColor] = useState(currentUser.avatarColor);
  const [bannerColor, setBannerColor] = useState(currentUser.bannerColor || '#4f46e5');

  const [phoneNumber, setPhoneNumber] = useState(currentUser.phoneNumber || '');
  const [discoverableByContact, setDiscoverableByContact] = useState(currentUser.discoverableByContact !== false);

  // New Account state
  const [newUsername, setNewUsername] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [contactConsent, setContactConsent] = useState(contactService.hasUserConsented());

  // Audio/Video devices
  const [devices, setDevices] = useState<AvailableDevices>({
    audioInputs: [],
    audioOutputs: [],
    videoInputs: [],
  });

  const [isTestingMic, setIsTestingMic] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (isSettingsOpen) {
      webrtcService.getDevices().then(setDevices);
      setContactConsent(contactService.hasUserConsented());
      setIsConfirmingDelete(false);
    }
  }, [isSettingsOpen]);

  if (!isSettingsOpen) return null;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      setIsSettingsOpen(false);
      await logoutUser();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setIsSettingsOpen(false);
      await deleteUserAccount();
    } catch (err) {
      console.error('Delete account error:', err);
      addToast('Failed to delete account. Please try again.', 'error');
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phoneNumber.trim() ? normalizePhoneNumber(phoneNumber.trim()).e164 : undefined;
    updateProfile({
      displayName,
      bio,
      customStatus,
      avatarColor,
      bannerColor,
      phoneNumber: cleanPhone,
      discoverableByContact,
    });
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newDisplayName.trim()) return;
    registerUser(
      newUsername.trim(),
      newDisplayName.trim(),
      newEmail.trim() || `${newUsername.trim()}@pulsegrid.net`,
      newPhone.trim() || undefined
    );
    setNewUsername('');
    setNewDisplayName('');
    setNewEmail('');
    setNewPhone('');
  };

  const handleToggleMicTest = async () => {
    if (isTestingMic) {
      setIsTestingMic(false);
    } else {
      setIsTestingMic(true);
      await webrtcService.startAudio(settings.micDeviceId);
    }
  };

  const colorPresets = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#e11d48', '#3b82f6'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 sm:p-6">
      <div className="w-full max-w-4xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-3xl shadow-2xl flex flex-col md:flex-row h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 transition-colors">
        {/* Left Navigation Sidebar */}
        <div className="w-full md:w-60 bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)] p-4 flex flex-col gap-1 shrink-0">
          <div className="px-3 py-2 text-[11px] font-bold text-[var(--text-muted)] tracking-wider uppercase mb-1">
            User Settings
          </div>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'water-pill text-[var(--text-primary)] font-bold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>My Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('voice')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'voice'
                ? 'water-pill text-[var(--text-primary)] font-bold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>Voice & Video</span>
          </button>

          <button
            onClick={() => setActiveTab('appearance')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'appearance'
                ? 'water-pill text-[var(--text-primary)] font-bold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>Appearance</span>
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'notifications'
                ? 'water-pill text-[var(--text-primary)] font-bold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Notifications</span>
          </button>

          <button
            onClick={() => setActiveTab('privacy')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'privacy'
                ? 'water-pill text-[var(--text-primary)] font-bold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Privacy & Safety</span>
          </button>

          <button
            onClick={() => setActiveTab('accounts')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'accounts'
                ? 'water-pill text-[var(--text-primary)] font-bold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-sky-400" />
            <span>Account & Security</span>
          </button>



          <div className="mt-auto pt-4 border-t border-[var(--border-subtle)] flex flex-col gap-1.5">
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:bg-white/10 hover:text-[var(--text-primary)] transition-colors w-full cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{isLoggingOut ? 'Logging out...' : 'Log Out'}</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('accounts');
                setIsConfirmingDelete(true);
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors w-full cursor-pointer"
            >
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Delete Account</span>
            </button>
          </div>
        </div>

        {/* Right Content Pane */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar relative bg-[var(--bg-canvas)]">
          {/* Close button */}
          <button
            onClick={() => {
              if (isTestingMic) setIsTestingMic(false);
              setIsSettingsOpen(false);
            }}
            className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close settings"
          >
            <X className="w-5 h-5" />
          </button>

          {/* TAB 1: Profile */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="flex flex-col gap-5 max-w-xl">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">User Profile</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Customize how you appear across communities and direct messages.
                </p>
              </div>

              {/* Profile Preview Card */}
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-slate-900 shadow-xl">
                <div style={{ backgroundColor: bannerColor }} className="h-20 w-full" />
                <div className="p-4 flex items-end gap-3 -mt-8">
                  <Avatar name={displayName} color={avatarColor} size="lg" status={currentUser.status} />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-white truncate">{displayName}</h3>
                    <div className="text-xs text-slate-400">@{currentUser.username}</div>
                  </div>
                </div>
                {customStatus && (
                  <div className="px-4 pb-3 text-xs text-sky-400 font-medium">
                    {customStatus}
                  </div>
                )}
              </div>

              {/* Display Name */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">Display Name</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {/* Custom Status */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">Status Message</label>
                <input
                  type="text"
                  placeholder="e.g. 🚀 Shipping code / In a meeting"
                  value={customStatus}
                  onChange={(e) => setCustomStatus(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {/* Phone Number for Contact Discovery */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">
                  Phone Number (for Friend Discovery)
                </label>
                <input
                  type="tel"
                  placeholder="e.g. +91 98765 43210 or +1 (555) 234-5678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <p className="text-[10px] text-[var(--text-muted)] mt-1">
                  Optional. Stored as a privacy-preserving hash. Never exposed publicly or logged.
                </p>
              </div>

              {/* About Me / Bio */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">About Me</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl p-3 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {/* Avatar Color Picker */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Avatar Theme Color</label>
                <div className="flex items-center gap-2">
                  {colorPresets.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAvatarColor(c)}
                      style={{ backgroundColor: c }}
                      className={`w-7 h-7 rounded-full transition-transform ${
                        avatarColor === c ? 'scale-125 ring-2 ring-white shadow-lg' : 'hover:scale-110'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Banner Color Picker */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1.5 block">Profile Banner Color</label>
                <div className="flex items-center gap-2">
                  {colorPresets.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setBannerColor(c)}
                      style={{ backgroundColor: c }}
                      className={`w-7 h-7 rounded-full transition-transform ${
                        bannerColor === c ? 'scale-125 ring-2 ring-white shadow-lg' : 'hover:scale-110'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="self-start px-5 py-2.5 water-btn-primary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Save Profile Changes</span>
              </button>
            </form>
          )}

          {/* TAB 2: Voice & Video */}
          {activeTab === 'voice' && (
            <div className="flex flex-col gap-6 max-w-xl">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Voice & Video Settings</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Configure real hardware input devices, live audio monitoring, and WebRTC codecs.
                </p>
              </div>

              {/* Input & Output Device Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">Input Device (Microphone)</label>
                  <select
                    value={settings.micDeviceId}
                    onChange={(e) => updateSettings({ micDeviceId: e.target.value })}
                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="default">Default Microphone</option>
                    {devices.audioInputs.map((d) => (
                      <option key={d.deviceId} value={d.deviceId}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[var(--text-secondary)] mb-1 block">Output Device (Speaker)</label>
                  <select
                    value={settings.audioOutputDeviceId}
                    onChange={(e) => updateSettings({ audioOutputDeviceId: e.target.value })}
                    className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="default">Default Audio Output</option>
                    {devices.audioOutputs.map((d) => (
                      <option key={d.deviceId} value={d.deviceId}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Live Mic Test Meter */}
              <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-sky-400" />
                    <span className="text-xs font-bold text-[var(--text-primary)]">Mic Test</span>
                  </div>
                  <button
                    onClick={handleToggleMicTest}
                    className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isTestingMic
                        ? 'bg-rose-600 text-white hover:bg-rose-500 shadow-md'
                        : 'water-btn-primary text-white'
                    }`}
                  >
                    {isTestingMic ? 'Stop Test' : 'Let\'s Check'}
                  </button>
                </div>

                <p className="text-[11px] text-[var(--text-muted)]">
                  Speak into your microphone. The meter reflects real-time audio volume using Web Audio API analysis.
                </p>

                <AudioMeter bars={28} className="w-full" />
              </div>

              {/* Processing Toggles */}
              <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-4">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">Echo Cancellation</div>
                    <div className="text-[11px] text-[var(--text-muted)]">Prevents microphone feedback from speakers</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.echoCancellation}
                    onChange={(e) => updateSettings({ echoCancellation: e.target.checked })}
                    className="w-4 h-4 accent-sky-500 rounded"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">Noise Suppression</div>
                    <div className="text-[11px] text-[var(--text-muted)]">Filters keyboard clicks and background noise</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.noiseSuppression}
                    onChange={(e) => updateSettings({ noiseSuppression: e.target.checked })}
                    className="w-4 h-4 accent-sky-500 rounded"
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 3: Appearance */}
          {activeTab === 'appearance' && (
            <div className="flex flex-col gap-5 max-w-xl">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Appearance</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Choose your interface theme and message display density.
                </p>
              </div>

              {/* Theme selector */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-primary)] mb-2 block">Theme</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'dark', name: 'Discord Dark', desc: 'Classic Discord charcoal & slate' },
                    { id: 'midnight', name: 'Midnight Black', desc: 'Pure high-contrast OLED black' },
                    { id: 'light', name: 'Clean White', desc: 'Bright crisp Discord white theme' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => updateSettings({ theme: t.id as any })}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        settings.theme === t.id
                          ? 'border-[var(--accent-water)] bg-sky-500/15 text-[var(--text-primary)] ring-2 ring-sky-500/40 shadow-md'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-bold text-[var(--text-primary)] flex items-center justify-between">
                        <span>{t.name}</span>
                        {settings.theme === t.id && <span className="water-dot" />}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] mt-1">{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Background Video Theme */}
              <div>
                <label className="text-xs font-semibold text-[var(--text-primary)] mb-2 block">Chat Background Video Theme</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1610-large.mp4', name: '🌟 Shooting Stars', desc: 'Starry night sky in space' },
                    { id: 'https://assets.mixkit.co/videos/preview/mixkit-colorful-aurora-borealis-in-the-sky-42862-large.mp4', name: '🌌 Cosmic Aurora', desc: 'Flowing aurora borealis' },
                    { id: 'https://assets.mixkit.co/videos/preview/mixkit-space-flight-through-a-galaxy-of-stars-41315-large.mp4', name: '🪐 Deep Galaxy', desc: 'Flight through galaxy' },
                    { id: 'https://assets.mixkit.co/videos/preview/mixkit-digital-animation-of-screens-with-code-31952-large.mp4', name: '🔮 Cyber Code', desc: 'Digital glowing tech stream' },
                  ].map((v) => (
                    <button
                      key={v.id}
                      onClick={() => updateSettings({ chatBackgroundVideo: v.id })}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        settings.chatBackgroundVideo === v.id
                          ? 'border-[var(--accent-water)] bg-sky-500/15 text-[var(--text-primary)] ring-2 ring-sky-500/40 shadow-md'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-bold text-[var(--text-primary)] flex items-center justify-between">
                        <span>{v.name}</span>
                        {settings.chatBackgroundVideo === v.id && <span className="water-dot" />}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] mt-1">{v.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Notifications */}
          {activeTab === 'notifications' && (
            <div className="flex flex-col gap-5 max-w-xl">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Notifications</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Control audio chimes, mentions, and in-app banner alerts.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900 border border-white/10 cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-white">Sound Effects</div>
                    <div className="text-[11px] text-slate-400">Play audio cue for messages and mentions</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.soundEffects}
                    onChange={(e) => updateSettings({ soundEffects: e.target.checked })}
                    className="w-4 h-4 accent-sky-500 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">In-App Banner Notifications</div>
                    <div className="text-[11px] text-[var(--text-muted)]">Show toast popup alerts for incoming messages</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.inAppNotifications}
                    onChange={(e) => updateSettings({ inAppNotifications: e.target.checked })}
                    className="w-4 h-4 accent-sky-500 rounded"
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 5: Privacy & Safety */}
          {activeTab === 'privacy' && (
            <div className="flex flex-col gap-5 max-w-xl">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Privacy & Safety</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Manage blocked users and direct messaging permissions.
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Blocked Users ({currentUser.blockedUserIds?.length || 0})
                </h3>
                {(!currentUser.blockedUserIds || currentUser.blockedUserIds.length === 0) ? (
                  <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 text-xs text-slate-500">
                    You have not blocked any users.
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {currentUser.blockedUserIds.map((bid) => {
                      const bUser = allUsers.find((u) => u.id === bid);
                      return (
                        <div
                          key={bid}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-white/10"
                        >
                          <span className="text-xs text-white font-medium">{bUser?.displayName || bid}</span>
                          <button
                            onClick={() => unblockUser(bid)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-xs font-medium"
                          >
                            Unblock
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Contact Discovery & Address Book Privacy */}
              <div className="pt-2 border-t border-white/5 flex flex-col gap-3">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Contact Discovery & Address Book Privacy
                </h3>

                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900 border border-white/10 cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-white">Discoverable by Friends</div>
                    <div className="text-[11px] text-slate-400">
                      Allow people who have your phone number or email in their device address book to discover you on PulseGrid.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={discoverableByContact}
                    onChange={(e) => {
                      setDiscoverableByContact(e.target.checked);
                      updateProfile({ discoverableByContact: e.target.checked });
                    }}
                    className="w-4 h-4 accent-sky-500 rounded"
                  />
                </label>

                <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">Contact Access Permission</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Status: {contactConsent ? <span className="text-sky-400 font-semibold">Granted</span> : <span className="text-[var(--text-muted)]">Not Granted / Revoked</span>}
                    </div>
                  </div>
                  {contactConsent && (
                    <button
                      type="button"
                      onClick={() => {
                        contactService.revokeConsent();
                        setContactConsent(false);
                        addToast('Contact discovery permission revoked and local match cache wiped', 'info');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Revoke & Clear Cache
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: Accounts & Cloud Security */}
          {activeTab === 'accounts' && (
            <div className="flex flex-col gap-6 max-w-xl">
              <div>
                <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-sky-400" />
                  <span>Account & Cloud Security</span>
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Your permanent identity, cloud synchronization status, and authentication credentials.
                </p>
              </div>

              {/* Current Active Account Card */}
              <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col gap-4 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar name={currentUser.displayName} color={currentUser.avatarColor} status={currentUser.status} size="md" />
                    <div>
                      <div className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                        {currentUser.displayName}
                        <span className="water-badge">
                          Active Session
                        </span>
                      </div>
                      <div className="text-xs text-sky-400 font-medium">@{currentUser.username}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-[var(--text-muted)] block">Status</span>
                    <span className="text-xs font-semibold capitalize text-sky-400">{currentUser.status}</span>
                  </div>
                </div>

                {/* Permanent Credentials Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
                  <div className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)] block mb-1">
                      Verified Phone (OTP)
                    </span>
                    <div className="text-xs font-medium text-[var(--text-primary)] flex items-center justify-between">
                      <span>{currentUser.phoneNumber || 'Not Linked'}</span>
                      {currentUser.phoneNumber && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      )}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)] block mb-1">
                      Verified Email
                    </span>
                    <div className="text-xs font-medium text-[var(--text-primary)] flex items-center justify-between">
                      <span className="truncate">{currentUser.email || 'Not Linked'}</span>
                      {currentUser.email && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-2 p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)] block mb-1">
                      Permanent Cloud UID
                    </span>
                    <div className="flex items-center justify-between gap-2">
                      <code className="text-[11px] font-mono text-sky-300 break-all select-all">
                        {currentUser.id}
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(currentUser.id);
                          addToast('UID copied to clipboard', 'info');
                        }}
                        className="text-[10px] px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[var(--text-secondary)] transition-colors shrink-0 cursor-pointer"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cloud Synchronization Notice */}
              <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex items-start gap-3">
                <div className="water-bubble w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0 mt-0.5">
                  <Cloud className="w-4 h-4 text-sky-200 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                    Authoritative Cloud Persistence
                    <span className="water-badge">
                      Sync Active
                    </span>
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-relaxed">
                    Connected to Google Cloud Firestore (<code className="text-sky-300 text-[10px]">yielding-dialect-501dl</code>). 
                    Your account is backed up in the cloud. Reinstalling PulseGrid or logging in on a secondary device 
                    using your verified credentials will automatically restore your profile, channels, and conversations.
                  </p>
                </div>
              </div>

              {/* Account Actions: Logout & Permanent Deletion */}
              <div className="p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col gap-3">
                <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                  Session & Account Actions
                </h3>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">Log Out from Device</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Clears your local session. All cloud data remains permanently stored.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[var(--text-primary)] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-sky-400" />
                    <span>{isLoggingOut ? 'Logging out...' : 'Log Out'}</span>
                  </button>
                </div>

                {/* Permanent Delete Section */}
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-semibold text-rose-300">Permanent Account Deletion</div>
                      <div className="text-[11px] text-rose-200/70">
                        Permanently deletes your account document and profile from Cloud Firestore.
                      </div>
                    </div>
                    {!isConfirmingDelete && (
                      <button
                        type="button"
                        onClick={() => setIsConfirmingDelete(true)}
                        className="px-3 py-1.5 rounded-xl bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/40 text-rose-200 text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete...</span>
                      </button>
                    )}
                  </div>

                  {isConfirmingDelete && (
                    <div className="pt-2 border-t border-rose-500/20 flex flex-col gap-2">
                      <p className="text-[11px] text-rose-200 font-medium">
                        Are you sure you want to permanently delete your PulseGrid account? This action cannot be reversed.
                      </p>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setIsConfirmingDelete(false)}
                          className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleDeleteAccount}
                          className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors shadow-lg shadow-rose-950/40 flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Permanently Delete</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Multi-Account Switching / Testing */}
              <div className="flex flex-col gap-2 pt-2 border-t border-white/5">
                <label className="text-xs font-semibold text-slate-300">Switch Local Profile</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {allUsers.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => switchUser(u.id)}
                      className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        u.id === currentUser.id
                          ? 'border-sky-400 bg-sky-500/15 text-[var(--text-primary)] ring-2 ring-sky-400/30'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-sky-500/40'
                      }`}
                    >
                      <Avatar name={u.displayName} color={u.avatarColor} status={u.status} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[var(--text-primary)] truncate">{u.displayName}</div>
                        <div className="text-[10px] text-[var(--text-muted)] truncate">@{u.username}</div>
                      </div>
                      {u.id === currentUser.id && (
                        <span className="water-badge">
                          Active
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
