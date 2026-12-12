import { useState } from 'react';
import { useStore } from '../context/StoreContext';

interface BrandLogoProps {
  variant?: 'auto' | 'onDark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-8 sm:h-9 w-auto',
  md: 'h-10 sm:h-12 w-auto',
  lg: 'h-14 sm:h-16 w-auto',
};

export function BrandLogo({
  variant = 'auto',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const { t } = useStore();
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={`font-display text-xl sm:text-2xl font-semibold tracking-tight whitespace-nowrap ${
          variant === 'onDark'
            ? 'text-[#FAF7F2]'
            : 'text-[#1C1917] dark:text-[#F5EFE6]'
        } ${className}`}
      >
        {t.brandName}
      </span>
    );
  }

  const sizeClass = SIZE_CLASSES[size];

  if (variant === 'onDark') {
    return (
      <img
        src="/assets/beit-el-saad-logo-dark.png"
        alt="Beit El Saad (بيت السعد)"
        onError={() => setFailed(true)}
        className={`${sizeClass} object-contain shrink-0 select-none ${className}`}
      />
    );
  }

  return (
    <span className={`inline-flex items-center shrink-0 select-none ${className}`}>
      <img
        src="/assets/beit-el-saad-logo.png"
        alt="Beit El Saad (بيت السعد)"
        onError={() => setFailed(true)}
        className={`${sizeClass} object-contain dark:hidden`}
      />
      <img
        src="/assets/beit-el-saad-logo-dark.png"
        alt="Beit El Saad (بيت السعد)"
        onError={() => setFailed(true)}
        className={`${sizeClass} object-contain hidden dark:block`}
      />
    </span>
  );
}
