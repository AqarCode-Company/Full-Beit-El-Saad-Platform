import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_ARCHETYPE_PRODUCTS,
  INITIAL_COLLECTIONS,
} from '../data/seedCatalog';
import { TRANSLATIONS } from '../i18n/translations';
import { ApiError, trackOrder, type TrackedOrder } from '../lib/api';
import type {
  CartItem,
  CollectionItem,
  Currency,
  Locale,
  Product,
  SiteSettings,
} from '../types/commerce';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'neutral' | 'success' | 'error';
}

export interface DeliveryDetails {
  phone: string;
  governorate: string;
  addressLine: string;
}

export interface BespokePrefill {
  productType?: string;
  materialPreference?: string;
  colorFinish?: string;
  desiredDimensions?: string;
  projectBrief?: string;
}

export type ThemeMode = 'light' | 'dark';

interface StoreContextValue {
  route: string;
  navigate: (path: string) => void;
  locale: Locale;
  setLocale: (loc: Locale) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;
  arViewerProduct: Product | null;
  setArViewerProduct: (p: Product | null) => void;
  bespokePrefill: BespokePrefill | null;
  setBespokePrefill: (prefill: BespokePrefill | null) => void;
  t: (typeof TRANSLATIONS)['en'];
  currency: Currency;
  setCurrency: (cur: Currency) => void;
  formatMoney: (egpAmount: number) => string;
  products: Product[];
  collections: CollectionItem[];
  siteSettings: SiteSettings;
  catalogLoading: boolean;
  usingSeedFallback: boolean;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: CartItem) => void;
  updateCartQty: (productId: string, finish: string, qty: number) => void;
  removeFromCart: (productId: string, finish: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  lookupOrderByNumber: (orderNumber: string, contact: string) => Promise<TrackedOrder | null>;
  deliveryDetails: DeliveryDetails;
  saveDeliveryDetails: (info: DeliveryDetails) => void;
  showToast: (text: string, tone?: 'neutral' | 'success' | 'error') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'beit_el_saad_cart_v1';
const LOCALE_STORAGE_KEY = 'beit_el_saad_locale_v1';
const THEME_STORAGE_KEY = 'beit_el_saad_theme_v1';
const WISHLIST_STORAGE_KEY = 'beit_el_saad_wishlist_v1';
const DELIVERY_STORAGE_KEY = 'beit_el_saad_delivery_v1';

function readJsonArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((entry) => typeof entry === 'string') : [];
  } catch {
    return [];
  }
}

