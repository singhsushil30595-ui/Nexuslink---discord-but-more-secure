import React from 'react';
import { UserStatus } from '../../types/index.ts';

interface AvatarProps {
  name: string;
  color?: string;
  avatarUrl?: string;
  status?: UserStatus;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  color = '#6366f1',
  avatarUrl,
  status,
  size = 'md',
  className = '',
}) => {
  const sizeMap = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm font-semibold',
    lg: 'w-14 h-14 text-lg font-bold',
    xl: 'w-20 h-20 text-2xl font-bold',
  };

  const statusSizeMap = {
    xs: 'w-2 h-2 ring-1',
    sm: 'w-2.5 h-2.5 ring-1.5',
    md: 'w-3 h-3 ring-2',
    lg: 'w-4 h-4 ring-2',
    xl: 'w-5 h-5 ring-2.5',
  };

  const statusColorMap: Record<UserStatus, string> = {
    online: 'water-dot',
    idle: 'bg-amber-400',
    dnd: 'bg-rose-500',
    offline: 'bg-slate-400',
  };

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className={`relative inline-flex shrink-0 select-none ${className}`}>
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={name}
          referrerPolicy="no-referrer"
          className={`${sizeMap[size]} rounded-full object-cover shadow-inner`}
        />
      ) : (
        <div
          style={{ backgroundColor: color }}
          className={`${sizeMap[size]} rounded-full flex items-center justify-center text-white shadow-inner font-sans tracking-tight`}
          aria-label={name}
        >
          {initials}
        </div>
      )}

      {status && (
        <span
          className={`absolute bottom-0 right-0 rounded-full ring-[var(--bg-surface)] ${statusColorMap[status]} ${statusSizeMap[size]}`}
          title={`Status: ${status}`}
          aria-label={`Status: ${status}`}
        />
      )}
    </div>
  );
};
