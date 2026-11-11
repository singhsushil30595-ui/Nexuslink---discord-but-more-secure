import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  X,
  Users,
  Search,
  Smartphone,
  ShieldCheck,
  Share2,
  MessageSquare,
  FileText,
  Copy,
  Check,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  UserCheck,
  Send,
  Lock,
  UserPlus,
  Download,
} from 'lucide-react';
import { contactService, PlatformCapabilities } from '../../services/contactService.ts';
import { firestoreService } from '../../services/firestoreService.ts';
import { DeviceContact, ContactMatchResult, User } from '../../types/index.ts';
import { Avatar } from '../common/Avatar.tsx';
import { normalizePhoneNumber } from '../../utils/phoneUtils.ts';

export const FindFriendsModal: React.FC = () => {
  const {
    isFindFriendsOpen,
    setIsFindFriendsOpen,
    setIsDownloadApkOpen,
    allUsers,
    currentUser,
    startDirectMessage,
    addToast,
  } = useApp();

  const [capabilities, setCapabilities] = useState<PlatformCapabilities>({
    hasContactPicker: false,
    hasWebShare: false,
    isCapacitor: false,
    isAndroid: false,
    isIOS: false,
    isInIframe: false,
    canUsePickerDirectly: false,
    platformLabel: 'Detecting...',
  });

  const [hasConsented, setHasConsented] = useState<boolean>(false);
  const [showConsentPrompt, setShowConsentPrompt] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'device' | 'direct_search' | 'vcard'>('device');

  // Contact matching state
  const [deviceContacts, setDeviceContacts] = useState<DeviceContact[]>([]);
  const [matchResults, setMatchResults] = useState<ContactMatchResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<'iframe' | 'platform' | 'generic' | null>(null);

  // Search input state
  const [searchQuery, setSearchQuery] = useState('');
  const [directQuery, setDirectQuery] = useState('');
  const [directMatchedUser, setDirectMatchedUser] = useState<User | null>(null);
  const [hasSearchedDirect, setHasSearchedDirect] = useState(false);

  // Invitation tracking
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [copiedDirectUrl, setCopiedDirectUrl] = useState(false);

  useEffect(() => {
    if (isFindFriendsOpen) {
      const caps = contactService.getCapabilities();
      setCapabilities(caps);
      const consented = contactService.hasUserConsented();
      setHasConsented(consented);
      if (!consented) {
        setShowConsentPrompt(true);
      }
    }
  }, [isFindFriendsOpen]);

  if (!isFindFriendsOpen) return null;

  const handleGrantConsent = async () => {
    contactService.setUserConsent(true);
    setHasConsented(true);
    setShowConsentPrompt(false);
    addToast('Contact access permission saved', 'success');

    // Automatically trigger contact picker on Android if available and NOT in an iframe
    if (capabilities.canUsePickerDirectly) {
      await handleSelectDeviceContacts();
    }
  };

  const handleDenyConsent = () => {
    setShowConsentPrompt(false);
  };

  const handleRevokeConsent = () => {
    contactService.revokeConsent();
    setHasConsented(false);
    setDeviceContacts([]);
    setMatchResults([]);
    setShowConsentPrompt(true);
    addToast('Contact discovery permission revoked and local match data cleared', 'info');
  };

  const handleOpenDirectApp = () => {
    const directUrl = window.location.href;
    window.open(directUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyDirectUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedDirectUrl(true);
      addToast('Direct app URL copied! Open in Chrome on Android for full device contact access.', 'success');
      setTimeout(() => setCopiedDirectUrl(false), 2500);
    } catch {
      addToast('Could not copy URL to clipboard', 'error');
    }
  };

  const handleSelectDeviceContacts = async () => {
    setIsLoading(true);
    setErrorNotice(null);
    setErrorType(null);

    const res = await contactService.requestDeviceContacts();
    setIsLoading(false);

    if (!res.success) {
      if (res.isFallbackRecommended) {
        setActiveTab('direct_search');
        addToast('Switched to Phone & Username Lookup (Device Contacts are active inside the installed APK)', 'info');
        return;
      }
      setErrorNotice(res.error || 'Failed to select contacts');
      if (res.isIframeError) {
        setErrorType('iframe');
      } else if (res.isPlatformError) {
        setErrorType('platform');
      } else {
        setErrorType('generic');
      }
      return;
    }

    if (res.contacts.length === 0) {
      return; // Dismissed or zero selected
    }

    setDeviceContacts(res.contacts);
    const matched = contactService.matchContacts(res.contacts, allUsers, currentUser.id);
    setMatchResults(matched);

    const registeredCount = matched.filter((m) => m.isRegistered).length;
    if (registeredCount > 0) {
      addToast(`Found ${registeredCount} registered friend(s)!`, 'success');
    } else {
      addToast('Scanned contacts. No registered accounts found yet. Invite them below!', 'info');
    }
  };

  const handleLoadSampleContacts = () => {
    // 3 sample candidate device contacts for test sandbox (never fabricates fake registered users)
    const sampleDeviceContacts: DeviceContact[] = [
      {
        id: `dev-sample-1`,
        name: 'Alex Rivera',
        phones: ['+15550199283'],
        emails: ['alex.sample@example.com'],
        source: 'device_picker',
      },
      {
        id: `dev-sample-2`,
        name: 'Priya Sharma (Colleague)',
        phones: ['+919876543210'],
        emails: ['priya@example.com'],
        source: 'device_picker',
      },
      {
        id: `dev-sample-3`,
        name: 'Jordan Lee',
        phones: ['+447911123456'],
        emails: [],
        source: 'device_picker',
      },
    ];

    setDeviceContacts(sampleDeviceContacts);
    const matched = contactService.matchContacts(sampleDeviceContacts, allUsers, currentUser.id);
    setMatchResults(matched);
    setErrorNotice(null);
    setErrorType(null);

    const registeredCount = matched.filter((m) => m.isRegistered).length;
    if (registeredCount > 0) {
      addToast(`Test contacts loaded! Matched ${registeredCount} registered user(s).`, 'success');
    } else {
      addToast(`Test contacts loaded (${sampleDeviceContacts.length} contacts). None are registered yet.`, 'info');
    }
  };

  const handleVCardUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        const parsed = contactService.parseVCard(text);
        if (parsed.length === 0) {
          setErrorNotice('No valid contacts with phone numbers or emails were found in this vCard file.');
          return;
        }
        setDeviceContacts(parsed);
        const matched = contactService.matchContacts(parsed, allUsers, currentUser.id);
        setMatchResults(matched);

        const registeredCount = matched.filter((m) => m.isRegistered).length;
        if (registeredCount > 0) {
          addToast(`Imported ${parsed.length} contacts! Found ${registeredCount} registered friend(s)!`, 'success');
        } else {
          addToast(`Imported ${parsed.length} contacts. None are registered on PulseGrid yet.`, 'info');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDirectSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directQuery.trim()) return;

    setHasSearchedDirect(true);
    setIsLoading(true);

    // 1. Direct phone lookup in Firestore
    const norm = normalizePhoneNumber(directQuery.trim());
    if (norm.isValid && norm.e164) {
      try {
        const cloudUser = await firestoreService.findUserByPhone(norm.e164);
        if (cloudUser && cloudUser.id !== currentUser.id) {
          setDirectMatchedUser(cloudUser);
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.warn('Firestore phone lookup error:', err);
      }
    }

    // 2. Direct username lookup in Firestore
    const clean = directQuery.trim().toLowerCase().replace(/^@/, '');
    try {
      const userByHandle = await firestoreService.findUserByUsername(clean);
      if (userByHandle && userByHandle.id !== currentUser.id) {
        setDirectMatchedUser(userByHandle);
        setIsLoading(false);
        return;
      }

      // 3. Search across registered users
      const searchResults = await firestoreService.searchRegisteredUsers(directQuery.trim(), currentUser.id);
      if (searchResults.length > 0) {
        setDirectMatchedUser(searchResults[0]);
        setIsLoading(false);
        return;
      }
    } catch (err) {
      console.warn('Firestore username lookup error:', err);
    }

    // 4. Fallback to local memory users
    const foundUser = contactService.directLookup(directQuery.trim(), allUsers, currentUser.id);
    if (foundUser) {
      setDirectMatchedUser(foundUser);
      setIsLoading(false);
      return;
    }

    setDirectMatchedUser(null);
    setIsLoading(false);
  };

  const handleStartChatWithUser = (targetUserId: string) => {
    startDirectMessage(targetUserId);
    setIsFindFriendsOpen(false);
  };

  const handleInviteContact = async (contact: { name: string; phone?: string; email?: string }) => {
    const res = await contactService.inviteContact(contact);
    if (res.method === 'clipboard' && res.success) {
      addToast(`Invitation link copied to clipboard for ${contact.name}!`, 'success');
    } else if (res.method === 'sms') {
      addToast(`Opening SMS app to invite ${contact.name}...`, 'info');
    } else if (res.method === 'share_sheet') {
      addToast(`Shared invitation for ${contact.name}!`, 'success');
    }
  };

  const handleCopyGeneralInvite = async () => {
    const url = typeof window !== 'undefined' ? window.location.origin : 'https://pulsegrid.net';
    const msg = `Join me on PulseGrid for real-time community chat, voice, and video hangouts: ${url}`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedInvite(true);
      addToast('Invite link copied to clipboard!', 'success');
      setTimeout(() => setCopiedInvite(false), 2500);
    } catch {
      addToast('Unable to copy to clipboard', 'error');
    }
  };

  const registeredMatches = matchResults.filter((m) => m.isRegistered && m.matchedUser);
  const unregisteredContacts = matchResults.filter((m) => !m.isRegistered);

  // Filter registered matches by search query if typed
  const filteredMatches = registeredMatches.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.contactName.toLowerCase().includes(q) ||
      m.matchedUser?.displayName.toLowerCase().includes(q) ||
      m.matchedUser?.username.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in">
      <div className="w-full max-w-2xl bg-[#0b0f19] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-indigo-950/40 to-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <span>Find Friends & Contacts</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Zero Fake Profiles
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Discover real people you already know who use PulseGrid.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsFindFriendsOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close Find Friends"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* First-Use Consent Banner (Shown if user hasn't explicitly consented) */}
        {showConsentPrompt && (
          <div className="mx-6 mt-4 p-4 rounded-2xl bg-indigo-950/50 border border-indigo-500/30 flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/30 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                <Lock className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Privacy-First Contact Discovery
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Find people you already know who use this application. Your contacts are accessed only with your explicit permission.
                </p>
                <div className="mt-2 text-[11px] text-slate-400 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Raw address books are never uploaded or stored on any server.</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Matching uses cryptographic, salted one-way hashes.</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Only genuine registered accounts are ever displayed.</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-indigo-500/20">
              <button
                onClick={handleDenyConsent}
                className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
              >
                Not Now
              </button>
              <button
                onClick={handleGrantConsent}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all hover:scale-105"
              >
                Allow Contact Access
              </button>
            </div>
          </div>
        )}

        {/* Tab Selector & Platform Status */}
        <div className="px-6 pt-4 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5">
          <div className="flex items-center gap-1 p-1 bg-slate-900/80 border border-white/5 rounded-xl">
            <button
              onClick={() => setActiveTab('device')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'device'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Device Contacts</span>
              {registeredMatches.length > 0 && (
                <span className="ml-1 bg-emerald-500 text-black text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {registeredMatches.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('direct_search')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'direct_search'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Lookup by Phone / User</span>
            </button>

            <button
              onClick={() => setActiveTab('vcard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                activeTab === 'vcard'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Import vCard</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400">
              Platform: <strong className="text-slate-200">{capabilities.platformLabel}</strong>
            </span>
            {hasConsented && (
              <button
                onClick={handleRevokeConsent}
                className="text-[10px] text-rose-400 hover:text-rose-300 underline"
                title="Revoke access and clear contact discovery data"
              >
                Revoke Access
              </button>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 custom-scrollbar">
          {errorNotice && (
            <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-200 text-xs flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white font-semibold block text-sm">Why did this happen?</strong>
                    <p className="text-rose-200 mt-1 leading-relaxed">{errorNotice}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setErrorNotice(null);
                    setErrorType(null);
                  }}
                  className="p-1.5 rounded-lg text-rose-400 hover:text-white hover:bg-white/10 transition-colors"
                  aria-label="Dismiss notice"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Actionable buttons based on error type */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rose-500/20">
                {(errorType === 'iframe' || capabilities.isInIframe) && (
                  <>
                    <button
                      onClick={handleOpenDirectApp}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Full Screen in New Tab</span>
                    </button>
                    <button
                      onClick={handleCopyDirectUrl}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                    >
                      {copiedDirectUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedDirectUrl ? 'URL Copied!' : 'Copy Direct App URL'}</span>
                    </button>
                    <button
                      onClick={() => {
                        setErrorNotice(null);
                        setIsFindFriendsOpen(false);
                        setIsDownloadApkOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Native APK</span>
                    </button>
                  </>
                )}

                <button
                  onClick={() => {
                    setErrorNotice(null);
                    setActiveTab('direct_search');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search by Phone / Email Instead</span>
                </button>

                <button
                  onClick={() => {
                    setErrorNotice(null);
                    setActiveTab('vcard');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Import vCard (.vcf)</span>
                </button>

                <button
                  onClick={handleLoadSampleContacts}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 transition-colors"
                >
                  <span>Try Test Sandbox</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 1: DEVICE CONTACTS */}
          {activeTab === 'device' && (
            <div className="flex flex-col gap-5">
              {/* Preview iframe notice */}
              {capabilities.isInIframe && (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-white">Preview Frame Notice:</span>{' '}
                      Browser security restricts the Contact Picker API inside embedded preview iframes. Open PulseGrid directly in a full browser tab to select from contacts.
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={handleOpenDirectApp}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold border border-amber-500/40 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open in New Tab</span>
                    </button>
                    <button
                      onClick={handleCopyDirectUrl}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      title="Copy URL for Android Chrome"
                    >
                      {copiedDirectUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}

              {/* Device action bar */}
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-indigo-400" />
                    <span>Device Address Book Discovery</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {capabilities.canUsePickerDirectly
                      ? 'Select contacts from your Android device address book to find registered friends.'
                      : capabilities.isInIframe
                      ? 'Chrome on Android supports contact picking directly when opened in a full tab.'
                      : 'The Contact Picker API requires Chrome on Android. For desktop/iOS, use Direct Lookup or vCard.'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {capabilities.canUsePickerDirectly ? (
                    <button
                      onClick={handleSelectDeviceContacts}
                      disabled={isLoading}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-all hover:scale-105 shrink-0 disabled:opacity-50"
                    >
                      {isLoading ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Matching...</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" />
                          <span>Select from Device Contacts</span>
                        </>
                      )}
                    </button>
                  ) : capabilities.isInIframe && capabilities.isAndroid ? (
                    <button
                      onClick={handleOpenDirectApp}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-all hover:scale-105 shrink-0"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Open in Chrome Tab</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => setActiveTab('direct_search')}
                      className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors shrink-0"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>Lookup by Phone/User</span>
                    </button>
                  )}

                  <button
                    onClick={handleLoadSampleContacts}
                    title="Load sample device contacts to test zero-knowledge matching in this preview without a phone"
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors shrink-0"
                  >
                    <span>Test Sandbox</span>
                  </button>
                </div>
              </div>

              {/* Matched Registered Users List */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-emerald-400" />
                    <span>Registered PulseGrid Friends ({filteredMatches.length})</span>
                  </h3>

                  {registeredMatches.length > 3 && (
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Filter matched friends..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-slate-900 border border-white/10 rounded-lg pl-7 pr-3 py-1 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  )}
                </div>

                {filteredMatches.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {filteredMatches.map((m) => {
                      const user = m.matchedUser!;
                      return (
                        <div
                          key={user.id}
                          className="p-3.5 rounded-2xl bg-slate-900/90 border border-emerald-500/20 shadow-sm flex items-center justify-between gap-3 hover:border-emerald-500/40 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar
                              name={user.displayName}
                              color={user.avatarColor}
                              status={user.status}
                              size="md"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                                <span>{user.displayName}</span>
                                <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded-full font-semibold">
                                  Matched by {m.matchedIdentifier}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                @{user.username}
                              </div>
                              <div className="text-[10px] text-slate-500 truncate mt-0.5">
                                In contacts as: "{m.contactName}"
                              </div>
                            </div>
                          </div>

                          <button
                            onClick={() => handleStartChatWithUser(user.id)}
                            className="p-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/30 text-indigo-300 hover:text-white transition-all shrink-0 flex items-center gap-1.5 text-xs font-semibold"
                            title={`Start conversation with ${user.displayName}`}
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span className="hidden sm:inline">Message</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 rounded-2xl bg-slate-900/40 border border-white/5 flex flex-col items-center justify-center text-center gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center">
                      <Users className="w-6 h-6" />
                    </div>
                    <div className="text-sm font-semibold text-white">No friends found yet.</div>
                    <p className="text-xs text-slate-400 max-w-sm">
                      {deviceContacts.length > 0
                        ? 'None of your selected contacts have registered accounts on PulseGrid yet. Invite them below!'
                        : 'Select contacts from your device address book above to discover friends registered on PulseGrid.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Unregistered Contacts to Invite */}
              {unregisteredContacts.length > 0 && (
                <div className="flex flex-col gap-3 pt-2 border-t border-white/5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Share2 className="w-4 h-4 text-indigo-400" />
                        <span>Invite Contacts ({unregisteredContacts.length})</span>
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        These contacts are not registered on PulseGrid yet. Send them an invite link.
                      </p>
                    </div>

                    <button
                      onClick={handleCopyGeneralInvite}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 hover:text-white transition-colors"
                    >
                      {copiedInvite ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedInvite ? 'Copied' : 'Copy Invite Link'}</span>
                    </button>
                  </div>

                  <div className="max-h-56 overflow-y-auto flex flex-col gap-1.5 custom-scrollbar pr-1">
                    {unregisteredContacts.map((contact, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-slate-900/60 border border-white/5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-200 truncate">{contact.contactName}</div>
                          <div className="text-[10px] text-slate-500 truncate">
                            {contact.suggestedPhone || contact.suggestedEmail || 'No phone/email displayed'}
                          </div>
                        </div>

                        <button
                          onClick={() =>
                            handleInviteContact({
                              name: contact.contactName,
                              phone: contact.suggestedPhone,
                              email: contact.suggestedEmail,
                            })
                          }
                          className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/30 text-indigo-300 hover:text-white text-xs font-semibold transition-colors"
                        >
                          <Send className="w-3 h-3" />
                          <span>Invite</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: DIRECT PHONE / USERNAME LOOKUP */}
          {activeTab === 'direct_search' && (
            <div className="flex flex-col gap-5 max-w-lg mx-auto w-full">
              <div>
                <h3 className="text-sm font-bold text-white">Direct Account Lookup</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Look up a friend by their international phone number (e.g. <code>+91 98765 43210</code>), email, or exact <code>@username</code> without needing full contact access.
                </p>
              </div>

              <form onSubmit={handleDirectSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Enter phone number (+91...), email, or @username..."
                    value={directQuery}
                    onChange={(e) => setDirectQuery(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-colors shrink-0"
                >
                  Search
                </button>
              </form>

              {/* Direct Search Result */}
              {hasSearchedDirect && (
                <div className="pt-2">
                  {directMatchedUser ? (
                    <div className="p-4 rounded-2xl bg-slate-900 border border-emerald-500/30 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar
                          name={directMatchedUser.displayName}
                          color={directMatchedUser.avatarColor}
                          status={directMatchedUser.status}
                          size="md"
                        />
                        <div>
                          <div className="text-xs font-bold text-white">{directMatchedUser.displayName}</div>
                          <div className="text-[11px] text-slate-400">@{directMatchedUser.username}</div>
                          <div className="text-[10px] text-emerald-400 font-medium mt-0.5">
                            ✓ Registered PulseGrid Account
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleStartChatWithUser(directMatchedUser.id)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Message</span>
                      </button>
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-slate-900/60 border border-white/5 text-center flex flex-col items-center gap-2">
                      <AlertCircle className="w-8 h-8 text-amber-400/80" />
                      <div className="text-xs font-bold text-white">No registered user found</div>
                      <p className="text-[11px] text-slate-400 max-w-xs">
                        "{directQuery}" is not registered on PulseGrid yet or has disabled contact discovery in their privacy settings.
                      </p>
                      <button
                        onClick={() =>
                          handleInviteContact({
                            name: directQuery,
                            phone: normalizePhoneNumber(directQuery).isValid ? normalizePhoneNumber(directQuery).e164 : undefined,
                            email: directQuery.includes('@') ? directQuery : undefined,
                          })
                        }
                        className="mt-2 px-4 py-1.5 bg-indigo-600/30 hover:bg-indigo-600 text-indigo-300 hover:text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 border border-indigo-500/40"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Invite "{directQuery}" to PulseGrid</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: VCARD IMPORT */}
          {activeTab === 'vcard' && (
            <div className="flex flex-col gap-4 max-w-lg mx-auto w-full">
              <div>
                <h3 className="text-sm font-bold text-white">Import Contacts from vCard (.vcf)</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Export your contacts from Google Contacts (contacts.google.com) or Apple Contacts as a <code>.vcf</code> file and import here.
                  Parsing is executed 100% locally on your device without sending contacts to any server.
                </p>
              </div>

              <label className="p-6 rounded-2xl border-2 border-dashed border-white/10 hover:border-indigo-500/50 bg-slate-900/40 hover:bg-slate-900 flex flex-col items-center justify-center text-center cursor-pointer transition-colors gap-2">
                <FileText className="w-8 h-8 text-indigo-400" />
                <span className="text-xs font-semibold text-white">Click to select or drop a .vcf file</span>
                <span className="text-[10px] text-slate-500">Supports vCard 2.1, 3.0, and 4.0</span>
                <input
                  type="file"
                  accept=".vcf,text/vcard,text/x-vcard"
                  onChange={handleVCardUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        {/* Modal Footer with Privacy Guarantee */}
        <div className="px-6 py-3 border-t border-white/5 bg-[#080b12] flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Zero-Knowledge Matching: Raw contacts are never stored or logged.</span>
          </div>

          <button
            onClick={() => setIsFindFriendsOpen(false)}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
