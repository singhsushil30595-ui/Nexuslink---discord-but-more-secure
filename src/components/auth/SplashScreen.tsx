import React, { useEffect, useState } from 'react';
import { ShieldCheck, Zap } from 'lucide-react';

export const SplashScreen: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    setPulse(true);
    const timer = setTimeout(() => {
      onFinish();
    }, 1800); // 1.8 seconds smooth splash animation
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg-canvas)] flex flex-col items-center justify-center p-6 text-[var(--text-primary)] select-none overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-sky-500/10 blur-[120px] pointer-events-none -top-20" />
      <div className="absolute w-[400px] h-[400px] rounded-full bg-cyan-500/5 blur-[100px] pointer-events-none -bottom-20" />

      {/* Center Brand Element */}
      <div className="relative flex flex-col items-center gap-6 z-10">
        <div className="relative">
          {/* Animated concentric pulse rings */}
          <div
            className={`absolute -inset-4 rounded-full bg-sky-500/15 blur-md transition-all duration-1000 ${
              pulse ? 'scale-125 opacity-100' : 'scale-90 opacity-0'
            }`}
          />
          <div
            className={`absolute -inset-8 rounded-full border border-sky-500/20 transition-all duration-1000 ${
              pulse ? 'scale-110 opacity-70' : 'scale-75 opacity-0'
            }`}
          />

          {/* Cute Liquid Water Droplet Sphere */}
          <div className="water-bubble w-24 h-24 rounded-full flex items-center justify-center relative shadow-2xl">
            <Zap className="w-12 h-12 text-sky-200 fill-sky-200/20 animate-pulse" />
          </div>
        </div>

        {/* Brand Name & Tagline */}
        <div className="text-center flex flex-col items-center gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
            <span>PulseGrid</span>
            <span className="water-dot w-2.5 h-2.5" />
          </h1>
          <p className="text-xs text-[var(--text-muted)] font-medium tracking-wide">
            Real-Time Communities • Voice Rooms • Secure DMs
          </p>
        </div>

        {/* Loading Indicator */}
        <div className="w-36 h-1 rounded-full bg-white/10 overflow-hidden mt-4">
          <div className="h-full bg-gradient-to-r from-sky-400 to-cyan-300 rounded-full animate-[pulse_1.2s_ease-in-out_infinite]" />
        </div>
      </div>

      {/* Bottom Security Badge */}
      <div className="absolute bottom-8 flex items-center gap-2 text-[11px] text-[var(--text-muted)] font-medium">
        <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
        <span>End-to-End Secure Cloud Synchronization</span>
      </div>
    </div>
  );
};
