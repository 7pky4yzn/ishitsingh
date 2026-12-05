import React from 'react';

export function FullscreenImage() {
  return (
    <div className="relative w-full h-[85vh] sm:h-screen md:h-[75vh] overflow-hidden bg-[#2f00ff]">
      <picture className="block w-full h-full">
        <img
          src="/assets/aistudio/Untitled-1_4a6e4ad0.jpg"
          alt="Ishit Singh"
          width={1920}
          height={1536}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="w-full h-full object-cover object-center select-none"
        />
      </picture>
    </div>
  );
}

// Backward-compatible alias for existing imports
export const AboutBentoGrid = FullscreenImage;
