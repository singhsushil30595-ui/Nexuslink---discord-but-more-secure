import React, { useEffect, useState } from 'react';
import { webrtcService } from '../../services/webrtc.ts';

interface AudioMeterProps {
  className?: string;
  bars?: number;
}

export const AudioMeter: React.FC<AudioMeterProps> = ({ className = '', bars = 20 }) => {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    webrtcService.onSpeaking((_speaking, rawLevel) => {
      setLevel(rawLevel);
    });
  }, []);

  const activeBars = Math.round(level * bars);

  return (
    <div className={`flex items-center gap-1 h-3 ${className}`} title={`Audio level: ${Math.round(level * 100)}%`}>
      {Array.from({ length: bars }).map((_, i) => {
        const isActive = i <= activeBars;
        let barColor = 'bg-emerald-500';
        if (i > bars * 0.75) {
          barColor = 'bg-rose-500';
        } else if (i > bars * 0.5) {
          barColor = 'bg-amber-400';
        }

        return (
          <div
            key={i}
            className={`w-1 rounded-sm transition-all duration-75 ${
              isActive ? `${barColor} h-full` : 'bg-white/10 h-1.5'
            }`}
          />
        );
      })}
    </div>
  );
};
