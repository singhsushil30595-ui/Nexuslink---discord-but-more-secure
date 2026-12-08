import React, { useEffect, useState } from 'react';
import { authService } from '../../services/authService.ts';
import { ShieldCheck, Copy, Check, X, Smartphone } from 'lucide-react';

export const OtpNotificationBanner: React.FC<{ onAutofill?: (code: string) => void }> = ({ onAutofill }) => {
  const [activeOtp, setActiveOtp] = useState<{ phone: string; code: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const unsubscribe = authService.onOtpDispatched((phone, code) => {
      setActiveOtp({ phone, code });
      setCopied(false);
      // Auto-hide after 30 seconds
      const timer = setTimeout(() => {
        setActiveOtp(null);
      }, 30000);
      return () => clearTimeout(timer);
    });
    return unsubscribe;
  }, []);

  if (!activeOtp) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeOtp.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    if (onAutofill) {
      onAutofill(activeOtp.code);
    }
  };

  return (
    <div className="fixed top-4 inset-x-4 max-w-md mx-auto z-[100] animate-in slide-in-from-top-4 duration-300">
      <div className="bg-[var(--bg-surface)] border border-sky-400/40 rounded-2xl p-4 shadow-2xl backdrop-blur-xl flex items-center justify-between gap-3 ring-1 ring-sky-400/20">
        <div className="flex items-center gap-3">
          <div className="water-bubble w-11 h-11 rounded-full flex items-center justify-center text-white shrink-0 shadow-md">
            <Smartphone className="w-5 h-5 text-sky-200" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold tracking-wider uppercase text-sky-400">
                PulseGrid SMS Verification
              </span>
              <span className="water-dot w-2 h-2" />
            </div>
            <div className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">
              Code: <span className="font-mono text-base font-extrabold text-sky-400 tracking-widest">{activeOtp.code}</span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">Instant code for {activeOtp.phone} (Valid for 2 min)</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleCopy}
            className="water-btn-primary px-3 py-1.5 rounded-xl text-white text-xs font-semibold flex items-center gap-1 shadow-md transition-all cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-white" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Filled' : 'Autofill'}</span>
          </button>
          <button
            onClick={() => setActiveOtp(null)}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
