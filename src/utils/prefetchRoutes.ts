const prefetched = new Set<string>();

export function prefetchRoute(path: string): void {
  const clean = path === '/' ? '/' : path.replace(/\/+$/, '');
  if (prefetched.has(clean)) return;
  prefetched.add(clean);

  if (clean === '/shop') {
    void import('../pages/ShopPage');
  } else if (clean === '/collections' || clean.startsWith('/collections/')) {
    void import('../pages/CollectionsPage');
  } else if (clean.startsWith('/products/')) {
    void import('../pages/ProductDetailPage');
  } else if (clean === '/bespoke' || clean === '/trade' || clean === '/projects') {
    void import('../pages/BespokeAndTradePages');
  } else if (clean === '/about' || clean === '/contact' || clean.startsWith('/policies/')) {
    void import('../pages/AboutAndContactPages');
  } else if (clean === '/checkout' || clean === '/cart') {
    void import('../pages/CheckoutPage');
  } else if (clean === '/account' || clean === '/track') {
    void import('../pages/AccountPage');
  } else if (clean === '/admin') {
    void import('../pages/AdminPage');
  }
}
