import React, { useEffect, useState } from 'react';
import { Activity, ShieldCheck, Zap } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 bg-[#07090e] flex flex-col items-center justify-center p-6 text-white select-none overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-violet-600/15 blur-[120px] pointer-events-none -top-20" />
      <div className="absolute w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none -bottom-20" />

      {/* Center Brand Element */}
      <div className="relative flex flex-col items-center gap-6 z-10">
        <div className="relative">
          {/* Animated concentric pulse rings */}
          <div
            className={`absolute -inset-4 rounded-3xl bg-violet-500/20 blur-md transition-all duration-1000 ${
              pulse ? 'scale-125 opacity-100' : 'scale-90 opacity-0'
            }`}
          />
          <div
            className={`absolute -inset-8 rounded-full border border-violet-500/20 transition-all duration-1000 ${
              pulse ? 'scale-110 opacity-70' : 'scale-75 opacity-0'
            }`}
          />

          {/* Core Logo Emblem */}
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-0.5 shadow-2xl shadow-violet-600/40 relative">
            <div className="w-full h-full rounded-[22px] bg-[#0c0f1a] flex items-center justify-center">
              <Zap className="w-12 h-12 text-violet-400 fill-violet-400/20 animate-pulse" />
            </div>
          </div>
        </div>

        {/* Brand Name & Tagline */}
        <div className="text-center flex flex-col items-center gap-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <span>PulseGrid</span>
            <span className="w-2 h-2 rounded-full bg-violet-400 animate-ping" />
          </h1>
          <p className="text-xs text-slate-400 font-medium tracking-wide">
            Real-Time Communities • Voice Rooms • Secure DMs
          </p>
        </div>

        {/* Loading Indicator */}
        <div className="w-36 h-1 rounded-full bg-slate-800/80 overflow-hidden mt-4">
          <div className="h-full bg-gradient-to-r from-violet-500 to-teal-400 rounded-full animate-[pulse_1.2s_ease-in-out_infinite]" />
        </div>
      </div>

      {/* Bottom Security Badge */}
      <div className="absolute bottom-8 flex items-center gap-2 text-[11px] text-slate-500 font-medium">
        <ShieldCheck className="w-3.5 h-3.5 text-violet-400" />
        <span>End-to-End Secure Cloud Synchronization</span>
      </div>
    </div>
  );
};
