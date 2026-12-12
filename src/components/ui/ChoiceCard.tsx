import React from 'react';

interface ChoiceCardProps {
  selected: boolean;
  onSelect: () => void;
  label: string;
  description?: string;
  badge?: string;
  children?: React.ReactNode;
  className?: string;
}

export function ChoiceCard({
  selected,
  onSelect,
  label,
  description,
  badge,
  children,
  className = '',
}: ChoiceCardProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className={`w-full text-start flex items-start gap-3 p-3.5 rounded-xl border transition-colors cursor-pointer ${
          selected
            ? 'border-[#9A5B25] dark:border-[#D48C46] bg-[#FAF7F2] dark:bg-[#1D1815]'
            : 'border-[#E4DDD0] dark:border-[#342D27] bg-white dark:bg-[#25201C] hover:border-[#9A5B25]/50 dark:hover:border-[#D48C46]/50'
        }`}
      >
        <span
          aria-hidden="true"
          className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
            selected
              ? 'border-[#9A5B25] dark:border-[#D48C46]'
              : 'border-[#57534E]/50 dark:border-[#B8AFA4]/50'
          }`}
        >
          {selected && (
            <span className="w-2 h-2 rounded-full bg-[#9A5B25] dark:bg-[#D48C46]" />
          )}
        </span>

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6]">
              {label}
            </span>
            {badge && (
              <span className="text-xs font-mono-tabular text-[#9A5B25] dark:text-[#D48C46]">
                {badge}
              </span>
            )}
          </div>
          {description && (
            <p className="text-xs text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </button>
      {selected && children}
    </div>
  );
}
