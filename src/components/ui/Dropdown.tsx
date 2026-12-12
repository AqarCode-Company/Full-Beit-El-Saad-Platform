import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  meta?: string;
}

interface DropdownProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: DropdownOption<T>[];
  ariaLabel?: string;
  compact?: boolean;
  align?: 'start' | 'end';
  className?: string;
  darkSurface?: boolean;
}

export function Dropdown<T extends string = string>({
  value,
  onChange,
  options,
  ariaLabel,
  compact = false,
  align = 'start',
  className = '',
  darkSurface = false,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const triggerStyles = darkSurface
    ? 'bg-transparent border-transparent rounded-lg text-[#E4DDD0] hover:text-white px-2.5 py-1 text-xs'
    : compact
      ? 'bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] rounded-xl text-[#1C1917] dark:text-[#F5EFE6] px-3 py-2 text-xs min-h-[38px]'
      : 'bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] rounded-xl text-[#1C1917] dark:text-[#F5EFE6] px-3.5 py-2.5 text-sm min-h-[42px]';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A5B25] dark:focus-visible:outline-[#D48C46] ${triggerStyles}`}
      >
        <span className="truncate whitespace-nowrap">{selected?.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute z-50 mt-1.5 min-w-full w-max max-w-[min(88vw,320px)] rounded-2xl overflow-hidden bg-white dark:bg-[#25201C] text-[#1C1917] dark:text-[#F5EFE6] border border-[#E4DDD0] dark:border-[#342D27] shadow-xl ${
              align === 'end' ? 'end-0' : 'start-0'
            }`}
          >
            <ul
              role="listbox"
              className="inner-scroll max-h-80 overflow-y-auto p-1.5 space-y-0.5"
            >
              {options.map((opt) => {
                const active = opt.value === value;
                return (
                  <li key={opt.value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                      }}
                      className={`w-full px-3 py-2 rounded-xl text-start text-xs sm:text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F2ECE1] dark:bg-[#342D27] text-[#9A5B25] dark:text-[#D48C46] font-medium'
                          : 'hover:bg-[#FAF7F2] dark:hover:bg-[#1D1815]'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
