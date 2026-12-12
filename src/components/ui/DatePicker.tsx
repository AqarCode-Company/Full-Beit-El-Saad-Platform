import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

interface DatePickerProps {
  value: string;
  onChange: (isoDate: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  minDate?: string;
  align?: 'start' | 'end';
  className?: string;
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIsoDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

export function DatePicker({
  value,
  onChange,
  label,
  placeholder,
  required = false,
  minDate,
  align = 'start',
  className = '',
}: DatePickerProps) {
  const { locale } = useStore();
  const isAr = locale === 'ar';
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const effectiveMin = minDate ?? todayIso;
  const parsedValue = useMemo(() => parseIsoDate(value), [value]);

  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const base = parseIsoDate(value) || new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  useEffect(() => {
    if (parsedValue) {
      setViewMonth(new Date(parsedValue.getFullYear(), parsedValue.getMonth(), 1));
    }
  }, [parsedValue]);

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

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-US', {
        month: 'long',
        year: 'numeric',
      }).format(viewMonth),
    [viewMonth, isAr],
  );

  const weekdays = useMemo(() => {
    const baseSunday = new Date(2026, 2, 1); // Sunday
    const fmt = new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-US', { weekday: 'narrow' });
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(baseSunday);
      d.setDate(baseSunday.getDate() + idx);
      return fmt.format(d);
    });
  }, [isAr]);

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(year, month, d));
    return cells;
  }, [viewMonth]);

  const formattedDisplay = useMemo(() => {
    if (!parsedValue) return '';
    return new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(parsedValue);
  }, [parsedValue, isAr]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-xs text-[#57534E] dark:text-[#B8AFA4] mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={label || (isAr ? 'اختر التاريخ' : 'Select date')}
          onClick={() => setOpen((o) => !o)}
          className={`w-full min-h-[42px] rounded-xl bg-white dark:bg-[#25201C] border px-3.5 py-2.5 text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#9A5B25] dark:focus-visible:outline-[#D48C46] ${
            open
              ? 'border-[#9A5B25] dark:border-[#D48C46]'
              : 'border-[#E4DDD0] dark:border-[#342D27] hover:border-[#9A5B25]/60 dark:hover:border-[#D48C46]/60'
          }`}
        >
          <span
            className={`truncate ${
              formattedDisplay
                ? 'text-[#1C1917] dark:text-[#F5EFE6] font-medium'
                : 'text-[#57534E]/75 dark:text-[#B8AFA4]/75'
            }`}
          >
            {formattedDisplay || placeholder || (isAr ? 'اختر التاريخ...' : 'Select date...')}
          </span>
          <span className="flex items-center gap-1.5 shrink-0">
            {value && !required && (
              <span
                role="button"
                tabIndex={0}
                aria-label={isAr ? 'مسح التاريخ' : 'Clear date'}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.stopPropagation();
                    onChange('');
                  }
                }}
                className="p-0.5 rounded-md text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]"
              >
                <X className="w-3.5 h-3.5" />
              </span>
            )}
            <Calendar className="w-4 h-4 text-[#9A5B25] dark:text-[#D48C46]" />
          </span>
        </button>

        {/* Hidden input preserves HTML required validation cleanly when needed */}
        {required && (
          <input
            tabIndex={-1}
            aria-hidden="true"
            required
            value={value}
            onChange={() => {}}
            className="sr-only pointer-events-none"
          />
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={isAr ? 'التقويم' : 'Calendar picker'}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className={`absolute z-50 mt-1.5 w-[min(90vw,296px)] rounded-2xl overflow-hidden bg-white dark:bg-[#25201C] text-[#1C1917] dark:text-[#F5EFE6] border border-[#E4DDD0] dark:border-[#342D27] shadow-xl p-3.5 space-y-3 ${
              align === 'end' ? 'end-0' : 'start-0'
            }`}
          >
            {/* Month Header */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
                }
                aria-label={isAr ? 'الشهر السابق' : 'Previous month'}
                className="w-8 h-8 rounded-lg border border-[#E4DDD0] dark:border-[#342D27] hover:border-[#9A5B25] dark:hover:border-[#D48C46] flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
              </button>
              <span className="text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                {monthLabel}
              </span>
              <button
                type="button"
                onClick={() =>
                  setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
                }
                aria-label={isAr ? 'الشهر التالي' : 'Next month'}
                className="w-8 h-8 rounded-lg border border-[#E4DDD0] dark:border-[#342D27] hover:border-[#9A5B25] dark:hover:border-[#D48C46] flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>

            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {weekdays.map((wd, idx) => (
                <span
                  key={idx}
                  className="text-[11px] font-medium text-[#57534E] dark:text-[#B8AFA4] py-1"
                >
                  {wd}
                </span>
              ))}
            </div>

            {/* Day Grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((cell, idx) => {
                if (!cell) return <span key={`empty-${idx}`} />;
                const iso = toIsoDate(cell);
                const disabled = Boolean(effectiveMin && iso < effectiveMin);
                const selected = value === iso;
                const isToday = iso === todayIso;
                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      onChange(iso);
                      setOpen(false);
                    }}
                    className={`h-8 rounded-lg text-xs font-mono-tabular transition-colors flex items-center justify-center ${
                      disabled
                        ? 'text-[#57534E]/35 dark:text-[#B8AFA4]/30 cursor-not-allowed'
                        : selected
                          ? 'bg-[#1C1917] dark:bg-[#D48C46] text-[#FAF7F2] dark:text-[#14110F] font-semibold cursor-pointer'
                          : isToday
                            ? 'border border-[#9A5B25] dark:border-[#D48C46] text-[#9A5B25] dark:text-[#D48C46] hover:bg-[#F2ECE1] dark:hover:bg-[#342D27] cursor-pointer'
                            : 'text-[#1C1917] dark:text-[#F5EFE6] hover:bg-[#F2ECE1] dark:hover:bg-[#342D27] cursor-pointer'
                    }`}
                  >
                    {cell.getDate()}
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-[#E4DDD0] dark:border-[#342D27] text-xs">
              <button
                type="button"
                onClick={() => {
                  onChange(todayIso);
                  setOpen(false);
                }}
                className="text-[#9A5B25] dark:text-[#D48C46] hover:underline cursor-pointer"
              >
                {isAr ? 'اليوم' : 'Today'}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6] cursor-pointer"
              >
                {isAr ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
