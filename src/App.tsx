import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CartDrawer } from './components/CartDrawer';
import { CookieConsent } from './components/CookieConsent';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { QuickViewModal } from './components/QuickViewModal';
import { SearchModal } from './components/SearchModal';
import { Button } from './components/ui/Button';
import { StoreProvider, useStore } from './context/StoreContext';
import { AboutPage, ContactPage, PolicyPage } from './pages/AboutAndContactPages';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import { BespokePage, TradePage } from './pages/BespokeAndTradePages';
import { CheckoutPage } from './pages/CheckoutPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';

function RouterView() {
  const { route, navigate, locale } = useStore();
  const cleanPath = route === '/' ? '/' : route.replace(/\/+$/, '');

  const renderPage = () => {
    if (cleanPath === '/') return <HomePage />;
    if (cleanPath === '/shop') return <ShopPage />;
    if (cleanPath === '/collections') return <CollectionsPage />;
    if (cleanPath.startsWith('/collections/')) {
      return <CollectionsPage activeSlug={cleanPath.replace('/collections/', '')} />;
    }
    if (cleanPath.startsWith('/products/')) {
      return <ProductDetailPage slug={cleanPath.replace('/products/', '')} />;
    }
    if (cleanPath === '/bespoke') return <BespokePage />;
    if (cleanPath === '/trade' || cleanPath === '/projects') return <TradePage />;
    if (cleanPath === '/about') return <AboutPage />;
    if (cleanPath === '/contact') return <ContactPage />;
    if (cleanPath === '/checkout' || cleanPath === '/cart') return <CheckoutPage />;
    if (cleanPath === '/account' || cleanPath === '/track') return <AccountPage />;
    if (cleanPath === '/admin') return <AdminPage />;
    if (cleanPath.startsWith('/policies/')) {
      return <PolicyPage kind={cleanPath.replace('/policies/', '')} />;
    }

    return (
      <main className="max-w-[680px] mx-auto px-6 py-24 text-center">
        <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-10 space-y-5">
          <p className="font-mono-tabular text-xs text-[#9A5B25] dark:text-[#D48C46]">404</p>
          <h1 className="font-display text-4xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
            {locale === 'ar' ? 'الصفحة غير موجودة' : 'Page Not Found'}
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
            {locale === 'ar'
              ? 'لم نعثر على هذه الصفحة في كتالوج بيت السعد.'
              : 'The requested gallery room could not be found.'}
          </p>
          <Button onClick={() => navigate('/')}>
            {locale === 'ar' ? 'العودة للرئيسية' : 'Return Home'}
          </Button>
        </div>
      </main>
    );
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={cleanPath}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      >
        {renderPage()}
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <StoreProvider>
          <div className="min-h-screen flex flex-col overflow-x-clip bg-[#FAF7F2] dark:bg-[#14110F] text-[#1C1917] dark:text-[#F5EFE6] transition-colors duration-200">
            <Navbar />
            <div className="flex-1">
              <RouterView />
            </div>
            <Footer />
            <CartDrawer />
            <SearchModal />
            <QuickViewModal />
            <CookieConsent />
          </div>
        </StoreProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
