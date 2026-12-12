import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
  className?: string;
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  className = '',
}: QuantityStepperProps) {
  const btnCls = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textCls = size === 'sm' ? 'w-7 text-xs' : 'w-9 text-sm';

  return (
    <div
      className={`inline-flex items-center rounded-xl border border-[#E4DDD0] dark:border-[#342D27] bg-white dark:bg-[#25201C] p-1 ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className={`${btnCls} rounded-lg flex items-center justify-center text-[#1C1917] dark:text-[#F5EFE6] hover:bg-[#F2ECE1] dark:hover:bg-[#1D1815] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer`}
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span className={`${textCls} text-center font-mono-tabular text-[#1C1917] dark:text-[#F5EFE6]`}>
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={`${btnCls} rounded-lg flex items-center justify-center text-[#1C1917] dark:text-[#F5EFE6] hover:bg-[#F2ECE1] dark:hover:bg-[#1D1815] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer`}
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
