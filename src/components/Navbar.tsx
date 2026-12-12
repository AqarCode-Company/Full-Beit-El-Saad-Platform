import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Globe,
  LayoutDashboard,
  MapPin,
  Menu,
  Moon,
  PackageSearch,
  Search,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { prefetchRoute } from '../utils/prefetchRoutes';
import { BrandLogo } from './BrandLogo';
import { Dropdown } from './ui/Dropdown';

export function Navbar() {
  const {
    route,
    navigate,
    locale,
    setLocale,
    theme,
    toggleTheme,
    setSearchOpen,
    t,
    currency,
    setCurrency,
    user,
    isAdmin,
    cart,
    setCartOpen,
    siteSettings,
  } = useStore();

  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const bagCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    setMobileOpen(false);
  }, [route]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const navItems = [
    { path: '/shop', label: t.nav.shop },
    { path: '/collections', label: t.nav.collections },
    { path: '/bespoke', label: t.nav.bespoke },
    { path: '/trade', label: t.nav.trade },
    { path: '/about', label: t.nav.story },
  ];

  const announcement =
    locale === 'ar' ? siteSettings.announcementAr : siteSettings.announcementEn;

  return (
    <div className="sticky top-0 z-40 bg-[#FAF7F2]/94 dark:bg-[#14110F]/94 backdrop-blur-md border-b border-[#E4DDD0] dark:border-[#342D27] transition-colors">
      {!bannerDismissed && (
        <div className="bg-[#1C1917] dark:bg-[#1D1815] text-[#FAF7F2] px-3 sm:px-6 lg:px-8 min-h-9 py-1.5 flex items-center justify-between gap-3 text-xs border-b border-[#2E2925]">
          <p className="min-w-0 flex-1 truncate text-[#E4DDD0]">{announcement}</p>
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-3 text-[#E4DDD0]">
              <button
                type="button"
                onMouseEnter={() => prefetchRoute('/track')}
                onFocus={() => prefetchRoute('/track')}
                onClick={() => navigate('/track')}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {locale === 'ar' ? 'تتبع الطلب' : 'Track Order'}
              </button>
              <span aria-hidden="true">·</span>
              <Dropdown
                value={currency}
                onChange={(val) => setCurrency(val as 'EGP' | 'USD' | 'EUR')}
                ariaLabel="Currency"
                darkSurface
                align="end"
                options={[
                  { value: 'EGP', label: 'EGP' },
                  { value: 'USD', label: 'USD' },
                  { value: 'EUR', label: 'EUR' },
                ]}
              />
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => navigate('/account')}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {user ? t.nav.account : t.nav.signIn}
              </button>
              {isAdmin && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => navigate('/admin')}
                    className="text-[#E7C29E] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.nav.admin}
                  </button>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="text-[#A8A29E] hover:text-white transition-colors cursor-pointer shrink-0 p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 3-Zone Responsive Top Bar */}
      <header className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Official Bilingual Brand Mark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          aria-label={t.brandName}
          className="inline-flex items-center shrink-0 min-w-0 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A5B25]/40 rounded-lg"
        >
          <BrandLogo size="md" />
        </a>

        {/* Zone 2: Desktop Nav (1024px+ so tablets never crowd) */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#57534E] dark:text-[#B8AFA4]">
          {navItems.map((item) => {
            const active = route === item.path || (item.path !== '/' && route.startsWith(item.path));
            return (
              <a
                key={item.path}
                href={item.path}
                onMouseEnter={() => prefetchRoute(item.path)}
                onFocus={() => prefetchRoute(item.path)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                className={`relative whitespace-nowrap shrink-0 py-1 transition-colors ${
                  active
                    ? 'text-[#1C1917] dark:text-[#F5EFE6]'
                    : 'hover:text-[#1C1917] dark:hover:text-[#F5EFE6]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#9A5B25] dark:bg-[#D48C46]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Search, Theme, Language (Desktop), Bag & Mobile Menu Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={locale === 'ar' ? 'فتح البحث' : 'Open search'}
            title={locale === 'ar' ? 'بحث (Ctrl+K)' : 'Search (Ctrl+K)'}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[#E4DDD0] dark:border-[#342D27] bg-white dark:bg-[#25201C] text-[#1C1917] dark:text-[#F5EFE6] hover:border-[#9A5B25] dark:hover:border-[#D48C46] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark'
                ? locale === 'ar'
                  ? 'التبديل للوضع الفاتح'
                  : 'Switch to light mode'
                : locale === 'ar'
                  ? 'التبديل للوضع الداكن'
                  : 'Switch to dark mode'
            }
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[#E4DDD0] dark:border-[#342D27] bg-white dark:bg-[#25201C] text-[#1C1917] dark:text-[#F5EFE6] hover:border-[#9A5B25] dark:hover:border-[#D48C46] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, rotate: -35, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 35, scale: 0.8 }}
                transition={{ duration: 0.16 }}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-[#D48C46]" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>

          <button
            type="button"
            onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
            aria-label={locale === 'en' ? 'Switch to Arabic' : 'Switch to English'}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 h-10 rounded-xl border border-[#E4DDD0] dark:border-[#342D27] bg-white dark:bg-[#25201C] text-xs font-medium text-[#1C1917] dark:text-[#F5EFE6] hover:border-[#9A5B25] dark:hover:border-[#D48C46] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#9A5B25] dark:text-[#D48C46]" />
            <span>{locale === 'en' ? 'عربي' : 'EN'}</span>
          </button>

          <button
            type="button"
            onMouseEnter={() => prefetchRoute('/account')}
            onFocus={() => prefetchRoute('/account')}
            onClick={() => navigate('/account')}
            aria-label={user ? t.nav.account : t.nav.signIn}
            title={user ? t.nav.account : t.nav.signIn}
            className={`hidden lg:flex w-10 h-10 rounded-xl border transition-colors items-center justify-center shrink-0 cursor-pointer ${
              route === '/account' || route === '/track'
                ? 'border-[#9A5B25] dark:border-[#D48C46] bg-[#F2ECE1] dark:bg-[#25201C] text-[#9A5B25] dark:text-[#D48C46]'
                : 'border-[#E4DDD0] dark:border-[#342D27] bg-white dark:bg-[#25201C] text-[#1C1917] dark:text-[#F5EFE6] hover:border-[#9A5B25] dark:hover:border-[#D48C46]'
            }`}
          >
            <User className="w-4 h-4" />
          </button>

          {isAdmin && (
            <button
              type="button"
              onMouseEnter={() => prefetchRoute('/admin')}
              onFocus={() => prefetchRoute('/admin')}
              onClick={() => navigate('/admin')}
              aria-label={t.nav.admin}
              className={`hidden lg:inline-flex items-center gap-1.5 px-3 h-10 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                route === '/admin'
                  ? 'border-[#9A5B25] dark:border-[#D48C46] bg-[#9A5B25] dark:bg-[#D48C46] text-[#FAF7F2] dark:text-[#14110F]'
                  : 'border-[#9A5B25]/45 dark:border-[#D48C46]/45 bg-[#F2ECE1] dark:bg-[#25201C] text-[#9A5B25] dark:text-[#D48C46] hover:border-[#9A5B25] dark:hover:border-[#D48C46]'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>{t.nav.admin}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`${t.nav.bag} (${bagCount})`}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 h-9 sm:h-10 rounded-xl bg-[#1C1917] dark:bg-[#D48C46] text-[#FAF7F2] dark:text-[#14110F] text-xs font-medium hover:bg-[#9A5B25] dark:hover:bg-[#E19E59] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">{t.nav.bag}</span>
            <span className="font-mono-tabular">({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[#E4DDD0] dark:border-[#342D27] bg-white dark:bg-[#25201C] text-[#1C1917] dark:text-[#F5EFE6] hover:border-[#9A5B25] dark:hover:border-[#D48C46] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden inner-scroll overflow-y-auto max-h-[calc(100vh-5.5rem)] bg-[#FAF7F2] dark:bg-[#14110F] border-t border-[#E4DDD0] dark:border-[#342D27] px-4 py-5 space-y-4 shadow-xl"
          >
            <nav className="flex flex-col gap-1.5">
              {navItems.map((item) => {
                const active =
                  route === item.path || (item.path !== '/' && route.startsWith(item.path));
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      navigate(item.path);
                      setMobileOpen(false);
                    }}
                    className={`text-start py-3 px-3.5 rounded-xl text-base font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F2ECE1] dark:bg-[#25201C] text-[#9A5B25] dark:text-[#D48C46]'
                        : 'text-[#1C1917] dark:text-[#F5EFE6] hover:bg-[#F2ECE1] dark:hover:bg-[#25201C]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              <div className="my-1 border-t border-[#E4DDD0] dark:border-[#342D27]" />

              <button
                type="button"
                onClick={() => {
                  navigate('/track');
                  setMobileOpen(false);
                }}
                className="flex items-center gap-2.5 text-start py-2.5 px-3.5 rounded-xl text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6] hover:bg-[#F2ECE1] dark:hover:bg-[#25201C] cursor-pointer"
              >
                <PackageSearch className="w-4 h-4 text-[#9A5B25] dark:text-[#D48C46]" />
                <span>{locale === 'ar' ? 'تتبع حالة الطلب' : 'Track Order Status'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigate('/contact');
                  setMobileOpen(false);
                }}
                className="flex items-center gap-2.5 text-start py-2.5 px-3.5 rounded-xl text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6] hover:bg-[#F2ECE1] dark:hover:bg-[#25201C] cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#9A5B25] dark:text-[#D48C46]" />
                <span>{locale === 'ar' ? 'معرض القاهرة وحجز موعد' : 'Cairo Showroom & Visit'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  navigate('/account');
                  setMobileOpen(false);
                }}
                className="flex items-center gap-2.5 text-start py-2.5 px-3.5 rounded-xl text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6] hover:bg-[#F2ECE1] dark:hover:bg-[#25201C] cursor-pointer"
              >
                <User className="w-4 h-4 text-[#9A5B25] dark:text-[#D48C46]" />
                <span>{user ? t.nav.account : t.nav.signIn}</span>
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    navigate('/admin');
                    setMobileOpen(false);
                  }}
                  className="flex items-center gap-2.5 text-start py-2.5 px-3.5 rounded-xl text-sm font-medium text-[#9A5B25] dark:text-[#D48C46] hover:bg-[#F2ECE1] dark:hover:bg-[#25201C] cursor-pointer"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>{t.nav.admin}</span>
                </button>
              )}
            </nav>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E4DDD0] dark:border-[#342D27] text-xs">
              <button
                type="button"
                onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E4DDD0] dark:border-[#342D27] bg-white dark:bg-[#25201C] text-[#1C1917] dark:text-[#F5EFE6] font-medium cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#9A5B25] dark:text-[#D48C46]" />
                <span>{locale === 'en' ? 'العربية' : 'English'}</span>
              </button>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27]">
                {(['EGP', 'USD', 'EUR'] as const).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`px-2.5 py-1.5 rounded-lg font-mono-tabular transition-colors cursor-pointer ${
                      currency === cur
                        ? 'bg-[#1C1917] dark:bg-[#D48C46] text-[#FAF7F2] dark:text-[#14110F] font-medium'
                        : 'text-[#57534E] dark:text-[#B8AFA4]'
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
