interface RangeSliderProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  label?: string;
  valueDisplay?: string;
  id?: string;
  ariaLabel?: string;
  className?: string;
}

export function RangeSlider({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  valueDisplay,
  id,
  ariaLabel,
  className = '',
}: RangeSliderProps) {
  const safeSpan = Math.max(0.0001, max - min);
  const pct = Math.min(100, Math.max(0, ((value - min) / safeSpan) * 100));

  return (
    <div className={`space-y-2 ${className}`}>
      {(label || valueDisplay) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label && (
            <label htmlFor={id} className="text-[#57534E] dark:text-[#B8AFA4] whitespace-nowrap">
              {label}
            </label>
          )}
          {valueDisplay && (
            <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
              {valueDisplay}
            </span>
          )}
        </div>
      )}

      <div className="relative flex items-center h-6">
        <div className="w-full h-1.5 rounded-full bg-[#E4DDD0] dark:bg-[#342D27] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#9A5B25] dark:bg-[#D48C46] transition-[width] duration-75"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#FAF7F2] dark:bg-[#14110F] border-2 border-[#9A5B25] dark:border-[#D48C46] shadow-sm transition-[left,right] duration-75"
          style={{ insetInlineStart: `calc(${pct}% - 8px)` }}
        />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={ariaLabel || label}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
    </div>
  );
}
