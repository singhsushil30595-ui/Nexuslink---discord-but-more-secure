import React, { useState } from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall.ts';
import { Download, Share2, PlusSquare, X, Monitor, Smartphone } from 'lucide-react';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // If already running as installed standalone app, hide button
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        onClick={handleInstallClick}
        className={
          compact
            ? 'p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors flex items-center gap-1.5'
            : 'flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-indigo-300 text-xs font-semibold transition-all hover:scale-105 shadow-sm'
        }
        title="Download / Install PulseGrid to your desktop or mobile device"
        aria-label="Download or Install App"
      >
        <Download className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
        <span className="hidden sm:inline whitespace-nowrap">Install App</span>
      </button>

      {/* Guide Dialog when direct prompt is not supported yet or on iOS / Chrome */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
          <div className="w-full max-w-md bg-slate-950 border border-white/10 rounded-3xl shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight">Download & Install PulseGrid</h3>
                  <p className="text-xs text-slate-400">Install as a standalone desktop or mobile application</p>
                </div>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {/* Desktop Chrome / Edge / Brave Instructions */}
              <div className="p-3.5 rounded-2xl bg-slate-900 border border-white/5 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Monitor className="w-4 h-4 text-indigo-400" />
                  <span>Desktop (Chrome, Edge, Brave, Opera)</span>
                </div>
                <ol className="text-xs text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed pl-1">
                  <li>Look for the <strong>Install App</strong> icon in your browser's address bar (on the right).</li>
                  <li>Or click the browser menu (three dots <strong>⋮</strong>) &rarr; <strong>Save and share</strong> / <strong>Install PulseGrid</strong>.</li>
                  <li>Click <strong>Install</strong> to launch PulseGrid in its own dedicated, distraction-free window!</li>
                </ol>
              </div>

              {/* Mobile iOS Safari Instructions */}
              {isIOS ? (
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-white/5 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Smartphone className="w-4 h-4 text-pink-400" />
                    <span>iPhone & iPad (Safari)</span>
                  </div>
                  <ol className="text-xs text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed pl-1">
                    <li>Tap the <Share2 className="w-3.5 h-3.5 inline mx-1 text-indigo-400" /> <strong>Share</strong> button at the bottom of Safari.</li>
                    <li>Scroll down and tap <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-indigo-400" /> <strong>Add to Home Screen</strong>.</li>
                    <li>Tap <strong>Add</strong> in the top-right corner.</li>
                  </ol>
                </div>
              ) : (
                /* Mobile Android Instructions */
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-white/5 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Smartphone className="w-4 h-4 text-emerald-400" />
                    <span>Android (Chrome & Samsung Internet)</span>
                  </div>
                  <ol className="text-xs text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed pl-1">
                    <li>Tap the browser menu (<strong>⋮</strong>) in the top-right corner.</li>
                    <li>Select <strong>Install App</strong> or <strong>Add to Home Screen</strong>.</li>
                    <li>Confirm <strong>Install</strong>.</li>
                  </ol>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-2 border-t border-white/10">
              <button
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
