import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ShieldCheck, Trash2, Truck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './ResilientImage';
import { Button } from './ui/Button';
import { QuantityStepper } from './ui/QuantityStepper';

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    siteSettings,
    formatMoney,
    locale,
    t,
    navigate,
  } = useStore();
  const isAr = locale === 'ar';

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen, setCartOpen]);

  const subtotal = cart.reduce((sum, item) => sum + item.priceEgp * item.quantity, 0);
  const threshold = Math.max(1, siteSettings.freeShippingThresholdEgp || 12000);
  const remaining = Math.max(0, threshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / threshold) * 100));
  const maxLeadDays = cart.reduce((max, item) => Math.max(max, item.leadTimeDays || 7), 0);

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#1C1917]/50 dark:bg-black/70 backdrop-blur-[2px]"
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            aria-label={t.cart.title}
            initial={{ x: isAr ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: isAr ? '-100%' : '100%' }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-[#FAF7F2] dark:bg-[#1D1815] text-[#1C1917] dark:text-[#F5EFE6] h-full flex flex-col border-s border-[#E4DDD0] dark:border-[#342D27] shadow-2xl"
          >
            <div className="px-6 py-5 border-b border-[#E4DDD0] dark:border-[#342D27] flex items-center justify-between">
              <h2 className="font-display text-2xl font-medium">{t.cart.title}</h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="p-2 rounded-xl text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {cart.length > 0 && (
              <div className="px-6 py-3 bg-[#F2ECE1] dark:bg-[#25201C] border-b border-[#E4DDD0] dark:border-[#342D27] space-y-2">
                <div className="flex items-center gap-2 text-xs text-[#1C1917] dark:text-[#F5EFE6]">
                  <Truck className="w-3.5 h-3.5 text-[#9A5B25] dark:text-[#D48C46] shrink-0" />
                  <span>
                    {remaining === 0
                      ? t.checkout.freeShippingUnlocked
                      : isAr
                        ? `متبقي ${formatMoney(remaining)} لتفعيل الشحن الأساسي المجاني`
                        : `Add ${formatMoney(remaining)} more for complimentary standard shipping`}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#E4DDD0] dark:bg-[#342D27] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#9A5B25] dark:bg-[#D48C46] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="inner-scroll flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <p className="text-[#57534E] dark:text-[#B8AFA4]">{t.cart.empty}</p>
                  <Button
                    onClick={() => {
                      setCartOpen(false);
                      navigate('/shop');
                    }}
                  >
                    {t.cart.browseCta}
                  </Button>
                </div>
              ) : (
                cart.map((item) => {
                  const name = isAr ? item.nameAr : item.nameEn;
                  return (
                    <div
                      key={`${item.productId}-${item.finish}`}
                      className="flex gap-4 pb-6 border-b border-[#E4DDD0] dark:border-[#342D27]"
                    >
                      <div className="w-20 h-20 rounded-xl bg-[#F2ECE1] dark:bg-[#25201C] shrink-0 overflow-hidden">
                        <ResilientImage src={item.imageUrl} alt={name} />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold truncate">{name}</h3>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.finish)}
                            aria-label={t.cart.remove}
                            className="text-[#57534E] dark:text-[#B8AFA4] hover:text-[#991B1B] dark:hover:text-[#FCA5A5] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">{item.finish}</p>
                        <p className="text-sm font-mono-tabular">
                          {formatMoney(item.priceEgp * item.quantity)}
                        </p>
                        <div className="pt-2">
                          <QuantityStepper
                            size="sm"
                            min={0}
                            max={50}
                            value={item.quantity}
                            onChange={(next) => updateCartQty(item.productId, item.finish, next)}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="px-6 py-5 bg-[#F2ECE1] dark:bg-[#14110F] border-t border-[#E4DDD0] dark:border-[#342D27] space-y-4">
                <div className="flex items-start gap-2 text-xs text-[#57534E] dark:text-[#B8AFA4]">
                  <ShieldCheck className="w-4 h-4 text-[#2D5D5C] dark:text-[#4C918F] shrink-0 mt-0.5" />
                  <span>
                    {t.cart.fragileNotice} ({isAr ? `تجهيز خلال ~${maxLeadDays} يوم` : `Est. atelier dispatch ~${maxLeadDays} days`})
                  </span>
                </div>
                <div className="flex items-center justify-between text-base font-semibold">
                  <span>{t.cart.subtotal}</span>
                  <span className="font-mono-tabular">{formatMoney(subtotal)}</span>
                </div>
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    setCartOpen(false);
                    navigate('/checkout');
                  }}
                >
                  {t.cart.checkoutCta}
                </Button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
