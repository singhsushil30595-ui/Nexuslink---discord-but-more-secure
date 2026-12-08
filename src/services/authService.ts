import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth } from './firebase.ts';
import { firestoreService } from './firestoreService.ts';
import { normalizePhoneNumber } from '../utils/phoneUtils.ts';
import { syncUserToCloudSql } from './sqlSyncService.ts';
import type { User } from '../types/index.ts';

const SESSION_STORAGE_KEY = 'pulsegrid_session_uid_v2';

function setSessionUid(uid: string): void {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, uid);
    } catch (_) {}
  }
}

function getSessionUid(): string | null {
  if (typeof localStorage !== 'undefined') {
    try {
      return localStorage.getItem(SESSION_STORAGE_KEY);
    } catch (_) {}
  }
  return null;
}

function removeSessionUid(): void {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (_) {}
  }
}

interface ActiveOtpChallenge {
  phoneNumber: string;
  code: string;
  expiresAt: number;
  attempts: number;
}

// In-memory active OTP challenge
let currentOtpChallenge: ActiveOtpChallenge | null = null;

// Listeners for in-app SMS notification simulation
type OtpListener = (phone: string, code: string) => void;
const otpListeners: Set<OtpListener> = new Set();

export const authService = {
  /**
   * Subscribe to OTP dispatch events (for in-app SMS simulation banner)
   */
  onOtpDispatched(listener: OtpListener): () => void {
    otpListeners.add(listener);
    return () => otpListeners.delete(listener);
  },

  /**
   * Dispatch OTP to user via dynamic 6-digit random generator and notification
   */
  async requestPhoneOtp(
    rawPhone: string,
    defaultCountryCode = '91'
  ): Promise<{ success: boolean; formattedPhone: string; code?: string; error?: string }> {
    const normalized = normalizePhoneNumber(rawPhone, defaultCountryCode);
    if (!normalized.isValid || !normalized.e164) {
      return { success: false, formattedPhone: rawPhone, error: 'Please enter a valid mobile number with country code.' };
    }

    // Generate dynamic 6-digit cryptographic verification code
    const randomBuffer = new Uint32Array(1);
    crypto.getRandomValues(randomBuffer);
    const code = String(100000 + (randomBuffer[0] % 900000));

    currentOtpChallenge = {
      phoneNumber: normalized.e164,
      code,
      expiresAt: Date.now() + 120 * 1000, // 2 minutes expiration
      attempts: 0,
    };

    // Dispatch to listeners (UI toast / notification alert)
    otpListeners.forEach((listener) => {
      try {
        listener(normalized.e164, code);
      } catch (err) {
        console.error('Error notifying OTP listener:', err);
      }
    });

    console.info(`[PulseGrid SMS Gateway] OTP sent to ${normalized.e164}: ${code}`);
    return { success: true, formattedPhone: normalized.e164, code };
  },

  /**
   * Get currently active OTP challenge (if valid)
   */
  getActiveOtpChallenge(): ActiveOtpChallenge | null {
    if (currentOtpChallenge && Date.now() < currentOtpChallenge.expiresAt) {
      return currentOtpChallenge;
    }
    return null;
  },

  /**
   * Verify phone OTP and retrieve or prepare user profile
   */
  async verifyPhoneOtp(
    rawPhone: string,
    enteredCode: string,
    defaultCountryCode = '91'
  ): Promise<{ success: boolean; user?: User; isNewUser?: boolean; error?: string }> {
    const normalized = normalizePhoneNumber(rawPhone, defaultCountryCode);
    const phone = normalized.e164 || rawPhone.trim();

    if (!currentOtpChallenge || currentOtpChallenge.phoneNumber !== phone) {
      return { success: false, error: 'No active OTP verification session found. Please tap Resend Code.' };
    }

    if (Date.now() > currentOtpChallenge.expiresAt) {
      currentOtpChallenge = null;
      return { success: false, error: 'Verification code has expired. Please request a new code.' };
    }

    if (currentOtpChallenge.attempts >= 5) {
      currentOtpChallenge = null;
      return { success: false, error: 'Too many incorrect attempts. Please request a new code.' };
    }

    currentOtpChallenge.attempts++;

    if (currentOtpChallenge.code !== enteredCode.trim()) {
      return { success: false, error: 'Invalid verification code. Please check and try again.' };
    }

    // Verification successful! Clear challenge
    currentOtpChallenge = null;

    // Stable, deterministic permanent user ID based on phone digits
    const cleanDigits = phone.replace(/[^0-9]/g, '');
    const userId = `u_phone_${cleanDigits}`;

    // Check if this permanent account already exists in cloud Firestore
    let existingUser: User | null = null;
    try {
      existingUser = await firestoreService.getUserProfile(userId);
    } catch (_) {}

    if (existingUser) {
      // Existing cloud account found! Restore session
      setSessionUid(userId);
      syncUserToCloudSql(existingUser).catch(() => {});
      return { success: true, user: existingUser, isNewUser: false };
    }

    // Also check if any existing user doc has this phone number
    let userByPhone: User | null = null;
    try {
      userByPhone = await firestoreService.findUserByPhone(phone);
    } catch (_) {}

    if (userByPhone) {
      setSessionUid(userByPhone.id);
      syncUserToCloudSql(userByPhone).catch(() => {});
      return { success: true, user: userByPhone, isNewUser: false };
    }

    // Brand new user registration
    const newUserDraft: User = {
      id: userId,
      username: `user_${cleanDigits.slice(-4)}`,
      displayName: `Pulse User ${cleanDigits.slice(-4)}`,
      phoneNumber: phone,
      email: '',
      avatarColor: '#7c3aed',
      status: 'online',
      createdAt: Date.now(),
      blockedUserIds: [],
      discoverableByContact: true,
    };

    setSessionUid(userId);
    return { success: true, user: newUserDraft, isNewUser: true };
  },

  /**
   * Register with Email & Password via Firebase Auth
   */
  async registerWithEmail(
    email: string,
    pass: string,
    displayName: string,
    username: string
  ): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const cleanUsername = username.replace(/^@/, '').toLowerCase().trim();
      
      // Ensure unique username in Firestore
      const existing = await firestoreService.findUserByUsername(cleanUsername);
      if (existing) {
        return { success: false, error: `Username @${cleanUsername} is already taken. Please choose another.` };
      }

      const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      const uid = cred.user.uid;

      const newUser: User = {
        id: uid,
        username: cleanUsername,
        displayName: displayName.trim(),
        email: email.trim().toLowerCase(),
        avatarColor: '#7c3aed',
        status: 'online',
        createdAt: Date.now(),
        blockedUserIds: [],
        discoverableByContact: true,
      };

      // Save to permanent cloud Firestore
      await firestoreService.saveUserProfile(newUser);
      setSessionUid(uid);

      // Background synchronization to Cloud SQL
      syncUserToCloudSql(newUser).catch(() => {});

      return { success: true, user: newUser };
    } catch (error: any) {
      const msg = error?.message || 'Registration failed';
      if (msg.includes('email-already-in-use')) {
        return { success: false, error: 'This email address is already registered. Please log in instead.' };
      }
      if (msg.includes('weak-password')) {
        return { success: false, error: 'Password is too weak. Please use at least 6 characters.' };
      }
      return { success: false, error: msg };
    }
  },

  /**
   * Log In with Email & Password via Firebase Auth
   */
  async loginWithEmail(email: string, pass: string): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), pass);
      const uid = cred.user.uid;

      // Load cloud user profile from Firestore
      let user = await firestoreService.getUserProfile(uid);
      if (!user) {
        // Create baseline profile if first cloud sync
        user = {
          id: uid,
          username: (cred.user.email?.split('@')[0] || 'user').toLowerCase(),
          displayName: cred.user.displayName || cred.user.email?.split('@')[0] || 'User',
          email: cred.user.email || email,
          avatarColor: '#7c3aed',
          status: 'online',
          createdAt: Date.now(),
          blockedUserIds: [],
          discoverableByContact: true,
        };
        await firestoreService.saveUserProfile(user);
      }

      setSessionUid(uid);

      // Background synchronization to Cloud SQL
      syncUserToCloudSql(user).catch(() => {});

      return { success: true, user };
    } catch (error: any) {
      const msg = error?.message || 'Login failed';
      if (msg.includes('user-not-found') || msg.includes('invalid-credential') || msg.includes('wrong-password')) {
        return { success: false, error: 'Incorrect email or password. Please verify your credentials.' };
      }
      return { success: false, error: msg };
    }
  },

  /**
   * Send Password Reset Email
   */
  async resetPassword(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error?.message || 'Could not send password reset email.' };
    }
  },

  /**
   * Complete profile registration for phone users or new signups
   */
  async completeProfileRegistration(user: User): Promise<User> {
    await firestoreService.saveUserProfile(user);
    setSessionUid(user.id);
    syncUserToCloudSql(user).catch(() => {});
    return user;
  },

  /**
   * Restore existing persistent session on app startup
   */
  async restoreSavedSession(): Promise<User | null> {
    const savedUid = getSessionUid();
    if (!savedUid) return null;

    try {
      const user = await firestoreService.getUserProfile(savedUid);
      return user;
    } catch (error) {
      console.warn('Could not restore cloud session from Firestore:', error);
      return null;
    }
  },

  /**
   * Log out of current session without deleting cloud account
   */
  async logOut(): Promise<void> {
    try {
      removeSessionUid();
      await firebaseSignOut(auth);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  },

  /**
   * Permanently delete user account and cloud data
   */
  async deleteAccount(userId: string): Promise<void> {
    try {
      await firestoreService.deleteAccount(userId);
      if (auth.currentUser && auth.currentUser.uid === userId) {
        await auth.currentUser.delete().catch(() => {});
      }
      removeSessionUid();
    } catch (error) {
      console.error('Error during account deletion:', error);
      throw error;
    }
  },
};
