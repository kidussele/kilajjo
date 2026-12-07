import React, { useState } from 'react';
import { MARCUS_AVATAR_PATH } from '../data/seedData';

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Avatar: React.FC<AvatarProps> = ({ name, size = 'sm' }) => {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'lg' ? 'w-14 h-14 text-base' : size === 'md' ? 'w-10 h-10 text-sm' : 'w-9 h-9 text-xs';

  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div
      className={`${dims} rounded-full overflow-hidden border border-light-outline dark:border-dark-outline bg-blue-soft text-on-blue-soft shrink-0 flex items-center justify-center font-display font-semibold`}
    >
      {!failed ? (
        <img
          src={MARCUS_AVATAR_PATH}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
};
