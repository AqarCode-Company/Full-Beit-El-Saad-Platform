import { lazy, Suspense, useEffect, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { CookieConsent } from './components/CookieConsent';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { Button } from './components/ui/Button';
import { PageRouteSkeleton } from './components/ui/Skeleton';
import { StoreProvider, useStore } from './context/StoreContext';
import { HomePage } from './pages/HomePage';

const ShopPage = lazy(() =>
  import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })),
);
const CollectionsPage = lazy(() =>
  import('./pages/CollectionsPage').then((m) => ({ default: m.CollectionsPage })),
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
);
const BespokePage = lazy(() =>
  import('./pages/BespokeAndTradePages').then((m) => ({ default: m.BespokePage })),
);
const TradePage = lazy(() =>
  import('./pages/BespokeAndTradePages').then((m) => ({ default: m.TradePage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutAndContactPages').then((m) => ({ default: m.AboutPage })),
);
const ContactPage = lazy(() =>
  import('./pages/AboutAndContactPages').then((m) => ({ default: m.ContactPage })),
);
const PolicyPage = lazy(() =>
  import('./pages/AboutAndContactPages').then((m) => ({ default: m.PolicyPage })),
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })),
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })),
);

const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer })),
);
const SearchModal = lazy(() =>
  import('./components/SearchModal').then((m) => ({ default: m.SearchModal })),
);
const QuickViewModal = lazy(() =>
  import('./components/QuickViewModal').then((m) => ({ default: m.QuickViewModal })),
);
const ARRoomViewerModal = lazy(() =>
  import('./components/ARRoomViewerModal').then((m) => ({ default: m.ARRoomViewerModal })),
);

function OnDemandOverlays() {
  const { cartOpen, searchOpen, setSearchOpen, quickViewProduct, arViewerProduct } = useStore();
  const [mountCart, setMountCart] = useState(false);
  const [mountSearch, setMountSearch] = useState(false);
  const [mountQuickView, setMountQuickView] = useState(false);
  const [mountArViewer, setMountArViewer] = useState(false);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [setSearchOpen]);

  useEffect(() => {
    if (cartOpen) setMountCart(true);
  }, [cartOpen]);

  useEffect(() => {
    if (searchOpen) setMountSearch(true);
  }, [searchOpen]);

  useEffect(() => {
    if (quickViewProduct) setMountQuickView(true);
  }, [quickViewProduct]);

  useEffect(() => {
    if (arViewerProduct) setMountArViewer(true);
  }, [arViewerProduct]);

  return (
    <Suspense fallback={null}>
      {mountCart && <CartDrawer />}
      {mountSearch && <SearchModal />}
      {mountQuickView && <QuickViewModal />}
      {mountArViewer && <ARRoomViewerModal />}
    </Suspense>
  );
}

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
    <Suspense fallback={<PageRouteSkeleton route={cleanPath} />}>
      <motion.div
        key={cleanPath}
        initial={{ opacity: 0.01, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      >
        {renderPage()}
      </motion.div>
    </Suspense>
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
            <OnDemandOverlays />
            <CookieConsent />
          </div>
        </StoreProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
