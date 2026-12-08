import React from 'react';

interface BuilderLogoProps {
  size?: 'sm' | 'md';
}

export const BuilderLogo: React.FC<BuilderLogoProps> = ({ size = 'md' }) => {
  const heightClass = size === 'sm' ? 'h-10' : 'h-14';

  return (
    <div className="flex items-center gap-3 group select-none">
      <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Built by
      </span>
      <div className="relative inline-flex items-center justify-center transition-transform duration-500 ease-out group-hover:scale-[1.04]">
        <img
          src="/assets/aistudio/image_4bb1850e.png"
          alt="Kilalidus — Web Developer & Fullstack Developer"
          className={`${heightClass} w-auto object-contain bg-transparent logo-shine-glow`}
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 logo-shine-overlay" />
      </div>
    </div>
  );
};
