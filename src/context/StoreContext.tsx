import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  DEFAULT_SITE_SETTINGS,
  INITIAL_ARCHETYPE_PRODUCTS,
  INITIAL_COLLECTIONS,
} from '../data/seedCatalog';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import { TRANSLATIONS } from '../i18n/translations';
import type {
  B2BInquiryRecord,
  BespokeRequestRecord,
  CartItem,
  CollectionItem,
  Currency,
  Locale,
  OrderRecord,
  Product,
  ShowroomAppointmentRecord,
  SiteSettings,
} from '../types/commerce';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'neutral' | 'success' | 'error';
}

interface UserPrivateInfo {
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
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  loginWithGoogle: () => Promise<User | null>;
  logout: () => Promise<void>;
  products: Product[];
  collections: CollectionItem[];
  siteSettings: SiteSettings;
  catalogLoading: boolean;
  usingSeedFallback: boolean;
  refreshCatalog: () => Promise<void>;
  seedCatalogToFirestore: () => Promise<void>;
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: CartItem) => void;
  updateCartQty: (productId: string, finish: string, qty: number) => void;
  removeFromCart: (productId: string, finish: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  userRecordsLoading: boolean;
  myOrders: OrderRecord[];
  myBespokeRequests: BespokeRequestRecord[];
  myB2BInquiries: B2BInquiryRecord[];
  myAppointments: ShowroomAppointmentRecord[];
  lookupOrderByNumber: (orderNumber: string) => Promise<OrderRecord | null>;
  privateInfo: UserPrivateInfo;
  savePrivateInfo: (info: UserPrivateInfo) => Promise<void>;
  refreshUserRecords: () => Promise<void>;
  showToast: (text: string, tone?: 'neutral' | 'success' | 'error') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'beit_el_saad_cart_v1';
const LOCALE_STORAGE_KEY = 'beit_el_saad_locale_v1';
const THEME_STORAGE_KEY = 'beit_el_saad_theme_v1';
const CATALOG_CACHE_KEY = 'beit_el_saad_catalog_cache_v1';

interface CachedCatalogSnapshot {
  products: Product[];
  collections: CollectionItem[];
  siteSettings: SiteSettings;
  usingSeedFallback: boolean;
  cachedAt: number;
}

function readCatalogCache(): CachedCatalogSnapshot | null {
  try {
    const raw = localStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedCatalogSnapshot;
    if (
      Array.isArray(parsed.products) &&
      parsed.products.length > 0 &&
      Array.isArray(parsed.collections) &&
      Date.now() - (parsed.cachedAt || 0) < 1000 * 60 * 60 * 12
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initialCache = useMemo(() => readCatalogCache(), []);
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [locale, setLocaleState] = useState<Locale>(() => {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    return saved === 'ar' ? 'ar' : 'en';
  });
  const localeRef = useRef<Locale>(locale);
  localeRef.current = locale;

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [arViewerProduct, setArViewerProduct] = useState<Product | null>(null);
  const [bespokePrefill, setBespokePrefill] = useState<BespokePrefill | null>(null);
  const [currency, setCurrency] = useState<Currency>('EGP');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [hasAdminDoc, setHasAdminDoc] = useState(false);

  const [products, setProducts] = useState<Product[]>(
    () => initialCache?.products ?? INITIAL_ARCHETYPE_PRODUCTS,
  );
  const [collections, setCollections] = useState<CollectionItem[]>(
    () => initialCache?.collections ?? INITIAL_COLLECTIONS,
  );
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    () => initialCache?.siteSettings ?? DEFAULT_SITE_SETTINGS,
  );
  const [catalogLoading, setCatalogLoading] = useState<boolean>(() => !initialCache);
  const [usingSeedFallback, setUsingSeedFallback] = useState<boolean>(
    () => initialCache?.usingSeedFallback ?? true,
  );
  const hasHydratedCatalogRef = useRef<boolean>(Boolean(initialCache));

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [userRecordsLoading, setUserRecordsLoading] = useState(false);
  const [myOrders, setMyOrders] = useState<OrderRecord[]>([]);
  const [myBespokeRequests, setMyBespokeRequests] = useState<BespokeRequestRecord[]>([]);
  const [myB2BInquiries, setMyB2BInquiries] = useState<B2BInquiryRecord[]>([]);
  const [myAppointments, setMyAppointments] = useState<ShowroomAppointmentRecord[]>([]);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo>({
    phone: '',
    governorate: 'Cairo',
    addressLine: '',
  });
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

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return user.email === ADMIN_BOOTSTRAP_EMAIL || hasAdminDoc;
  }, [user, hasAdminDoc]);

  const refreshCatalog = useCallback(async () => {
    if (!hasHydratedCatalogRef.current) {
      setCatalogLoading(true);
    }
    try {
      const productsQ = query(
        collection(db, 'products'),
        where('active', '==', true),
        limit(60),
      );
      const colQ = query(collection(db, 'collections'), orderBy('sortOrder', 'asc'), limit(20));

      const [prodSnap, colSnap, settingsSnap] = await Promise.all([
        getDocs(productsQ),
        getDocs(colQ),
        getDoc(doc(db, 'siteSettings', 'storefront')),
      ]);

      const nextUsingFallback = prodSnap.empty;
      const nextProducts: Product[] = !prodSnap.empty
        ? prodSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Product, 'id'>),
            isLocalArchetype: false,
          }))
        : INITIAL_ARCHETYPE_PRODUCTS;

      const nextCollections: CollectionItem[] = !colSnap.empty
        ? colSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CollectionItem, 'id'>) }))
        : INITIAL_COLLECTIONS;

      const nextSettings: SiteSettings = settingsSnap.exists()
        ? (settingsSnap.data() as SiteSettings)
        : DEFAULT_SITE_SETTINGS;

      setProducts(nextProducts);
      setUsingSeedFallback(nextUsingFallback);
      setCollections(nextCollections);
      setSiteSettings(nextSettings);
      hasHydratedCatalogRef.current = true;

      try {
        const snapshot: CachedCatalogSnapshot = {
          products: nextProducts,
          collections: nextCollections,
          siteSettings: nextSettings,
          usingSeedFallback: nextUsingFallback,
          cachedAt: Date.now(),
        };
        localStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(snapshot));
      } catch {
        // Ignore storage quota issues cleanly
      }
    } catch (err) {
      console.warn('Catalog loaded via local archetypes while Firestore initializes:', err);
      if (!hasHydratedCatalogRef.current) {
        setProducts(INITIAL_ARCHETYPE_PRODUCTS);
        setCollections(INITIAL_COLLECTIONS);
        setSiteSettings(DEFAULT_SITE_SETTINGS);
      }
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const refreshUserRecords = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    if (!uid || !auth.currentUser?.emailVerified) {
      setWishlistIds([]);
      setMyOrders([]);
      setMyBespokeRequests([]);
      setMyB2BInquiries([]);
      setMyAppointments([]);
      setUserRecordsLoading(false);
      return;
    }

    setUserRecordsLoading(true);
    try {
      const [wishSnap, orderSnap, bespokeSnap, b2bSnap, apptSnap, privSnap] = await Promise.all([
        getDocs(query(collection(db, 'users', uid, 'wishlist'), limit(50))),
        getDocs(query(collection(db, 'orders'), where('userId', '==', uid), limit(50))),
        getDocs(query(collection(db, 'bespokeRequests'), where('userId', '==', uid), limit(50))),
        getDocs(query(collection(db, 'b2bInquiries'), where('userId', '==', uid), limit(50))),
        getDocs(query(collection(db, 'showroomAppointments'), where('userId', '==', uid), limit(50))),
        getDoc(doc(db, 'users', uid, 'private', 'info')),
      ]);

      setWishlistIds(wishSnap.docs.map((d) => d.id));
      setMyOrders(orderSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) })));
      setMyBespokeRequests(
        bespokeSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BespokeRequestRecord, 'id'>) })),
      );
      setMyB2BInquiries(
        b2bSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<B2BInquiryRecord, 'id'>) })),
      );
      setMyAppointments(
        apptSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ShowroomAppointmentRecord, 'id'>),
        })),
      );

      if (privSnap.exists()) {
        const d = privSnap.data() as Partial<UserPrivateInfo>;
        setPrivateInfo({
          phone: d.phone || '',
          governorate: d.governorate || 'Cairo',
          addressLine: d.addressLine || '',
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `users/${uid}`);
    } finally {
      setUserRecordsLoading(false);
    }
  }, []);

  const lookupOrderByNumber = useCallback(
    async (orderNumber: string): Promise<OrderRecord | null> => {
      const currentUser = auth.currentUser;
      const normalized = orderNumber.trim().toUpperCase();
      if (!currentUser || !currentUser.emailVerified || !normalized) return null;

      try {
        const q = isAdmin
          ? query(collection(db, 'orders'), where('orderNumber', '==', normalized), limit(1))
          : query(
              collection(db, 'orders'),
              where('userId', '==', currentUser.uid),
              where('orderNumber', '==', normalized),
              limit(1),
            );
        const snap = await getDocs(q);
        if (!snap.empty) {
          const docSnap = snap.docs[0];
          const found: OrderRecord = {
            id: docSnap.id,
            ...(docSnap.data() as Omit<OrderRecord, 'id'>),
          };
          setMyOrders((prev) => {
            const exists = prev.some((o) => o.id === found.id);
            return exists ? prev.map((o) => (o.id === found.id ? found : o)) : prev;
          });
          return found;
        }
        return null;
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'orders');
        return null;
      }
    },
    [isAdmin],
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser && nextUser.emailVerified) {
        try {
          const userRef = doc(db, 'users', nextUser.uid);
          const snap = await getDoc(userRef);
          const currentLocale = localeRef.current;
          if (!snap.exists()) {
            await setDoc(userRef, {
              uid: nextUser.uid,
              displayName: (nextUser.displayName || 'Client').slice(0, 120),
              preferredLocale: currentLocale,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            await updateDoc(userRef, {
              displayName: (nextUser.displayName || 'Client').slice(0, 120),
              preferredLocale: currentLocale,
              updatedAt: serverTimestamp(),
            });
          }

          try {
            const adm = await getDoc(doc(db, 'admins', nextUser.uid));
            setHasAdminDoc(adm.exists());
          } catch {
            setHasAdminDoc(false);
          }

          await refreshUserRecords();
        } catch (err) {
          console.warn('User profile sync deferred:', err);
        }
      } else {
        setHasAdminDoc(false);
        setWishlistIds([]);
        setMyOrders([]);
        setMyBespokeRequests([]);
        setMyB2BInquiries([]);
        setMyAppointments([]);
        setUserRecordsLoading(false);
      }
    });
    return () => unsub();
  }, [refreshUserRecords]);

  const loginWithGoogle = useCallback(async () => {
    try {
      const signed = await signInWithGoogle();
      showToast(
        locale === 'ar' ? 'تم تسجيل الدخول بنجاح' : 'Signed in with Google',
        'success',
      );
      return signed;
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Sign-in cancelled or blocked',
        'error',
      );
      return null;
    }
  }, [locale, showToast]);

  const logout = useCallback(async () => {
    await signOutUser();
    showToast(locale === 'ar' ? 'تم تسجيل الخروج' : 'Signed out', 'neutral');
  }, [locale, showToast]);

  const seedCatalogToFirestore = useCallback(async () => {
    if (!user || !isAdmin) {
      showToast('Admin authorization required to publish catalog.', 'error');
      return;
    }
    try {
      const batch = writeBatch(db);
      for (const col of INITIAL_COLLECTIONS) {
        batch.set(doc(db, 'collections', col.id), {
          slug: col.slug,
          titleEn: col.titleEn,
          titleAr: col.titleAr,
          subtitleEn: col.subtitleEn,
          subtitleAr: col.subtitleAr,
          imageUrl: col.imageUrl,
          sortOrder: col.sortOrder,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const prod of INITIAL_ARCHETYPE_PRODUCTS) {
        batch.set(doc(db, 'products', prod.id), {
          sku: prod.sku,
          slug: prod.slug,
          nameEn: prod.nameEn,
          nameAr: prod.nameAr,
          descriptionEn: prod.descriptionEn,
          descriptionAr: prod.descriptionAr,
          category: prod.category,
          collectionSlug: prod.collectionSlug,
          purchaseMode: prod.purchaseMode,
          availabilityStatus: prod.availabilityStatus,
          priceEgp: prod.priceEgp,
          isIndicativePrice: prod.isIndicativePrice,
          leadTimeDays: prod.leadTimeDays,
          stockQty: prod.stockQty,
          dimensionsCm: prod.dimensionsCm,
          materialsEn: prod.materialsEn,
          materialsAr: prod.materialsAr,
          lightSources: prod.lightSources,
          bulbType: prod.bulbType,
          finishes: prod.finishes,
          imageUrl: prod.imageUrl,
          imageStatusLabel: prod.imageStatusLabel,
          fragilePacking: prod.fragilePacking,
          featured: prod.featured,
          active: prod.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'siteSettings', 'storefront'), {
        ...DEFAULT_SITE_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      await refreshCatalog();
      showToast(
        locale === 'ar'
          ? 'تم نشر الكتالوج والإعدادات في قاعدة البيانات'
          : 'Archetype catalog & settings published to Firestore',
        'success',
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  }, [user, isAdmin, locale, refreshCatalog, showToast]);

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
    async (productId: string) => {
      if (!user || !user.emailVerified) {
        showToast(
          locale === 'ar'
            ? 'يرجى تسجيل الدخول بحساب جوجل لحفظ المفضلة'
            : 'Please sign in with Google to save favorites',
          'neutral',
        );
        await loginWithGoogle();
        return;
      }
      if (usingSeedFallback) {
        showToast(
          locale === 'ar'
            ? 'يرجى نشر الكتالوج أولاً من لوحة الإدارة لحفظ المفضلة'
            : 'Publish catalog to Firestore in Admin first to persist wishlist items',
          'neutral',
        );
        return;
      }
      const path = `users/${user.uid}/wishlist/${productId}`;
      try {
        const existsInWish = wishlistIds.includes(productId);
        if (existsInWish) {
          await deleteDoc(doc(db, 'users', user.uid, 'wishlist', productId));
          setWishlistIds((prev) => prev.filter((id) => id !== productId));
          showToast(locale === 'ar' ? 'تمت الإزالة من المفضلة' : 'Removed from wishlist');
        } else {
          await setDoc(doc(db, 'users', user.uid, 'wishlist', productId), {
            userId: user.uid,
            productId,
            createdAt: serverTimestamp(),
          });
          setWishlistIds((prev) => [...prev, productId]);
          showToast(locale === 'ar' ? 'تم الحفظ في المفضلة' : 'Saved to wishlist', 'success');
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [user, locale, loginWithGoogle, showToast, usingSeedFallback, wishlistIds],
  );

  const savePrivateInfo = useCallback(
    async (info: UserPrivateInfo) => {
      if (!user || !user.emailVerified) return;
      const path = `users/${user.uid}/private/info`;
      try {
        await setDoc(doc(db, 'users', user.uid, 'private', 'info'), {
          uid: user.uid,
          email: user.email || '',
          phone: info.phone,
          governorate: info.governorate,
          addressLine: info.addressLine,
          updatedAt: serverTimestamp(),
        });
        setPrivateInfo(info);
        showToast(
          locale === 'ar' ? 'تم حفظ بيانات التوصيل بأمان' : 'Delivery details saved securely',
          'success',
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [user, locale, showToast],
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
      user,
      authReady,
      isAdmin,
      loginWithGoogle,
      logout,
      products,
      collections,
      siteSettings,
      catalogLoading,
      usingSeedFallback,
      refreshCatalog,
      seedCatalogToFirestore,
      cart,
      cartOpen,
      setCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      userRecordsLoading,
      myOrders,
      myBespokeRequests,
      myB2BInquiries,
      myAppointments,
      lookupOrderByNumber,
      privateInfo,
      savePrivateInfo,
      refreshUserRecords,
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
      user,
      authReady,
      isAdmin,
      loginWithGoogle,
      logout,
      products,
      collections,
      siteSettings,
      catalogLoading,
      usingSeedFallback,
      refreshCatalog,
      seedCatalogToFirestore,
      cart,
      cartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      userRecordsLoading,
      myOrders,
      myBespokeRequests,
      myB2BInquiries,
      myAppointments,
      lookupOrderByNumber,
      privateInfo,
      savePrivateInfo,
      refreshUserRecords,
      showToast,
    ],
  );

  return (
    <StoreContext.Provider value={contextValue}>
      {children}
      {/* Toast Notifications */}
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