function readDeliveryDetails(): DeliveryDetails {
  try {
    const raw = localStorage.getItem(DELIVERY_STORAGE_KEY);
    if (!raw) return { phone: '', governorate: 'Cairo', addressLine: '' };
    const parsed = JSON.parse(raw) as Partial<DeliveryDetails>;
    return {
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      governorate: typeof parsed.governorate === 'string' ? parsed.governorate : 'Cairo',
      addressLine: typeof parsed.addressLine === 'string' ? parsed.addressLine : '',
    };
  } catch {
    return { phone: '', governorate: 'Cairo', addressLine: '' };
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [locale, setLocaleState] = useState<Locale>(() => {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    return saved === 'ar' ? 'ar' : 'en';
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [arViewerProduct, setArViewerProduct] = useState<Product | null>(null);
  const [bespokePrefill, setBespokePrefill] = useState<BespokePrefill | null>(null);
  const [currency, setCurrency] = useState<Currency>('EGP');

  const products = INITIAL_ARCHETYPE_PRODUCTS;
  const collections = INITIAL_COLLECTIONS;
  const siteSettings = DEFAULT_SITE_SETTINGS;

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => readJsonArray(WISHLIST_STORAGE_KEY));
  const [deliveryDetails, setDeliveryDetails] = useState<DeliveryDetails>(() => readDeliveryDetails());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, tone: 'neutral' | 'success' | 'error' = 'neutral') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const navigate = useCallback((path: string) => {
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path);
    }
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
    localStorage.setItem(LOCALE_STORAGE_KEY, loc);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  const addToCart = useCallback(
    (item: CartItem) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === item.productId && i.finish === item.finish,
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
          return next;
        }
        return [...prev, item];
      });
      setCartOpen(true);
      showToast(
        locale === 'ar'
          ? `تمت إضافة ${item.nameAr} إلى الحقيبة`
          : `Added ${item.nameEn} to bag`,
        'success',
      );
    },
    [locale, showToast],
  );

  const updateCartQty = useCallback((productId: string, finish: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => !(i.productId === productId && i.finish === finish)));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.finish === finish ? { ...i, quantity: qty } : i,
      ),
    );
  }, []);

  const removeFromCart = useCallback((productId: string, finish: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.finish === finish)));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        if (prev.includes(productId)) {
          showToast(locale === 'ar' ? 'تمت الإزالة من المفضلة' : 'Removed from saved pieces');
          return prev.filter((id) => id !== productId);
        }
        showToast(
          locale === 'ar' ? 'تم الحفظ في المفضلة' : 'Saved to your pieces on this device',
          'success',
        );
        return [...prev, productId];
      });
    },
    [locale, showToast],
  );

  const saveDeliveryDetails = useCallback(
    (info: DeliveryDetails) => {
      setDeliveryDetails(info);
      localStorage.setItem(DELIVERY_STORAGE_KEY, JSON.stringify(info));
    },
    [],
  );

  const lookupOrderByNumber = useCallback(
    async (orderNumber: string, contact: string): Promise<TrackedOrder | null> => {
      try {
        return await trackOrder(orderNumber, contact);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    [],
  );

  const formatMoney = useCallback(
    (egpAmount: number) => {
      if (egpAmount <= 0) {
        return locale === 'ar' ? 'تسعير حسب الطلب' : 'Quote on Request';
      }
      if (currency === 'USD') {
        const val = Math.round(egpAmount / 50);
        return `~$${val.toLocaleString('en-US')} USD`;
      }
      if (currency === 'EUR') {
        const val = Math.round(egpAmount / 54);
        return `~€${val.toLocaleString('en-US')} EUR`;
      }
      return locale === 'ar'
        ? `${egpAmount.toLocaleString('en-US')} ج.م`
        : `EGP ${egpAmount.toLocaleString('en-US')}`;
    },
    [currency, locale],
  );

  const t = TRANSLATIONS[locale];

  const contextValue = useMemo<StoreContextValue>(
    () => ({
      route,
      navigate,
      locale,
      setLocale,
      theme,
      toggleTheme,
      searchOpen,
      setSearchOpen,
      quickViewProduct,
      setQuickViewProduct,
      arViewerProduct,
      setArViewerProduct,
      bespokePrefill,
      setBespokePrefill,
      t,
      currency,
      setCurrency,
      formatMoney,
      products,
      collections,
      siteSettings,
      catalogLoading: false,
      usingSeedFallback: true,
      cart,
      cartOpen,
      setCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      lookupOrderByNumber,
      deliveryDetails,
      saveDeliveryDetails,
      showToast,
    }),
    [
      route,
      navigate,
      locale,
      setLocale,
      theme,
      toggleTheme,
      searchOpen,
      quickViewProduct,
      arViewerProduct,
      bespokePrefill,
      t,
      currency,
      formatMoney,
      products,
      collections,
      siteSettings,
      cart,
      cartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      lookupOrderByNumber,
      deliveryDetails,
      saveDeliveryDetails,
      showToast,
    ],
  );

  return (
    <StoreContext.Provider value={contextValue}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 end-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto px-4 py-3 rounded-xl text-sm border shadow-lg ${
                toast.tone === 'error'
                  ? 'bg-[#FEF2F2] dark:bg-[#2A1515] border-[#FECACA] dark:border-[#7F1D1D] text-[#991B1B] dark:text-[#FCA5A5]'
                  : toast.tone === 'success'
                    ? 'bg-[#1C1917] dark:bg-[#D48C46] border-[#1C1917] dark:border-[#D48C46] text-[#FAF7F2] dark:text-[#14110F]'
                    : 'bg-white dark:bg-[#25201C] border-[#E4DDD0] dark:border-[#342D27] text-[#1C1917] dark:text-[#F5EFE6]'
              }`}
            >
              {toast.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
