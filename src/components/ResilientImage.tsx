import { useState } from 'react';
import { LampCeiling } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full bg-gradient-to-br from-[#F2ECE1] via-[#FAF7F2] to-[#E4DDD0] dark:from-[#25201C] dark:via-[#1D1815] dark:to-[#14110F] flex flex-col items-center justify-center p-6 text-center text-[#57534E] dark:text-[#B8AFA4]"
        role="img"
        aria-label={alt}
      >
        <LampCeiling className="w-8 h-8 text-[#9A5B25] dark:text-[#D48C46] mb-3 stroke-[1.5]" />
        <span className="font-display text-lg text-[#1C1917] dark:text-[#F5EFE6]">
          {fallbackTitle || alt}
        </span>
        <span className="text-xs text-[#57534E] dark:text-[#B8AFA4] mt-1">
          Beit El Saad Atelier
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
