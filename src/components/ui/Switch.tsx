import React from 'react';
import { motion } from 'motion/react';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className = '',
}: SwitchProps) {
  return (
    <div
      className={`flex items-center justify-between gap-4 ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
    >
      {(label || description) && (
        <div
          className="space-y-0.5 flex-1 min-w-0 cursor-pointer"
          onClick={() => !disabled && onChange(!checked)}
        >
          {label && (
            <div className="text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6]">{label}</div>
          )}
          {description && (
            <p className="text-xs text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A5B25] dark:focus-visible:outline-[#D48C46] ${
          checked
            ? 'bg-[#9A5B25] dark:bg-[#D48C46] border-[#9A5B25] dark:border-[#D48C46]'
            : 'bg-[#E4DDD0] dark:bg-[#342D27] border-[#D5CCBE] dark:border-[#473D35]'
        }`}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
          className={`inline-block h-4 w-4 rounded-full bg-white dark:bg-[#14110F] shadow-sm transition-transform ${
            checked ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-1 rtl:-translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
