import React from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';

type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'icon';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#1C1917] dark:bg-[#F5EFE6] text-[#FAF7F2] dark:text-[#14110F] hover:bg-[#9A5B25] dark:hover:bg-[#D48C46] dark:hover:text-[#14110F] border border-transparent',
  secondary:
    'bg-transparent border border-[#1C1917] dark:border-[#F5EFE6]/40 text-[#1C1917] dark:text-[#F5EFE6] hover:bg-[#1C1917] hover:text-[#FAF7F2] dark:hover:bg-[#F5EFE6] dark:hover:text-[#14110F]',
  accent:
    'bg-[#9A5B25] dark:bg-[#D48C46] text-[#FAF7F2] dark:text-[#14110F] hover:bg-[#7E481B] dark:hover:bg-[#E19E59] border border-transparent',
  ghost:
    'bg-transparent text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6] hover:bg-[#F2ECE1] dark:hover:bg-[#25201C] border border-transparent',
  icon:
    'bg-white dark:bg-[#25201C] text-[#1C1917] dark:text-[#F5EFE6] border border-[#E4DDD0] dark:border-[#342D27] hover:border-[#9A5B25] dark:hover:border-[#D48C46]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs min-h-[38px]',
  md: 'px-5 py-2.5 text-sm min-h-[42px]',
  lg: 'px-6 py-3.5 text-sm min-h-[46px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A5B25] dark:focus-visible:outline-[#D48C46] ${
        variant === 'icon' ? 'p-2.5 min-h-[40px] min-w-[40px]' : SIZE_CLASSES[size]
      } ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
