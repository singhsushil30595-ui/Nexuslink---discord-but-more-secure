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
    <div className="fixed top-4 inset-x-4 max-w-md mx-auto z-50 animate-in slide-in-from-top-4 duration-300">
      <div className="bg-[#121829] border border-violet-500/40 rounded-2xl p-4 shadow-2xl shadow-violet-950/50 backdrop-blur-xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 shrink-0">
            <Smartphone className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold tracking-wider uppercase text-violet-400">
                PulseGrid SMS Verification
              </span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-sm font-semibold text-white mt-0.5">
              Code: <span className="font-mono text-base font-extrabold text-violet-300 tracking-widest">{activeOtp.code}</span>
            </div>
            <p className="text-[11px] text-slate-400">Sent to {activeOtp.phone} (Valid for 2 min)</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 active:scale-95 text-white text-xs font-semibold flex items-center gap-1 shadow-md transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Filled' : 'Autofill'}</span>
          </button>
          <button
            onClick={() => setActiveOtp(null)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
