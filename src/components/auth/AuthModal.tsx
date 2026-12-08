import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { authService } from '../../services/authService.ts';
import type { User } from '../../types/index.ts';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onSuccess: (user: User, isNewUser?: boolean) => void;
}

const COUNTRY_CODES = [
  { code: '91', name: 'India (+91)', flag: '🇮🇳' },
  { code: '1', name: 'United States (+1)', flag: '🇺🇸' },
  { code: '44', name: 'United Kingdom (+44)', flag: '🇬🇧' },
  { code: '61', name: 'Australia (+61)', flag: '🇦🇺' },
  { code: '49', name: 'Germany (+49)', flag: '🇩🇪' },
  { code: '81', name: 'Japan (+81)', flag: '🇯🇵' },
  { code: '971', name: 'UAE (+971)', flag: '🇦🇪' },
  { code: '65', name: 'Singapore (+65)', flag: '🇸🇬' },
  { code: '33', name: 'France (+33)', flag: '🇫🇷' },
  { code: '55', name: 'Brazil (+55)', flag: '🇧🇷' },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'register',
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [method, setMethod] = useState<'phone' | 'email'>('phone');

  // Phone Auth State
  const [countryCode, setCountryCode] = useState('91');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [dispatchedOtp, setDispatchedOtp] = useState<string | null>(null);
  const [otpCountdown, setOtpCountdown] = useState(60);

  // Email Auth State
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [forgotPassword, setForgotPassword] = useState(false);

  // Status
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // Listen for OTP dispatch events
  React.useEffect(() => {
    const unsubscribe = authService.onOtpDispatched((phone, code) => {
      setDispatchedOtp(code);
    });
    return unsubscribe;
  }, []);

  if (!isOpen) return null;

  // Phone: Step 1 - Send OTP
  const handleSendPhoneOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!phoneInput.trim()) {
      setErrorMessage('Please enter your phone number.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setInfoMessage(null);

    const fullPhone = `+${countryCode}${phoneInput.trim().replace(/^0+/, '')}`;
    const res = await authService.requestPhoneOtp(fullPhone, countryCode);

    setLoading(false);
    if (!res.success) {
      setErrorMessage(res.error || 'Failed to send verification code.');
      return;
    }

    if (res.code) {
      setDispatchedOtp(res.code);
    }
    setOtpStep(true);
    setOtpCountdown(60);
    setInfoMessage(`Verification code dispatched for ${res.formattedPhone}`);

    // Start 60s countdown
    const interval = setInterval(() => {
      setOtpCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Phone: Step 2 - Verify OTP
  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!otpCode || otpCode.trim().length < 6) {
      setErrorMessage('Please enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    const fullPhone = `+${countryCode}${phoneInput.trim().replace(/^0+/, '')}`;
    const res = await authService.verifyPhoneOtp(fullPhone, otpCode.trim(), countryCode);

    setLoading(false);
    if (!res.success || !res.user) {
      setErrorMessage(res.error || 'Verification failed. Please check your code.');
      return;
    }

    onSuccess(res.user, res.isNewUser);
  };

  // Email: Register or Login
  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (forgotPassword) {
      if (!emailInput.trim()) {
        setErrorMessage('Please enter your email address to reset password.');
        return;
      }
      setLoading(true);
      const res = await authService.resetPassword(emailInput);
      setLoading(false);
      if (res.success) {
        setInfoMessage('Password reset link sent! Check your inbox.');
        setForgotPassword(false);
      } else {
        setErrorMessage(res.error || 'Could not send reset link.');
      }
      return;
    }

    if (!emailInput.trim() || !passwordInput) {
      setErrorMessage('Please provide both email and password.');
      return;
    }

    setLoading(true);

    if (mode === 'register') {
      if (!displayNameInput.trim()) {
        setLoading(false);
        setErrorMessage('Please enter your display name.');
        return;
      }
      const rawUser = usernameInput.trim() || emailInput.split('@')[0];
      const res = await authService.registerWithEmail(
        emailInput,
        passwordInput,
        displayNameInput,
        rawUser
      );
      setLoading(false);
      if (!res.success || !res.user) {
        setErrorMessage(res.error || 'Registration failed.');
        return;
      }
      onSuccess(res.user, true);
    } else {
      const res = await authService.loginWithEmail(emailInput, passwordInput);
      setLoading(false);
      if (!res.success || !res.user) {
        setErrorMessage(res.error || 'Login failed.');
        return;
      }
      onSuccess(res.user, false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-colors">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-surface)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 water-bubble flex items-center justify-center text-white shrink-0">
              <Zap className="w-5 h-5 drop-shadow-sm" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">
                {mode === 'register' ? 'Create PulseGrid Account' : 'Welcome Back to PulseGrid'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {mode === 'register' ? 'Join communities & connect with friends' : 'Sign in to access your cloud account'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Method Tabs (Phone vs Email) */}
        <div className="px-6 pt-3 pb-2 flex items-center gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-app)]">
          <button
            onClick={() => {
              setMethod('phone');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              method === 'phone'
                ? 'water-pill text-[var(--text-primary)] font-bold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile OTP</span>
          </button>
          <button
            onClick={() => {
              setMethod('email');
              setErrorMessage(null);
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              method === 'email'
                ? 'water-pill text-[var(--text-primary)] font-bold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email & Password</span>
          </button>
        </div>

        {/* Main Body */}
        <div className="p-6 overflow-y-auto flex flex-col gap-4 custom-scrollbar">
          {/* Notifications / Alerts */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-200 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {infoMessage && (
            <div className="p-3.5 rounded-xl bg-sky-950/40 border border-sky-500/30 text-sky-200 text-xs flex items-start gap-2.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* METHOD 1: PHONE NUMBER (OTP) */}
          {method === 'phone' && (
            <div>
              {!otpStep ? (
                <form onSubmit={handleSendPhoneOtp} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[var(--text-primary)]">Mobile Phone Number</label>
                    <div className="flex gap-2">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="w-36 bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-2.5 py-3 text-xs text-[var(--text-primary)] focus:outline-hidden focus:border-[var(--accent-water)]"
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                            {c.flag} +{c.code}
                          </option>
                        ))}
                      </select>
                      <input
                        type="tel"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        placeholder="98765 43210"
                        className="flex-1 bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-3 text-sm text-[var(--text-primary)] placeholder-[var(--text-subtle)] focus:outline-hidden focus:border-[var(--accent-water)] transition-colors"
                        autoFocus
                      />
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      We’ll dispatch a dynamic 6-digit verification code to verify your phone.
                    </span>

                    <div className="p-3 rounded-xl bg-sky-950/20 border border-sky-500/20 text-[11px] text-[var(--text-muted)] flex items-start gap-2">
                      <Zap className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                      <div className="leading-relaxed">
                        <strong className="text-[var(--text-primary)] block mb-0.5">Instant In-App Verification</strong>
                        Carrier cellular SMS requires an external telecom gateway. For immediate verification, your secure 6-digit OTP will appear directly on screen upon tapping Send.
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !phoneInput.trim()}
                    className="w-full py-3.5 water-btn-primary flex items-center justify-center gap-2 disabled:opacity-50 transition-all cursor-pointer text-sm"
                  >
                    <span>{loading ? 'Sending Code...' : 'Send Verification Code'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
                  {/* In-App SMS Dispatch Box */}
                  <div className="p-4 rounded-2xl bg-[var(--bg-input)] border border-sky-500/30 shadow-lg flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Smartphone className="w-4 h-4 text-sky-400 animate-pulse" />
                        <span className="text-xs font-bold text-sky-300">Your Verification Code</span>
                      </div>
                      <span className="water-badge">
                        Dispatched
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-[var(--border-subtle)]">
                      <div>
                        <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider block font-semibold">6-Digit Code</span>
                        <span className="text-2xl font-mono font-black text-white tracking-widest block mt-0.5">
                          {dispatchedOtp ? dispatchedOtp.split('').join(' ') : '• • • • • •'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (dispatchedOtp) {
                            setOtpCode(dispatchedOtp);
                          }
                        }}
                        className="px-3.5 py-2 water-btn-primary text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 fill-current" />
                        <span>Autofill Code</span>
                      </button>
                    </div>

                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      Physical cellular SMS requires a paid telecom carrier gateway. Tap <strong>Autofill Code</strong> to instantly verify and continue!
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[var(--text-primary)]">Enter 6-Digit Code</label>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpStep(false);
                          setOtpCode('');
                          setErrorMessage(null);
                        }}
                        className="text-[11px] text-[var(--accent-water)] hover:underline cursor-pointer"
                      >
                        Edit Number
                      </button>
                    </div>

                    <input
                      type="text"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="• • • • • •"
                      className="w-full bg-[var(--bg-input)] border border-sky-500/40 rounded-xl px-3.5 py-3.5 text-center text-xl font-mono tracking-widest text-[var(--text-primary)] placeholder-[var(--text-subtle)] focus:outline-hidden focus:border-[var(--accent-water)] transition-colors"
                      autoFocus
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otpCode.length < 6}
                    className="w-full py-3.5 water-btn-primary flex items-center justify-center gap-2 disabled:opacity-50 transition-all cursor-pointer text-sm"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{loading ? 'Verifying...' : 'Verify & Continue'}</span>
                  </button>

                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)] pt-1">
                    <span>Didn't receive the code?</span>
                    {otpCountdown > 0 ? (
                      <span className="text-[var(--text-subtle)]">Resend in {otpCountdown}s</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendPhoneOtp()}
                        className="text-[var(--accent-water)] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Resend OTP</span>
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}

          {/* METHOD 2: EMAIL & PASSWORD */}
          {method === 'email' && (
            <form onSubmit={handleEmailAuth} className="flex flex-col gap-3.5">
              {mode === 'register' && !forgotPassword && (
                <>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-[var(--text-primary)]">Display Name</label>
                    <input
                      type="text"
                      value={displayNameInput}
                      onChange={(e) => setDisplayNameInput(e.target.value)}
                      placeholder="Alex Mercer"
                      className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-subtle)] focus:outline-hidden focus:border-[var(--accent-water)] transition-colors"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-[var(--text-primary)]">Username (@handle)</label>
                    <input
                      type="text"
                      value={usernameInput}
                      onChange={(e) => setUsernameInput(e.target.value)}
                      placeholder="alex_dev"
                      className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-subtle)] focus:outline-hidden focus:border-[var(--accent-water)] transition-colors"
                    />
                  </div>
                </>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-[var(--text-primary)]">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-subtle)] focus:outline-hidden focus:border-[var(--accent-water)] transition-colors"
                    autoFocus
                  />
                </div>
              </div>

              {!forgotPassword && (
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[var(--text-primary)]">Password</label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setForgotPassword(true);
                          setErrorMessage(null);
                        }}
                        className="text-[11px] text-[var(--accent-water)] hover:underline cursor-pointer"
                      >
                        Forgot?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-subtle)] focus:outline-hidden focus:border-[var(--accent-water)] transition-colors"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 water-btn-primary flex items-center justify-center gap-2 disabled:opacity-50 transition-all cursor-pointer text-sm"
              >
                <span>
                  {loading
                    ? 'Processing...'
                    : forgotPassword
                    ? 'Send Password Reset Email'
                    : mode === 'register'
                    ? 'Create Cloud Account'
                    : 'Log In'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {forgotPassword && (
                <button
                  type="button"
                  onClick={() => setForgotPassword(false)}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] text-center mt-1 cursor-pointer"
                >
                  Back to Log In
                </button>
              )}
            </form>
          )}

          {/* Toggle between Login and Register */}
          <div className="pt-3 border-t border-[var(--border-subtle)] text-center text-xs text-[var(--text-muted)]">
            {mode === 'register' ? (
              <span>
                Already have a PulseGrid account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMessage(null);
                    setOtpStep(false);
                  }}
                  className="text-[var(--accent-water)] font-bold hover:underline cursor-pointer"
                >
                  Log In
                </button>
              </span>
            ) : (
              <span>
                Don’t have an account yet?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMessage(null);
                    setOtpStep(false);
                  }}
                  className="text-[var(--accent-water)] font-bold hover:underline cursor-pointer"
                >
                  Create Account
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
