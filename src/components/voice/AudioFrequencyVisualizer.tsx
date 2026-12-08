import React, { useEffect, useRef, useState } from 'react';
import { webrtcService } from '../../services/webrtc.ts';

interface AudioFrequencyVisualizerProps {
  isSpeaking: boolean;
  isMe?: boolean;
  audioLevel?: number;
  barCount?: number;
  className?: string;
  variant?: 'bars' | 'wave' | 'compact';
  color?: string;
}

/**
 * Visual Audio Frequency Spectrum and Waveform Equalizer
 * Displays real-time Web Audio API FFT frequency bins when isMe is true,
 * or dynamic organic acoustic frequency harmonics when remote participants speak.
 */
export const AudioFrequencyVisualizer: React.FC<AudioFrequencyVisualizerProps> = ({
  isSpeaking,
  isMe = false,
  audioLevel = 0,
  barCount = 12,
  className = '',
  variant = 'bars',
  color = 'sky',
}) => {
  const [frequencies, setFrequencies] = useState<number[]>(() =>
    Array(barCount).fill(4)
  );
  const animFrameRef = useRef<number | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);

  useEffect(() => {
    if (!dataArrayRef.current) {
      dataArrayRef.current = new Uint8Array(64);
    }

    let phase = 0;

    const updateFrequencies = () => {
      phase += 0.15;

      if (isMe && isSpeaking) {
        // Read real FFT bins from Web Audio Analyser
        if (dataArrayRef.current) {
          webrtcService.getByteFrequencyData(dataArrayRef.current);
          const binSize = Math.max(1, Math.floor(32 / barCount));
          const newFreqs: number[] = [];

          for (let i = 0; i < barCount; i++) {
            let sum = 0;
            for (let j = 0; j < binSize; j++) {
              sum += dataArrayRef.current[i * binSize + j] || 0;
            }
            const avg = sum / binSize;
            // Normalize to percentage between 8% and 100%
            const pct = Math.max(8, Math.min(100, Math.round((avg / 255) * 100)));
            newFreqs.push(pct);
          }
          setFrequencies(newFreqs);
        }
      } else if (isSpeaking) {
        // Synthetic organic voice acoustic harmonics for active speaker
        const amplitude = Math.max(0.35, Math.min(1.0, (audioLevel || 0.6) * 1.4));
        const newFreqs: number[] = [];

        for (let i = 0; i < barCount; i++) {
          // Bell curve centered around human voice fundamental range (200Hz - 2kHz)
          const center = barCount / 2;
          const dist = Math.abs(i - center) / center;
          const bell = Math.cos(dist * Math.PI * 0.45);

          // Combined sine wave harmonics with phase drift
          const wave1 = Math.sin(phase + i * 0.55);
          const wave2 = Math.cos(phase * 1.3 - i * 0.4);
          const wave3 = Math.sin(phase * 0.8 + i * 0.9);
          const combined = (wave1 * 0.5 + wave2 * 0.3 + wave3 * 0.2 + 1) / 2;

          const calculated = Math.round(bell * combined * amplitude * 95);
          newFreqs.push(Math.max(10, Math.min(98, calculated)));
        }
        setFrequencies(newFreqs);
      } else {
        // Resting idle baseline (subtle breathing animation)
        const idleFreqs = Array.from({ length: barCount }, (_, i) => {
          const idleWave = Math.sin(phase * 0.3 + i * 0.6) * 3 + 5;
          return Math.max(4, Math.round(idleWave));
        });
        setFrequencies(idleFreqs);
      }

      animFrameRef.current = requestAnimationFrame(updateFrequencies);
    };

    animFrameRef.current = requestAnimationFrame(updateFrequencies);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isSpeaking, isMe, audioLevel, barCount]);

  if (variant === 'compact') {
    return (
      <div
        className={`flex items-end gap-0.5 h-3.5 px-1 ${className}`}
        title={isSpeaking ? 'Speaking: Audio active' : 'Audio idle'}
      >
        {frequencies.slice(0, 4).map((h, i) => (
          <div
            key={i}
            style={{ height: `${isSpeaking ? h : 15}%` }}
            className={`w-0.5 rounded-full transition-all duration-75 ${
              isSpeaking
                ? 'bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.8)]'
                : 'bg-white/25'
            }`}
          />
        ))}
      </div>
    );
  }

  if (variant === 'wave') {
    return (
      <div className={`flex items-center justify-center gap-1 h-8 ${className}`}>
        {frequencies.map((h, i) => (
          <div
            key={i}
            style={{
              height: `${Math.max(6, isSpeaking ? h : 8)}%`,
              transform: `scaleY(${isSpeaking ? 1 : 0.4})`,
            }}
            className={`w-1 rounded-full transition-all duration-75 ${
              isSpeaking
                ? 'bg-gradient-to-t from-sky-500 via-sky-400 to-cyan-300 shadow-[0_0_8px_rgba(56,189,248,0.7)]'
                : 'bg-white/15'
            }`}
          />
        ))}
      </div>
    );
  }

  // Default 'bars' variant (full responsive equalizer spectrum)
  return (
    <div
      className={`flex items-end justify-center gap-1 sm:gap-1.5 h-10 px-2 py-1 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 ${className}`}
      title={isSpeaking ? 'Voice frequency active' : 'Microphone silent'}
    >
      {frequencies.map((h, i) => {
        // Gradient color bands: sky cyan -> blue -> accent
        const isHigh = h > 70;
        return (
          <div
            key={i}
            className="flex flex-col items-center justify-end h-full w-1 sm:w-1.5"
          >
            <div
              style={{ height: `${h}%` }}
              className={`w-full rounded-full transition-all duration-75 relative ${
                isSpeaking
                  ? isHigh
                    ? 'bg-gradient-to-t from-sky-500 via-cyan-400 to-white shadow-[0_0_10px_rgba(56,189,248,0.9)]'
                    : 'bg-gradient-to-t from-blue-600 via-sky-400 to-cyan-300 shadow-[0_0_6px_rgba(56,189,248,0.6)]'
                  : 'bg-white/15'
              }`}
            >
              {/* Glossy top specular reflection bead on high frequency */}
              {isSpeaking && h > 40 && (
                <span className="absolute -top-0.5 left-0 right-0 h-1 bg-white rounded-full opacity-90 shadow-sm" />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Expanding Acoustic Frequency Ripples surrounding avatar when speaking
 */
export const FrequencyRippleRings: React.FC<{ isSpeaking: boolean }> = ({ isSpeaking }) => {
  if (!isSpeaking) return null;

  return (
    <div className="absolute -inset-4 pointer-events-none flex items-center justify-center">
      {/* Outer ripple ring */}
      <span className="absolute inset-0 rounded-full border-2 border-sky-400/40 animate-ping opacity-75" />
      {/* Middle harmonic ring */}
      <span className="absolute -inset-2 rounded-full border border-cyan-300/30 animate-pulse duration-1000" />
      {/* Glow aura */}
      <span className="absolute inset-0 rounded-full bg-sky-400/10 blur-md" />
    </div>
  );
};

/**
 * Compact Soundwave Indicator for participant badges
 */
export const VoiceSoundwaveBadge: React.FC<{ isSpeaking: boolean; className?: string }> = ({
  isSpeaking,
  className = '',
}) => {
  return (
    <div
      className={`inline-flex items-center gap-0.5 h-3 px-1.5 py-0.5 rounded-full ${
        isSpeaking
          ? 'bg-sky-500/20 text-sky-400 border border-sky-400/40'
          : 'bg-white/5 text-[var(--text-muted)] border border-transparent'
      } ${className}`}
      title={isSpeaking ? 'Speaking' : 'Idle'}
    >
      <span
        className={`w-0.5 rounded-full transition-all duration-150 ${
          isSpeaking ? 'h-2 bg-sky-400 animate-pulse' : 'h-1 bg-current opacity-40'
        }`}
      />
      <span
        className={`w-0.5 rounded-full transition-all duration-150 ${
          isSpeaking ? 'h-3 bg-cyan-300 animate-pulse delay-75' : 'h-1 bg-current opacity-40'
        }`}
      />
      <span
        className={`w-0.5 rounded-full transition-all duration-150 ${
          isSpeaking ? 'h-2.5 bg-sky-400 animate-pulse delay-150' : 'h-1 bg-current opacity-40'
        }`}
      />
      <span
        className={`w-0.5 rounded-full transition-all duration-150 ${
          isSpeaking ? 'h-1.5 bg-sky-400 animate-pulse delay-200' : 'h-1 bg-current opacity-40'
        }`}
      />
    </div>
  );
};
