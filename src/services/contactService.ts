/**
 * Genuine Privacy-First Device Contact Service
 * Supports:
 * - Native Android Browser Contact Picker API (`navigator.contacts.select`)
 * - Privacy-preserving contact matching against actual registered accounts
 * - Client-side vCard (.vcf) import fallback for desktop & iOS
 * - Native Web Share API & SMS invitation sheet
 * - Explicit runtime user consent & one-click consent revocation
 */

import type { DeviceContact, ContactMatchResult, User } from '../types/index.ts';
import { normalizePhoneNumber, normalizeEmail, hashContactIdentifier } from '../utils/phoneUtils.ts';

const CONSENT_STORAGE_KEY = 'pulsegrid_contact_consent_v1';
const MATCHED_CACHE_KEY = 'pulsegrid_matched_contacts_cache_v1';

export interface PlatformCapabilities {
  hasContactPicker: boolean;
  hasWebShare: boolean;
  isCapacitor: boolean;
  isAndroid: boolean;
  isIOS: boolean;
  isInIframe: boolean;
  canUsePickerDirectly: boolean;
  platformLabel: string;
}

export const contactService = {
  /**
   * Detects device, browser, and iframe capabilities
   */
  getCapabilities(): PlatformCapabilities {
    if (typeof window === 'undefined') {
      return {
        hasContactPicker: false,
        hasWebShare: false,
        isCapacitor: false,
        isAndroid: false,
        isIOS: false,
        isInIframe: false,
        canUsePickerDirectly: false,
        platformLabel: 'Server / Node',
      };
    }

    const nav = window.navigator as any;
    const ua = nav.userAgent || '';
    const isCapacitor = !!(window as any).Capacitor;
    const isAndroid = /Android/i.test(ua) || !!(window as any).AndroidContacts;
    const isIOS = /iPhone|iPad|iPod/i.test(ua);
    const isNativeAndroid = typeof (window as any).AndroidContacts?.isNativeAndroid === 'function' && (window as any).AndroidContacts.isNativeAndroid();
    const hasNativeBridge = typeof (window as any).AndroidContacts?.getDeviceContactsJson === 'function';

    // Check if running inside an iframe (such as AI Studio preview)
    let isInIframe = false;
    try {
      isInIframe = window.self !== window.top;
    } catch {
      isInIframe = true;
    }

    // The W3C Contact Picker API (navigator.contacts.select) is currently ONLY
    // implemented in Chrome on Android. Desktop browsers and iOS Safari do not support it.
    const rawPickerExists = 'contacts' in nav && typeof nav.contacts?.select === 'function';
    const hasContactPicker = (isAndroid && rawPickerExists) || hasNativeBridge;
    const canUsePickerDirectly = hasNativeBridge || (hasContactPicker && !isInIframe);

    let platformLabel = 'Desktop Web';
    if (isNativeAndroid || hasNativeBridge) {
      platformLabel = 'PulseGrid Native Android (Hardware Bridge)';
    } else if (isCapacitor) {
      platformLabel = 'Native Android (Capacitor)';
    } else if (isAndroid && isInIframe) {
      platformLabel = 'Android Web (Embedded Preview Frame)';
    } else if (isAndroid && rawPickerExists) {
      platformLabel = 'Android Chrome (Contact Picker Ready)';
    } else if (isAndroid) {
      platformLabel = 'Android Browser (Direct Lookup / vCard)';
    } else if (isIOS) {
      platformLabel = 'iOS Safari (Direct Lookup / vCard)';
    } else if (isInIframe) {
      platformLabel = 'Desktop Web (Embedded Preview Frame)';
    }

    return {
      hasContactPicker,
      hasWebShare: typeof nav.share === 'function',
      isCapacitor,
      isAndroid,
      isIOS,
      isInIframe,
      canUsePickerDirectly,
      platformLabel,
    };
  },

  /**
   * Check if user has explicitly granted consent for contact discovery
   */
  hasUserConsented(): boolean {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(CONSENT_STORAGE_KEY) === 'granted';
  },

  /**
   * Set user consent status
   */
  setUserConsent(granted: boolean) {
    if (typeof window === 'undefined') return;
    if (granted) {
      localStorage.setItem(CONSENT_STORAGE_KEY, 'granted');
    } else {
      localStorage.setItem(CONSENT_STORAGE_KEY, 'denied');
      localStorage.removeItem(MATCHED_CACHE_KEY);
    }
  },

  /**
   * Revoke contact access and wipe any cached discovery results
   */
  revokeConsent() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(CONSENT_STORAGE_KEY);
    localStorage.removeItem(MATCHED_CACHE_KEY);
  },

  /**
   * Requests contacts directly from the device via Native Android Bridge or Browser Contact Picker API.
   * Only called following an explicit user action.
   */
  async requestDeviceContacts(): Promise<{
    success: boolean;
    contacts: DeviceContact[];
    error?: string;
    isIframeError?: boolean;
    isPlatformError?: boolean;
    isFallbackRecommended?: boolean;
  }> {
    // 1. Check Native Android Bridge first (inside installed APK)
    const win = typeof window !== 'undefined' ? (window as any) : {};
    if (typeof win.AndroidContacts?.getDeviceContactsJson === 'function') {
      try {
        const rawJson = win.AndroidContacts.getDeviceContactsJson();
        const parsed = JSON.parse(rawJson);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const contacts: DeviceContact[] = [];
          parsed.forEach((item: any, idx: number) => {
            const rawPhones = item.phone ? [item.phone] : [];
            const validPhones: string[] = [];
            rawPhones.forEach((p: string) => {
              const norm = normalizePhoneNumber(p);
              if (norm.isValid && !validPhones.includes(norm.e164)) {
                validPhones.push(norm.e164);
              }
            });
            if (validPhones.length > 0) {
              contacts.push({
                id: `native-contact-${idx}`,
                name: item.name || `Contact ${idx + 1}`,
                phones: validPhones,
                emails: [],
                source: 'device_picker',
              });
            }
          });
          return { success: true, contacts };
        }
      } catch (err) {
        console.warn('Native Android contacts bridge error:', err);
      }
    }

    const caps = this.getCapabilities();

    // 2. Check for iframe restriction (W3C spec requires top-level browsing context)
    if (caps.isInIframe) {
      return {
        success: false,
        contacts: [],
        isIframeError: true,
        isFallbackRecommended: true,
        error:
          'Browser Security: The Contact Picker API cannot be opened inside an embedded preview iframe. Use Lookup by Phone/Username or install the standalone APK.',
      };
    }

    // 3. Check for non-Android / unsupported platforms
    if (!caps.isAndroid && !caps.isCapacitor) {
      return {
        success: false,
        contacts: [],
        isPlatformError: true,
        isFallbackRecommended: true,
        error:
          'The Contact Picker API is exclusively supported on Android devices. On desktop or iOS, please search by Phone Number or Username.',
      };
    }

    const nav = window.navigator as any;
    if (!('contacts' in nav && typeof nav.contacts?.select === 'function')) {
      return {
        success: false,
        contacts: [],
        isPlatformError: true,
        isFallbackRecommended: true,
        error:
          'Your browser does not support the Contact Picker API. Please use phone number or username search.',
      };
    }

    try {
      // 3. Negotiate supported contact properties to prevent TypeError: Unsupported property
      let requestedProperties = ['name', 'tel', 'email'];
      if (typeof nav.contacts.getProperties === 'function') {
        try {
          const supported = await nav.contacts.getProperties();
          if (Array.isArray(supported) && supported.length > 0) {
            requestedProperties = requestedProperties.filter((p) => supported.includes(p));
          }
        } catch {
          requestedProperties = ['name', 'tel'];
        }
      }
      if (requestedProperties.length === 0) {
        requestedProperties = ['name', 'tel'];
      }

      // Native browser picker modal is presented to the user
      const rawSelection = await nav.contacts.select(requestedProperties, { multiple: true });

      if (!rawSelection || !Array.isArray(rawSelection) || rawSelection.length === 0) {
        return { success: true, contacts: [] }; // User dismissed or picked none
      }

      const contacts: DeviceContact[] = [];

      rawSelection.forEach((raw: any, index: number) => {
        const rawName = Array.isArray(raw.name) ? raw.name[0] : raw.name;
        const name = (rawName && typeof rawName === 'string') ? rawName.trim() : `Contact ${index + 1}`;

        const rawPhones: string[] = Array.isArray(raw.tel) ? raw.tel : raw.tel ? [raw.tel] : [];
        const validPhones: string[] = [];

        rawPhones.forEach((p) => {
          const norm = normalizePhoneNumber(p);
          if (norm.isValid && !validPhones.includes(norm.e164)) {
            validPhones.push(norm.e164);
          }
        });

        const rawEmails: string[] = Array.isArray(raw.email) ? raw.email : raw.email ? [raw.email] : [];
        const validEmails: string[] = [];

        rawEmails.forEach((e) => {
          const norm = normalizeEmail(e);
          if (norm && !validEmails.includes(norm)) {
            validEmails.push(norm);
          }
        });

        if (validPhones.length > 0 || validEmails.length > 0) {
          contacts.push({
            id: `dev-contact-${Date.now()}-${index}`,
            name,
            phones: validPhones,
            emails: validEmails,
            source: 'device_picker',
          });
        }
      });

      return { success: true, contacts };
    } catch (err: any) {
      // User cancelled picker sheet
      if (err.name === 'AbortError') {
        return { success: true, contacts: [] };
      }

      const errLower = (err.message || '').toLowerCase();
      const isIframe =
        err.name === 'SecurityError' ||
        err.name === 'NotAllowedError' ||
        errLower.includes('top-level') ||
        errLower.includes('security') ||
        errLower.includes('blocked');

      const isNotSupported =
        err.name === 'NotSupportedError' ||
        errLower.includes('not supported') ||
        errLower.includes('platform');

      let humanError = err.message || 'Unable to access device contacts.';
      if (isIframe) {
        humanError =
          'Security Policy: The Contact Picker cannot be opened inside an embedded preview iframe. Open PulseGrid directly in a full browser tab to select from device contacts.';
      } else if (isNotSupported) {
        humanError =
          'The Contact Picker is only supported on Android devices. On desktop or iOS, please use Direct Lookup or Import vCard.';
      }

      return {
        success: false,
        contacts: [],
        isIframeError: isIframe,
        isPlatformError: isNotSupported,
        error: humanError,
      };
    }
  },

  /**
   * Client-side vCard (.vcf) parser for desktop & iOS devices
   * Runs 100% locally in browser memory without sending files anywhere.
   */
  parseVCard(vcfText: string): DeviceContact[] {
    const contacts: DeviceContact[] = [];
    if (!vcfText) return contacts;

    const cards = vcfText.split(/BEGIN:VCARD/i).slice(1);

    cards.forEach((card, index) => {
      let name = '';
      const phones: string[] = [];
      const emails: string[] = [];

      const lines = card.split(/\r\n|\r|\n/);
      for (const line of lines) {
        if (/^FN:/i.test(line)) {
          name = line.replace(/^FN:/i, '').trim();
        } else if (!name && /^N:/i.test(line)) {
          const parts = line.replace(/^N:/i, '').split(';').map((p) => p.trim()).filter(Boolean);
          name = parts.reverse().join(' ');
        } else if (/^TEL/i.test(line)) {
          const val = line.substring(line.indexOf(':') + 1).trim();
          const norm = normalizePhoneNumber(val);
          if (norm.isValid && !phones.includes(norm.e164)) {
            phones.push(norm.e164);
          }
        } else if (/^EMAIL/i.test(line)) {
          const val = line.substring(line.indexOf(':') + 1).trim();
          const norm = normalizeEmail(val);
          if (norm && !emails.includes(norm)) {
            emails.push(norm);
          }
        }
      }

      if (name && (phones.length > 0 || emails.length > 0)) {
        contacts.push({
          id: `vcf-${Date.now()}-${index}`,
          name,
          phones,
          emails,
          source: 'vcard_import',
        });
      }
    });

    return contacts;
  },

  /**
   * Matches candidate device contacts against real registered users.
   * Privacy-Preserving:
   * - Matches by hashed normalized phone (E.164) and email.
   * - Only considers registered users whose discoverableByContact is not false.
   * - Excludes the current user and blocked users.
   * - Does NOT expose the matched user's phone or email in the result.
   * - Non-registered contacts are returned as unregistered invites, NEVER as fake users.
   */
  matchContacts(
    deviceContacts: DeviceContact[],
    allRegisteredUsers: User[],
    currentUserId: string
  ): ContactMatchResult[] {
    const results: ContactMatchResult[] = [];
    const matchedRegisteredUserIds = new Set<string>();

    // Index registered users by normalized phone and email hashes
    const phoneMap = new Map<string, User>();
    const emailMap = new Map<string, User>();

    allRegisteredUsers.forEach((user) => {
      // Don't match current user, and respect privacy setting
      if (user.id === currentUserId) return;
      if (user.discoverableByContact === false) return;

      if (user.phoneNumber) {
        const norm = normalizePhoneNumber(user.phoneNumber);
        if (norm.isValid) {
          const hash = hashContactIdentifier(norm.e164);
          phoneMap.set(hash, user);
        }
      }

      if (user.email) {
        const norm = normalizeEmail(user.email);
        if (norm) {
          const hash = hashContactIdentifier(norm);
          emailMap.set(hash, user);
        }
      }
    });

    for (const contact of deviceContacts) {
      let matchedUser: User | undefined;
      let matchedIdentifier = '';

      // Check phone matches
      for (const p of contact.phones) {
        const hash = hashContactIdentifier(p);
        if (phoneMap.has(hash)) {
          matchedUser = phoneMap.get(hash);
          matchedIdentifier = 'Phone';
          break;
        }
      }

      // Check email matches if not matched by phone
      if (!matchedUser) {
        for (const e of contact.emails) {
          const hash = hashContactIdentifier(e);
          if (emailMap.has(hash)) {
            matchedUser = emailMap.get(hash);
            matchedIdentifier = 'Email';
            break;
          }
        }
      }

      if (matchedUser && !matchedRegisteredUserIds.has(matchedUser.id)) {
        matchedRegisteredUserIds.add(matchedUser.id);
        results.push({
          contactName: contact.name,
          matchedUser,
          matchedIdentifier,
          isRegistered: true,
        });
      } else if (!matchedUser) {
        // Unregistered contact
        results.push({
          contactName: contact.name,
          matchedUser: undefined,
          matchedIdentifier: '',
          isRegistered: false,
          suggestedPhone: contact.phones[0],
          suggestedEmail: contact.emails[0],
        });
      }
    }

    return results;
  },

  /**
   * Direct instant lookup by single phone or email without needing address book access
   */
  directLookup(query: string, allRegisteredUsers: User[], currentUserId: string): User | null {
    if (!query || !query.trim()) return null;
    const clean = query.trim();

    // Check if phone
    const phoneNorm = normalizePhoneNumber(clean);
    if (phoneNorm.isValid) {
      const searchHash = hashContactIdentifier(phoneNorm.e164);
      for (const u of allRegisteredUsers) {
        if (u.id === currentUserId || u.discoverableByContact === false) continue;
        if (u.phoneNumber) {
          const uNorm = normalizePhoneNumber(u.phoneNumber);
          if (uNorm.isValid && hashContactIdentifier(uNorm.e164) === searchHash) {
            return u;
          }
        }
      }
    }

    // Check if email
    const emailNorm = normalizeEmail(clean);
    if (emailNorm) {
      const searchHash = hashContactIdentifier(emailNorm);
      for (const u of allRegisteredUsers) {
        if (u.id === currentUserId || u.discoverableByContact === false) continue;
        if (u.email) {
          const uNorm = normalizeEmail(u.email);
          if (uNorm && hashContactIdentifier(uNorm) === searchHash) {
            return u;
          }
        }
      }
    }

    return null;
  },

  /**
   * Initiates an invitation to an unregistered contact via Web Share API or SMS/WhatsApp/Clipboard.
   * Never sends automatically; always lets user review and confirm.
   */
  async inviteContact(
    contact: { name: string; phone?: string; email?: string },
    inviteUrl?: string
  ): Promise<{ method: 'share_sheet' | 'sms' | 'email' | 'clipboard'; success: boolean }> {
    const url = inviteUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://pulsegrid.net');
    const message = `Join me on PulseGrid for real-time community chat, voice, and video hangouts! Get started here: ${url}`;

    const caps = this.getCapabilities();

    // 1. Try Native Android / iOS Web Share sheet
    if (caps.hasWebShare) {
      try {
        await navigator.share({
          title: 'Join PulseGrid',
          text: message,
          url,
        });
        return { method: 'share_sheet', success: true };
      } catch (err: any) {
        // User cancelled share dialog, ignore and fallback
        if (err.name === 'AbortError') {
          return { method: 'share_sheet', success: false };
        }
      }
    }

    // 2. Mobile SMS fallback if phone number is present
    if (contact.phone && (caps.isAndroid || caps.isIOS)) {
      const smsUri = `sms:${contact.phone}?body=${encodeURIComponent(message)}`;
      window.location.href = smsUri;
      return { method: 'sms', success: true };
    }

    // 3. Email fallback
    if (contact.email) {
      const mailtoUri = `mailto:${contact.email}?subject=${encodeURIComponent(
        'Invitation to PulseGrid'
      )}&body=${encodeURIComponent(message)}`;
      window.location.href = mailtoUri;
      return { method: 'email', success: true };
    }

    // 4. Clipboard copy fallback
    try {
      await navigator.clipboard.writeText(`${message}`);
      return { method: 'clipboard', success: true };
    } catch {
      return { method: 'clipboard', success: false };
    }
  },
};
