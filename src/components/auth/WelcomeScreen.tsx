import React, { useState } from 'react';
import {
  Users,
  MessageSquare,
  Mic,
  ShieldCheck,
  Zap,
  ArrowRight,
  UserPlus,
  LogIn,
  Globe2,
  Sparkles,
} from 'lucide-react';

interface WelcomeScreenProps {
  onCreateAccount: () => void;
  onLogIn: () => void;
  onExplorePublic?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onCreateAccount,
  onLogIn,
  onExplorePublic,
}) => {
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: Users,
      title: 'Vibrant Communities',
      description: 'Create and join dedicated spaces for gaming squads, study circles, creator hubs, and close friends.',
      accent: 'from-violet-500 to-purple-600',
    },
    {
      icon: MessageSquare,
      title: 'Instant Real-Time Chat',
      description: 'Fluid direct messages, group conversations, media attachments, markdown syntax, and rich reactions.',
      accent: 'from-indigo-500 to-violet-600',
    },
    {
      icon: Mic,
      title: 'Crystal Voice & Video',
      description: 'Hop into always-on voice channels, screen share high-FPS streams, and hang out with zero lag.',
      accent: 'from-purple-500 to-pink-600',
    },
    {
      icon: ShieldCheck,
      title: 'Genuine Friends Discovery',
      description: 'Connect with real people from your phone address book. Zero bots, zero fabricated profiles, 100% privacy.',
      accent: 'from-emerald-500 to-teal-600',
    },
  ];

  const current = features[activeFeature];
  const IconComponent = current.icon;

  return (
    <div className="fixed inset-0 z-40 bg-[#07090e] flex flex-col justify-between p-6 sm:p-10 text-white select-none overflow-y-auto">
      {/* Ambient background aura */}
      <div className="absolute w-[600px] h-[600px] rounded-full bg-violet-600/10 blur-[140px] pointer-events-none -top-40 -left-20" />
      <div className="absolute w-[500px] h-[500px] rounded-full bg-indigo-600/10 blur-[130px] pointer-events-none -bottom-20 -right-20" />

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 p-0.5 shadow-lg shadow-violet-600/30">
            <div className="w-full h-full rounded-[14px] bg-[#0c0f1a] flex items-center justify-center">
              <Zap className="w-5 h-5 text-violet-400 fill-violet-400/20" />
            </div>
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white leading-none">PulseGrid</h1>
            <span className="text-[10px] text-slate-400 font-medium tracking-wide">Community Platform</span>
          </div>
        </div>

        {onExplorePublic && (
          <button
            onClick={onExplorePublic}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold border border-white/10 transition-all"
          >
            <Globe2 className="w-3.5 h-3.5 text-violet-400" />
            <span>Explore Public</span>
          </button>
        )}
      </div>

      {/* Center Hero & Feature Showcase */}
      <div className="relative z-10 max-w-md mx-auto my-auto py-8 flex flex-col items-center text-center">
        {/* Animated Feature Icon */}
        <div className="relative mb-6">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-600/30 via-purple-600/20 to-transparent p-0.5 border border-violet-500/30 shadow-2xl shadow-violet-900/40 flex items-center justify-center">
            <div className="w-16 h-16 rounded-[22px] bg-[#0f1424] flex items-center justify-center">
              <IconComponent className="w-8 h-8 text-violet-400" />
            </div>
          </div>
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-teal-400 border-2 border-[#07090e] animate-pulse" />
        </div>

        {/* Feature Title & Description */}
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          {current.title}
        </h2>
        <p className="text-sm text-slate-400 mt-3 max-w-sm leading-relaxed">
          {current.description}
        </p>

        {/* Carousel Dots */}
        <div className="flex items-center gap-2 mt-6">
          {features.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveFeature(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                activeFeature === idx
                  ? 'w-6 bg-gradient-to-r from-violet-500 to-teal-400'
                  : 'w-2 bg-slate-800 hover:bg-slate-700'
              }`}
              aria-label={`Feature ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Action Area */}
      <div className="relative z-10 max-w-md w-full mx-auto flex flex-col gap-3">
        {/* Primary: Create Account */}
        <button
          onClick={onCreateAccount}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 active:scale-[0.99] text-white font-bold text-sm shadow-xl shadow-violet-600/30 flex items-center justify-center gap-2 transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>Create an Account</span>
          <ArrowRight className="w-4 h-4 ml-1 opacity-70" />
        </button>

        {/* Secondary: Log In */}
        <button
          onClick={onLogIn}
          className="w-full py-3.5 px-6 rounded-2xl bg-[#0e1322] hover:bg-[#131a2e] active:scale-[0.99] text-slate-200 hover:text-white font-semibold text-sm border border-white/10 flex items-center justify-center gap-2 transition-all shadow-md"
        >
          <LogIn className="w-4 h-4 text-violet-400" />
          <span>Log In with Phone or Email</span>
        </button>

        <p className="text-[11px] text-slate-500 text-center mt-2">
          By signing up, you agree to PulseGrid’s privacy-first terms. Data persists permanently in cloud Firestore.
        </p>
      </div>
    </div>
  );
};
