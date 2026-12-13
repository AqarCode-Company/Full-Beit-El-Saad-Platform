import { useEffect, useRef, useState } from 'react';
import { LampCeiling } from 'lucide-react';
import heroAtelierUrl from '../assets/images/hero_beit_el_saad_atelier_1797067710350.jpg';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
}

const LEGACY_IMAGE_REMAP: Record<string, string> = {
  '/src/assets/images/category_coastal_pendants_1797067710564.jpg':
    '/src/assets/images/category_coastal_pendants_clean_1797069553419.jpg',
  '/src/assets/images/hero_beit_el_saad_atelier_1797067710350.jpg': heroAtelierUrl,
};

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  priority = false,
}: ResilientImageProps) {
  const normalizedSrc = LEGACY_IMAGE_REMAP[src] ?? src;
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
    // An image restored from cache can finish before React attaches onLoad,
    // which would leave it invisible forever. Check the DOM node directly.
    const node = imgRef.current;
    if (node?.complete && node.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [normalizedSrc]);

  if (failed || !normalizedSrc) {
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
    <div className="relative w-full h-full">
      {!loaded && (
        <div
          aria-hidden="true"
          className="skeleton-shimmer absolute inset-0 pointer-events-none"
        />
      )}
      <img
        ref={imgRef}
        src={normalizedSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`${className} transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
