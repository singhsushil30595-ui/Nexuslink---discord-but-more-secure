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
            ? 'p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer'
            : 'water-pill flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer'
        }
        title="Download / Install PulseGrid to your desktop or mobile device"
        aria-label="Download or Install App"
      >
        <Download className="w-3.5 h-3.5 text-sky-400 shrink-0" />
        <span className="hidden sm:inline whitespace-nowrap">Install App</span>
      </button>

      {/* Guide Dialog when direct prompt is not supported yet or on iOS / Chrome */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
          <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl shadow-2xl p-6 flex flex-col gap-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-2">
                <div className="water-bubble w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0">
                  <Download className="w-4 h-4 text-sky-200" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[var(--text-primary)] tracking-tight">Download & Install PulseGrid</h3>
                  <p className="text-xs text-[var(--text-muted)]">Install as a standalone desktop or mobile application</p>
                </div>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/10 cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {/* Desktop Chrome / Edge / Brave Instructions */}
              <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                  <Monitor className="w-4 h-4 text-sky-400" />
                  <span>Desktop (Chrome, Edge, Brave, Opera)</span>
                </div>
                <ol className="text-xs text-[var(--text-secondary)] space-y-1.5 list-decimal list-inside leading-relaxed pl-1">
                  <li>Look for the <strong>Install App</strong> icon in your browser's address bar (on the right).</li>
                  <li>Or click the browser menu (three dots <strong>⋮</strong>) &rarr; <strong>Save and share</strong> / <strong>Install PulseGrid</strong>.</li>
                  <li>Click <strong>Install</strong> to launch PulseGrid in its own dedicated, distraction-free window!</li>
                </ol>
              </div>

              {/* Mobile iOS Safari Instructions */}
              {isIOS ? (
                <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                    <Smartphone className="w-4 h-4 text-sky-400" />
                    <span>iPhone & iPad (Safari)</span>
                  </div>
                  <ol className="text-xs text-[var(--text-secondary)] space-y-1.5 list-decimal list-inside leading-relaxed pl-1">
                    <li>Tap the <Share2 className="w-3.5 h-3.5 inline mx-1 text-sky-400" /> <strong>Share</strong> button at the bottom of Safari.</li>
                    <li>Scroll down and tap <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-sky-400" /> <strong>Add to Home Screen</strong>.</li>
                    <li>Tap <strong>Add</strong> in the top-right corner.</li>
                  </ol>
                </div>
              ) : (
                /* Mobile Android Instructions */
                <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
                    <Smartphone className="w-4 h-4 text-sky-400" />
                    <span>Android (Chrome & Samsung Internet)</span>
                  </div>
                  <ol className="text-xs text-[var(--text-secondary)] space-y-1.5 list-decimal list-inside leading-relaxed pl-1">
                    <li>Tap the browser menu (<strong>⋮</strong>) in the top-right corner.</li>
                    <li>Select <strong>Install App</strong> or <strong>Add to Home Screen</strong>.</li>
                    <li>Confirm <strong>Install</strong>.</li>
                  </ol>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-2 border-t border-[var(--border-subtle)]">
              <button
                onClick={() => setShowGuide(false)}
                className="px-5 py-2.5 water-btn-primary text-white rounded-xl text-xs font-semibold cursor-pointer"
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
