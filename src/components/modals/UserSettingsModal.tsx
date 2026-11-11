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
} from 'lucide-react';
import { Avatar } from '../common/Avatar.tsx';
import { AudioMeter } from '../common/AudioMeter.tsx';
import { webrtcService, AvailableDevices } from '../../services/webrtc.ts';
import { storageService } from '../../services/storage.ts';
import { usePWAInstall } from '../../hooks/usePWAInstall.ts';
import { contactService } from '../../services/contactService.ts';
import { normalizePhoneNumber } from '../../utils/phoneUtils.ts';

export const UserSettingsModal: React.FC = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    setIsDownloadApkOpen,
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

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const [activeTab, setActiveTab] = useState<
    'profile' | 'voice' | 'appearance' | 'notifications' | 'privacy' | 'accounts' | 'app'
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
      <div className="w-full max-w-4xl bg-slate-950 border border-white/10 rounded-3xl shadow-2xl flex flex-col md:flex-row h-[85vh] overflow-hidden animate-in fade-in zoom-in-95">
        {/* Left Navigation Sidebar */}
        <div className="w-full md:w-60 bg-slate-900/80 border-r border-white/5 p-4 flex flex-col gap-1 shrink-0">
          <div className="px-3 py-2 text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-1">
            User Settings
          </div>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'profile'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>My Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('voice')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'voice'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>Voice & Video</span>
          </button>

          <button
            onClick={() => setActiveTab('appearance')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'appearance'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>Appearance</span>
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'notifications'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Notifications</span>
          </button>

          <button
            onClick={() => setActiveTab('privacy')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'privacy'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Privacy & Safety</span>
          </button>

          <button
            onClick={() => setActiveTab('accounts')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'accounts'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Account & Security</span>
          </button>

          <button
            onClick={() => setActiveTab('app')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'app'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Download & App</span>
          </button>

          <div className="mt-auto pt-4 border-t border-white/5 flex flex-col gap-1.5">
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-violet-300 hover:bg-violet-600/10 hover:text-white transition-colors w-full"
            >
              <LogOut className="w-4 h-4 text-violet-400" />
              <span>{isLoggingOut ? 'Logging out...' : 'Log Out'}</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('accounts');
                setIsConfirmingDelete(true);
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors w-full"
            >
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Delete Account</span>
            </button>
          </div>
        </div>

        {/* Right Content Pane */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar relative bg-[#0b0e17]">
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
                  <div className="px-4 pb-3 text-xs text-indigo-300 font-medium">
                    {customStatus}
                  </div>
                )}
              </div>

              {/* Display Name */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Display Name</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Custom Status */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">Status Message</label>
                <input
                  type="text"
                  placeholder="e.g. 🚀 Shipping code / In a meeting"
                  value={customStatus}
                  onChange={(e) => setCustomStatus(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Phone Number for Contact Discovery */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">
                  Phone Number (for Friend Discovery)
                </label>
                <input
                  type="tel"
                  placeholder="e.g. +91 98765 43210 or +1 (555) 234-5678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  Optional. Stored as a privacy-preserving hash. Never exposed publicly or logged.
                </p>
              </div>

              {/* About Me / Bio */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-1 block">About Me</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                className="self-start px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors shadow-md flex items-center gap-1.5"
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
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Input Device (Microphone)</label>
                  <select
                    value={settings.micDeviceId}
                    onChange={(e) => updateSettings({ micDeviceId: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                  <label className="text-xs font-semibold text-slate-300 mb-1 block">Output Device (Speaker)</label>
                  <select
                    value={settings.audioOutputDeviceId}
                    onChange={(e) => updateSettings({ audioOutputDeviceId: e.target.value })}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold text-white">Mic Test</span>
                  </div>
                  <button
                    onClick={handleToggleMicTest}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      isTestingMic
                        ? 'bg-rose-600 text-white hover:bg-rose-500'
                        : 'bg-indigo-600 text-white hover:bg-indigo-500'
                    }`}
                  >
                    {isTestingMic ? 'Stop Test' : 'Let\'s Check'}
                  </button>
                </div>

                <p className="text-[11px] text-slate-400">
                  Speak into your microphone. The meter reflects real-time audio volume using Web Audio API analysis.
                </p>

                <AudioMeter bars={28} className="w-full" />
              </div>

              {/* Processing Toggles */}
              <div className="flex flex-col gap-3 border-t border-white/5 pt-4">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-white">Echo Cancellation</div>
                    <div className="text-[11px] text-slate-400">Prevents microphone feedback from speakers</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.echoCancellation}
                    onChange={(e) => updateSettings({ echoCancellation: e.target.checked })}
                    className="w-4 h-4 accent-indigo-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-white">Noise Suppression</div>
                    <div className="text-[11px] text-slate-400">Filters keyboard clicks and background noise</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.noiseSuppression}
                    onChange={(e) => updateSettings({ noiseSuppression: e.target.checked })}
                    className="w-4 h-4 accent-indigo-600 rounded"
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
                <label className="text-xs font-semibold text-slate-300 mb-2 block">Theme</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'dark', name: 'Dark Slate', desc: 'Refined deep navy' },
                    { id: 'midnight', name: 'Midnight OLED', desc: 'Pure high-contrast black' },
                    { id: 'light', name: 'Light Studio', desc: 'Crisp day theme' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => updateSettings({ theme: t.id as any })}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        settings.theme === t.id
                          ? 'border-indigo-500 bg-indigo-600/20 text-white ring-2 ring-indigo-500/30'
                          : 'border-white/10 bg-slate-900 text-slate-400 hover:text-white hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-bold text-white">{t.name}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Display Density */}
              <div>
                <label className="text-xs font-semibold text-slate-300 mb-2 block">Message Density</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => updateSettings({ messageDensity: 'cozy' })}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      settings.messageDensity === 'cozy'
                        ? 'border-indigo-500 bg-indigo-600/20 text-white ring-1 ring-indigo-500/30'
                        : 'border-white/10 bg-slate-900 text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-bold text-white">Cozy</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Generous spacing with avatars</div>
                  </button>

                  <button
                    onClick={() => updateSettings({ messageDensity: 'compact' })}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      settings.messageDensity === 'compact'
                        ? 'border-indigo-500 bg-indigo-600/20 text-white ring-1 ring-indigo-500/30'
                        : 'border-white/10 bg-slate-900 text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-bold text-white">Compact</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">High-density chat view</div>
                  </button>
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
                    className="w-4 h-4 accent-indigo-600 rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900 border border-white/10 cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-white">In-App Banner Notifications</div>
                    <div className="text-[11px] text-slate-400">Show toast popup alerts for incoming messages</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.inAppNotifications}
                    onChange={(e) => updateSettings({ inAppNotifications: e.target.checked })}
                    className="w-4 h-4 accent-indigo-600 rounded"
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
                    className="w-4 h-4 accent-indigo-600 rounded"
                  />
                </label>

                <div className="p-3.5 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-white">Contact Access Permission</div>
                    <div className="text-[11px] text-slate-400">
                      Status: {contactConsent ? <span className="text-emerald-400 font-semibold">Granted</span> : <span className="text-slate-500">Not Granted / Revoked</span>}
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
                      className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 text-xs font-semibold transition-colors"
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
                <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span>Account & Cloud Security</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Your permanent identity, cloud synchronization status, and authentication credentials.
                </p>
              </div>

              {/* Current Active Account Card */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-violet-500/30 flex flex-col gap-4 shadow-lg shadow-violet-950/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar name={currentUser.displayName} color={currentUser.avatarColor} status={currentUser.status} size="md" />
                    <div>
                      <div className="text-sm font-bold text-white flex items-center gap-1.5">
                        {currentUser.displayName}
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                          Active Session
                        </span>
                      </div>
                      <div className="text-xs text-violet-400 font-medium">@{currentUser.username}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Status</span>
                    <span className="text-xs font-semibold capitalize text-emerald-400">{currentUser.status}</span>
                  </div>
                </div>

                {/* Permanent Credentials Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-white/5">
                  <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
                      Verified Phone (OTP)
                    </span>
                    <div className="text-xs font-medium text-white flex items-center justify-between">
                      <span>{currentUser.phoneNumber || 'Not Linked'}</span>
                      {currentUser.phoneNumber && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      )}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
                      Verified Email
                    </span>
                    <div className="text-xs font-medium text-white flex items-center justify-between">
                      <span className="truncate">{currentUser.email || 'Not Linked'}</span>
                      {currentUser.email && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-2 p-2.5 rounded-xl bg-slate-800/80 border border-white/5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
                      Permanent Cloud UID
                    </span>
                    <div className="flex items-center justify-between gap-2">
                      <code className="text-[11px] font-mono text-violet-300 break-all select-all">
                        {currentUser.id}
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(currentUser.id);
                          addToast('UID copied to clipboard', 'info');
                        }}
                        className="text-[10px] px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 transition-colors shrink-0"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cloud Synchronization Notice */}
              <div className="p-4 rounded-2xl bg-[#090d16] border border-white/10 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 shrink-0 mt-0.5">
                  <Cloud className="w-4 h-4 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    Authoritative Cloud Persistence
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.2 rounded-full border border-emerald-500/20">
                      Sync Active
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    Connected to Google Cloud Firestore (<code className="text-violet-300 text-[10px]">yielding-dialect-501dl</code>). 
                    Your account is backed up in the cloud. Reinstalling PulseGrid or logging in on a secondary device 
                    using your verified credentials will automatically restore your profile, channels, and conversations.
                  </p>
                </div>
              </div>

              {/* Account Actions: Logout & Permanent Deletion */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 flex flex-col gap-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Session & Account Actions
                </h3>

                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/60 border border-white/5">
                  <div>
                    <div className="text-xs font-semibold text-white">Log Out from Device</div>
                    <div className="text-[11px] text-slate-400">
                      Clears your local session. All cloud data remains permanently stored.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5 text-violet-400" />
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
                      className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all ${
                        u.id === currentUser.id
                          ? 'border-indigo-500 bg-indigo-600/20 text-white ring-2 ring-indigo-500/30'
                          : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/20'
                      }`}
                    >
                      <Avatar name={u.displayName} color={u.avatarColor} status={u.status} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white truncate">{u.displayName}</div>
                        <div className="text-[10px] text-slate-400 truncate">@{u.username}</div>
                      </div>
                      {u.id === currentUser.id && (
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full">
                          Active
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: App & Download */}
          {activeTab === 'app' && (
            <div className="flex flex-col gap-6 max-w-xl">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  <Download className="w-5 h-5 text-indigo-400" />
                  <span>Download & Install PulseGrid</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Install PulseGrid as a standalone desktop or mobile application, or export the complete full-stack source code to develop and host locally.
                </p>
              </div>

              {/* PWA Standalone App Card */}
              <div className="p-5 rounded-2xl bg-slate-900/90 border border-indigo-500/20 shadow-lg flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-indigo-400" />
                      <span>Desktop & Mobile App (PWA)</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Run PulseGrid in a standalone window with fast startup, background caching, and native notifications.
                    </p>
                  </div>
                  {isInstalled ? (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2.5 py-1 rounded-full whitespace-nowrap">
                      Installed ✓
                    </span>
                  ) : (
                    <span className="text-[10px] bg-indigo-500/20 text-indigo-400 font-bold px-2.5 py-1 rounded-full whitespace-nowrap">
                      Ready to Install
                    </span>
                  )}
                </div>

                {!isInstalled && (
                  <button
                    onClick={() => {
                      if (isInstallable) {
                        install();
                      } else {
                        addToast('Follow the browser instructions below to install PulseGrid', 'info');
                      }
                    }}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all hover:scale-[1.01] shadow-md shadow-indigo-600/20"
                  >
                    <Download className="w-4 h-4" />
                    <span>Install PulseGrid App Now</span>
                  </button>
                )}

                {/* Operating System Instructions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5 flex flex-col gap-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                      <Monitor className="w-3.5 h-3.5 text-indigo-400" />
                      <span>PC, Mac & Chromebook</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Click the <strong>Install</strong> icon in your browser's address bar (Chrome, Edge, or Brave) or select menu &rarr; <strong>Install PulseGrid</strong>.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5 flex flex-col gap-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                      <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                      <span>iOS & Android</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {isIOS
                        ? 'In Safari, tap Share and choose "Add to Home Screen".'
                        : 'In Chrome, tap the menu (⋮) and choose "Install App" or "Add to Home screen".'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Native Android APK Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-b from-emerald-950/40 to-slate-900/90 border border-emerald-500/30 shadow-lg flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <span>Native Android Package (.apk)</span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                          v2.1.0 Heavy Performance
                        </span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Heavyweight APK (~203 MB) with GPU acceleration, uncompressed native DSP/codecs mmap, zero stutters, and native contacts.
                      </p>
                    </div>
                  </div>

                  <a
                    href="/download/PulseGrid.apk"
                    download="PulseGrid-v2.1.0-release.apk"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-all hover:scale-105 shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download APK (203 MB)</span>
                  </a>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-white/5 text-[11px] text-slate-400">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Signed with v1/v2/v3 signatures for Android 7.0+</span>
                  </div>
                  <button
                    onClick={() => {
                      setIsSettingsOpen(false);
                      setIsDownloadApkOpen(true);
                    }}
                    className="text-emerald-400 hover:text-emerald-300 font-semibold underline text-left sm:text-right"
                  >
                    View Installation Guide & Project Source
                  </button>
                </div>
              </div>

              {/* Source Code Download & Local Development */}
              <div className="p-5 rounded-2xl bg-slate-900/90 border border-white/10 flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-300">
                    <Code2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Download Source Code</h3>
                    <p className="text-xs text-slate-400">Run, customize, or deploy PulseGrid on your own machine</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 text-xs text-slate-300">
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-600/20 text-indigo-400 font-bold text-[11px] flex items-center justify-center shrink-0">1</span>
                    <p className="leading-relaxed">
                      <strong>Export from Google AI Studio:</strong> Use the top right menu in AI Studio to <em>Download ZIP</em> or <em>Export to GitHub</em>.
                    </p>
                  </div>

                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-600/20 text-indigo-400 font-bold text-[11px] flex items-center justify-center shrink-0">2</span>
                    <p className="leading-relaxed">
                      <strong>Extract and Open Terminal:</strong> Ensure you have Node.js 18+ installed on your computer.
                    </p>
                  </div>

                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-600/20 text-indigo-400 font-bold text-[11px] flex items-center justify-center shrink-0">3</span>
                    <div className="w-full">
                      <p className="leading-relaxed mb-2"><strong>Run Local Commands:</strong></p>
                      <div className="p-3 rounded-xl bg-black/60 border border-white/10 font-mono text-[11px] text-emerald-400 space-y-1">
                        <div className="flex items-center gap-2 text-slate-500"># Install dependencies</div>
                        <div>npm install</div>
                        <div className="flex items-center gap-2 text-slate-500 pt-1"># Start local development server</div>
                        <div>npm run dev</div>
                        <div className="flex items-center gap-2 text-slate-500 pt-1"># Build production assets</div>
                        <div>npm run build</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
