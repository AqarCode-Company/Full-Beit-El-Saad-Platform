import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';

export interface AccordionItem {
  id: string;
  title: string;
  content: string;
}

interface AccordionProps {
  items: AccordionItem[];
  defaultOpenId?: string | null;
  variant?: 'cards' | 'divided';
  className?: string;
}

export function Accordion({
  items,
  defaultOpenId = null,
  variant = 'cards',
  className = '',
}: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);

  if (variant === 'divided') {
    return (
      <div
        className={`divide-y divide-[#E4DDD0] dark:divide-[#342D27] border-t border-[#E4DDD0] dark:border-[#342D27] ${className}`}
      >
        {items.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full py-3 flex items-center justify-between gap-2 text-xs font-semibold text-start text-[#1C1917] dark:text-[#F5EFE6] cursor-pointer"
              >
                <span>{item.title}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-[#9A5B25] dark:text-[#D48C46] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="pb-3 text-xs text-[#57534E] dark:text-[#B8AFA4] leading-relaxed overflow-hidden"
                  >
                    {item.content}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <section
            key={item.id}
            className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] overflow-hidden"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-start cursor-pointer"
            >
              <h2 className="font-display text-xl sm:text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                {item.title}
              </h2>
              <ChevronDown
                className={`w-5 h-5 text-[#9A5B25] dark:text-[#D48C46] shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <p className="px-5 sm:px-6 pb-6 text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed border-t border-[#E4DDD0]/60 dark:border-[#342D27] pt-4">
                    {item.content}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        );
      })}
    </div>
  );
}
