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
      accent: 'from-sky-500 to-blue-600',
    },
    {
      icon: MessageSquare,
      title: 'Instant Real-Time Chat',
      description: 'Fluid direct messages, group conversations, media attachments, markdown syntax, and rich reactions.',
      accent: 'from-cyan-500 to-sky-600',
    },
    {
      icon: Mic,
      title: 'Crystal Voice & Video',
      description: 'Hop into always-on voice channels, screen share high-FPS streams, and hang out with zero lag.',
      accent: 'from-sky-400 to-teal-500',
    },
    {
      icon: ShieldCheck,
      title: 'Genuine Friends Discovery',
      description: 'Connect with real people from your phone address book. Zero bots, zero fabricated profiles, 100% privacy.',
      accent: 'from-blue-500 to-cyan-500',
    },
  ];

  const current = features[activeFeature];
  const IconComponent = current.icon;

  return (
    <div className="fixed inset-0 z-40 bg-[var(--bg-canvas)] flex flex-col justify-between p-6 sm:p-10 text-[var(--text-primary)] select-none overflow-y-auto transition-colors">
      {/* Ambient background aura */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-sky-500/5 blur-[140px] pointer-events-none -top-40 -left-20" />
      <div className="absolute w-[400px] h-[400px] rounded-full bg-cyan-500/5 blur-[130px] pointer-events-none -bottom-20 -right-20" />

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 water-bubble flex items-center justify-center text-white">
            <Zap className="w-5 h-5 drop-shadow-sm" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-[var(--text-primary)] leading-none">PulseGrid</h1>
            <span className="text-[10px] text-[var(--text-muted)] font-medium tracking-wide">Community Platform</span>
          </div>
        </div>

        {onExplorePublic && (
          <button
            onClick={onExplorePublic}
            className="flex items-center gap-1.5 px-3 py-1.5 water-pill text-[var(--text-primary)] text-xs font-semibold cursor-pointer"
          >
            <Globe2 className="w-3.5 h-3.5 text-sky-400" />
            <span>Explore Public</span>
          </button>
        )}
      </div>

      {/* Center Hero & Feature Showcase */}
      <div className="relative z-10 max-w-md mx-auto my-auto py-8 flex flex-col items-center text-center">
        {/* Animated Feature Icon in Cute Water Bubble */}
        <div className="relative mb-6">
          <div className="w-20 h-20 water-bubble flex items-center justify-center text-white shadow-2xl">
            <IconComponent className="w-8 h-8 drop-shadow-md text-white" />
          </div>
          <span className="water-dot absolute -top-1 -right-1" />
        </div>

        {/* Feature Title & Description */}
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
          {current.title}
        </h2>
        <p className="text-sm text-[var(--text-muted)] mt-3 max-w-sm leading-relaxed">
          {current.description}
        </p>

        {/* Carousel Dots */}
        <div className="flex items-center gap-2 mt-6">
          {features.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveFeature(idx)}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                activeFeature === idx
                  ? 'w-6 bg-sky-400 shadow-sm shadow-sky-400/50'
                  : 'w-2 bg-white/20 hover:bg-white/40'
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
          className="w-full py-3.5 px-6 water-btn-primary flex items-center justify-center gap-2 cursor-pointer text-sm"
        >
          <UserPlus className="w-4 h-4" />
          <span>Create an Account</span>
          <ArrowRight className="w-4 h-4 ml-1 opacity-70" />
        </button>

        {/* Secondary: Log In */}
        <button
          onClick={onLogIn}
          className="w-full py-3.5 px-6 water-pill text-[var(--text-primary)] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogIn className="w-4 h-4 text-sky-400" />
          <span>Log In with Phone or Email</span>
        </button>

        <p className="text-[11px] text-[var(--text-muted)] text-center mt-2">
          By signing up, you agree to PulseGrid’s privacy-first terms. Data persists permanently in cloud Firestore.
        </p>
      </div>
    </div>
  );
};
