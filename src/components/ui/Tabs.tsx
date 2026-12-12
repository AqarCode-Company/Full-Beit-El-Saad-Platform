import { motion } from 'motion/react';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
}

interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  layoutId?: string;
}

export function Tabs<T extends string = string>({
  items,
  activeId,
  onChange,
  layoutId = 'atelier-tab-indicator',
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className="flex flex-wrap gap-2 border-b border-[#E4DDD0] dark:border-[#342D27] pb-3"
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onChange(item.id)}
            className={`relative px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              active
                ? 'text-[#FAF7F2] dark:text-[#14110F]'
                : 'bg-[#F2ECE1] dark:bg-[#1D1815] text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 rounded-xl bg-[#1C1917] dark:bg-[#D48C46]"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
