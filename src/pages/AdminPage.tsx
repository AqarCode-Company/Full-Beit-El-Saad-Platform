import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Calendar,
  Download,
  LayoutDashboard,
  Package,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Dropdown } from '../components/ui/Dropdown';
import { InputField, TextareaField } from '../components/ui/Field';
import {
  AdminOverviewSkeleton,
  OrderCardSkeleton,
  PageRouteSkeleton,
} from '../components/ui/Skeleton';
import { Switch } from '../components/ui/Switch';
import { useStore } from '../context/StoreContext';
import { BRAND_IMAGES } from '../data/seedCatalog';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AppointmentStatus,
  AuditLogRecord,
  AvailabilityStatus,
  B2BInquiryRecord,
  B2BStatus,
  BespokeRequestRecord,
  BespokeStatus,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductCategory,
  PurchaseMode,
  ShowroomAppointmentRecord,
  SiteSettings,
} from '../types/commerce';

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    loginWithGoogle,
    navigate,
    products,
    usingSeedFallback,
    seedCatalogToFirestore,
    refreshCatalog,
    siteSettings,
    formatMoney,
    showToast,
  } = useStore();

  const [section, setSection] = useState<
    'overview' | 'catalog' | 'orders' | 'quotes' | 'appointments' | 'settings' | 'audit'
  >('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [bespoke, setBespoke] = useState<BespokeRequestRecord[]>([]);
  const [inquiries, setInquiries] = useState<B2BInquiryRecord[]>([]);
  const [appointments, setAppointments] = useState<ShowroomAppointmentRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [subscribersCount, setSubscribersCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const [newProd, setNewProd] = useState({
    sku: '',
    slug: '',
    nameEn: '',
    nameAr: '',
    descriptionEn: '',
    descriptionAr: '',
    category: 'Chandeliers' as ProductCategory,
    collectionSlug: 'old-cairo-glass',
    purchaseMode: 'direct_and_quote' as PurchaseMode,
    availabilityStatus: 'made_to_order' as AvailabilityStatus,
    priceEgp: 8500,
    leadTimeDays: 14,
    stockQty: 3,
    dimensionsCm: '',
    materialsEn: 'Hand-blown recycled Egyptian glass, solid brass',
    materialsAr: 'زجاج مصري معاد تدويره منفوخ يدوياً، نحاس',
    lightSources: '4 light points',
    bulbType: 'E14 Warm LED',
    imageUrl: BRAND_IMAGES.nagafChandelier,
  });

  const [settingsForm, setSettingsForm] = useState<SiteSettings>(siteSettings);
  useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  const logAudit = useCallback(
    async (action: string, entityType: string, entityId: string, summary: string) => {
      if (!user) return;
      await addDoc(collection(db, 'auditLogs'), {
        actorUid: user.uid,
        actorEmail: user.email || '',
        action,
        entityType,
        entityId,
        summary: summary.slice(0, 400),
        createdAt: serverTimestamp(),
      });
    },
    [user],
  );

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [ordSnap, bespSnap, b2bSnap, apptSnap, subSnap, audSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'bespokeRequests'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'b2bInquiries'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(
          query(collection(db, 'showroomAppointments'), orderBy('createdAt', 'desc'), limit(50)),
        ),
        getDocs(query(collection(db, 'newsletterSubscribers'), limit(100))),
        getDocs(query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(40))),
      ]);
      setOrders(ordSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) })));
      setBespoke(
        bespSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BespokeRequestRecord, 'id'>) })),
      );
      setInquiries(
        b2bSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<B2BInquiryRecord, 'id'>) })),
      );
      setAppointments(
        apptSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ShowroomAppointmentRecord, 'id'>),
        })),
      );
      setSubscribersCount(subSnap.size);
      setAuditLogs(
        audSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLogRecord, 'id'>) })),
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin_console');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  if (!authReady) {
    return <PageRouteSkeleton route="/admin" />;
  }

  if (!user) {
    return (
      <main className="max-w-[640px] mx-auto px-6 py-20 text-center space-y-5">
        <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-10 space-y-5">
          <div className="w-11 h-11 rounded-xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] flex items-center justify-center mx-auto">
            <LayoutDashboard className="w-5 h-5 text-[#9A5B25] dark:text-[#D48C46]" />
          </div>
          <h1 className="font-display text-4xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
            Atelier Operations Dashboard
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
            Sign in with your authorized studio administrator account to manage Beit El Saad catalog
            pricing, orders, bespoke quotes, and Cairo showroom visits.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Button size="lg" onClick={() => void loginWithGoogle()}>
              Sign In with Google
            </Button>
            <Button variant="secondary" size="lg" onClick={() => navigate('/shop')}>
              Back to Storefront
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="max-w-[640px] mx-auto px-6 py-20 text-center space-y-4">
        <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-10 space-y-4">
          <h1 className="font-display text-3xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
            Restricted Dashboard
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
            Studio administrator permissions are required to manage catalog pricing, orders, and
            quotations. Signed in as <span className="font-mono-tabular">{user.email}</span>.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Button variant="secondary" onClick={() => navigate('/account')}>
              Go to Client Portal
            </Button>
            <Button onClick={() => navigate('/shop')}>Browse Storefront</Button>
          </div>
        </div>
      </main>
    );
  }

  const totalRevenueEgp = orders
    .filter((o) => o.orderStatus !== 'cancelled')
    .reduce((sum, o) => sum + o.totalEgp, 0);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = (newProd.slug || newProd.sku)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .slice(0, 60);
    if (!id) return;

    try {
      await setDoc(doc(db, 'products', id), {
        sku: newProd.sku.trim(),
        slug: newProd.slug.trim(),
        nameEn: newProd.nameEn.trim(),
        nameAr: newProd.nameAr.trim(),
        descriptionEn: newProd.descriptionEn.trim(),
        descriptionAr: newProd.descriptionAr.trim(),
        category: newProd.category,
        collectionSlug: newProd.collectionSlug,
        purchaseMode: newProd.purchaseMode,
        availabilityStatus: newProd.availabilityStatus,
        priceEgp: Number(newProd.priceEgp),
        isIndicativePrice: false,
        leadTimeDays: Number(newProd.leadTimeDays),
        stockQty: Number(newProd.stockQty),
        dimensionsCm: newProd.dimensionsCm || 'Custom dimensions',
        materialsEn: newProd.materialsEn,
        materialsAr: newProd.materialsAr,
        lightSources: newProd.lightSources,
        bulbType: newProd.bulbType,
        finishes: ['Warm Amber & Brass', 'Clear Recycled Glass'],
        imageUrl: newProd.imageUrl,
        imageStatusLabel: 'Studio Catalog Entry',
        fragilePacking: true,
        featured: true,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAudit('CREATE_PRODUCT', 'product', id, `Created SKU ${newProd.sku}`);
      await refreshCatalog();
      await loadAdminData();
      showToast('Product published to catalog', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `products/${id}`);
    }
  };

  const handleDeleteProduct = async (prod: Product) => {
    if (prod.isLocalArchetype) return;
    try {
      await deleteDoc(doc(db, 'products', prod.id));
      await logAudit('DELETE_PRODUCT', 'product', prod.id, `Removed ${prod.sku}`);
      await refreshCatalog();
      await loadAdminData();
      showToast('Product deleted', 'neutral');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${prod.id}`);
    }
  };

  const updateOrder = async (
    orderId: string,
    orderStatus: OrderStatus,
    paymentStatus: PaymentStatus,
    orderNumber: string,
  ) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        orderStatus,
        paymentStatus,
        updatedAt: serverTimestamp(),
      });
      await logAudit(
        'UPDATE_ORDER',
        'order',
        orderId,
        `Order ${orderNumber} -> ${orderStatus} / ${paymentStatus}`,
      );
      await loadAdminData();
      showToast(`Order ${orderNumber} updated`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const updateBespokeQuote = async (
    id: string,
    status: BespokeStatus,
    adminQuoteEgp: number,
    adminNotes: string,
    code: string,
  ) => {
    try {
      await updateDoc(doc(db, 'bespokeRequests', id), {
        status,
        adminQuoteEgp: Number(adminQuoteEgp),
        adminNotes,
        updatedAt: serverTimestamp(),
      });
      await logAudit(
        'UPDATE_BESPOKE',
        'bespokeRequest',
        id,
        `${code} -> ${status} (EGP ${adminQuoteEgp})`,
      );
      await loadAdminData();
      showToast(`Bespoke ${code} updated`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bespokeRequests/${id}`);
    }
  };

  const updateB2BInquiry = async (
    id: string,
    status: B2BStatus,
    quotedTotalEgp: number,
    adminNotes: string,
    code: string,
  ) => {
    try {
      await updateDoc(doc(db, 'b2bInquiries', id), {
        status,
        quotedTotalEgp: Number(quotedTotalEgp),
        adminNotes,
        updatedAt: serverTimestamp(),
      });
      await logAudit('UPDATE_B2B', 'b2bInquiry', id, `${code} -> ${status} (EGP ${quotedTotalEgp})`);
      await loadAdminData();
      showToast(`Inquiry ${code} updated`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `b2bInquiries/${id}`);
    }
  };

  const updateAppointment = async (
    id: string,
    status: AppointmentStatus,
    adminNotes: string,
    code: string,
  ) => {
    try {
      await updateDoc(doc(db, 'showroomAppointments', id), {
        status,
        adminNotes,
        updatedAt: serverTimestamp(),
      });
      await logAudit('UPDATE_APPOINTMENT', 'showroomAppointment', id, `${code} -> ${status}`);
      await loadAdminData();
      showToast(`Visit ${code} updated`, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `showroomAppointments/${id}`);
    }
  };

  const exportOrdersCsv = () => {
    if (orders.length === 0) {
      showToast('No orders available to export', 'neutral');
      return;
    }
    const escapeCsv = (val: string | number) => {
      const str = String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const headers = [
      'Order Number',
      'Customer Name',
      'Phone',
      'Email',
      'Governorate',
      'Delivery Zone',
      'Payment Method',
      'Payment Status',
      'Order Status',
      'Total EGP',
      'Items',
    ];
    const rows = orders.map((o) =>
      [
        o.orderNumber,
        o.customerName,
        o.customerPhone,
        o.customerEmail,
        o.governorate,
        o.deliveryZone,
        o.paymentMethod,
        o.paymentStatus,
        o.orderStatus,
        o.totalEgp,
        o.itemSummaries.join(' | '),
      ]
        .map(escapeCsv)
        .join(','),
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `beit-el-saad-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${orders.length} orders to CSV`, 'success');
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'siteSettings', 'storefront'), {
        ...settingsForm,
        updatedAt: serverTimestamp(),
      });
      await logAudit('UPDATE_SETTINGS', 'siteSettings', 'storefront', 'Updated storefront settings');
      await refreshCatalog();
      await loadAdminData();
      showToast('Storefront settings saved', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'siteSettings/storefront');
    }
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#9A5B25] dark:text-[#D48C46]">
                Beit El Saad Studio
              </p>
              <h1 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                Dashboard
              </h1>
            </div>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="inline-flex items-center gap-1 text-xs text-[#9A5B25] dark:text-[#D48C46] hover:underline cursor-pointer shrink-0 pt-1"
            >
              <span>Live Store</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <nav className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-col gap-1.5">
            {(
              [
                ['overview', 'Overview'],
                ['catalog', 'Catalog & Pricing'],
                ['orders', `Orders (${orders.length})`],
                ['quotes', `Bespoke & Trade (${bespoke.length + inquiries.length})`],
                ['appointments', `Showroom Visits (${appointments.length})`],
                ['settings', 'Shipping & Payments'],
                ['audit', 'Audit Trail'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={`text-start px-3 py-2.5 rounded-xl text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap truncate ${
                  section === id
                    ? 'bg-[#1C1917] dark:bg-[#D48C46] text-[#FAF7F2] dark:text-[#14110F] font-medium'
                    : 'text-[#57534E] dark:text-[#B8AFA4] hover:bg-[#F2ECE1] dark:hover:bg-[#1D1815] hover:text-[#1C1917] dark:hover:text-[#F5EFE6]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {usingSeedFallback && (
            <div className="pt-4 border-t border-[#E4DDD0] dark:border-[#342D27] space-y-2.5">
              <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                Firestore catalog is not yet initialized. Publish the 6 verified archetypes to enable
                live CRUD & wishlists.
              </p>
              <Button
                variant="accent"
                size="sm"
                onClick={() => void seedCatalogToFirestore()}
                className="w-full"
              >
                Publish Archetype Catalog
              </Button>
            </div>
          )}
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-8">
          <div className="flex items-center justify-between border-b border-[#E4DDD0] dark:border-[#342D27] pb-4">
            <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
              Admin /{' '}
              <span className="text-[#1C1917] dark:text-[#F5EFE6] font-medium capitalize">
                {section}
              </span>
            </p>
            <Button variant="ghost" size="sm" onClick={() => void loadAdminData()}>
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </Button>
          </div>

          <AnimatePresence mode="wait">
            {section === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="space-y-8"
              >
                {loading &&
                orders.length === 0 &&
                bespoke.length === 0 &&
                inquiries.length === 0 &&
                appointments.length === 0 ? (
                  <AdminOverviewSkeleton />
                ) : (
                  <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5">
                    <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">Active Orders</p>
                    <p className="text-2xl font-mono-tabular font-semibold mt-1 text-[#1C1917] dark:text-[#F5EFE6]">
                      {orders.length}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5">
                    <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">Order Volume</p>
                    <p className="text-2xl font-mono-tabular font-semibold mt-1 text-[#1C1917] dark:text-[#F5EFE6]">
                      {formatMoney(totalRevenueEgp)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5">
                    <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                      Open Quotes (Bespoke + B2B)
                    </p>
                    <p className="text-2xl font-mono-tabular font-semibold mt-1 text-[#1C1917] dark:text-[#F5EFE6]">
                      {bespoke.length + inquiries.length}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5">
                    <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                      Visits & Subscribers
                    </p>
                    <p className="text-2xl font-mono-tabular font-semibold mt-1 text-[#1C1917] dark:text-[#F5EFE6]">
                      {appointments.length} / {subscribersCount}
                    </p>
                  </div>
                </div>

                {/* Live Connected Feeds */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Recent Orders */}
                  <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-xl font-medium flex items-center gap-2 text-[#1C1917] dark:text-[#F5EFE6]">
                        <Package className="w-4 h-4 text-[#9A5B25] dark:text-[#D48C46]" />
                        <span>Recent Storefront Orders</span>
                      </h2>
                      <button
                        type="button"
                        onClick={() => setSection('orders')}
                        className="text-xs text-[#9A5B25] dark:text-[#D48C46] hover:underline cursor-pointer"
                      >
                        Manage All
                      </button>
                    </div>
                    {orders.length === 0 ? (
                      <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                        No storefront orders placed yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#E4DDD0] dark:divide-[#342D27]">
                        {orders.slice(0, 4).map((o) => (
                          <div key={o.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                            <div className="min-w-0">
                              <p className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                                {o.orderNumber}
                              </p>
                              <p className="text-[#57534E] dark:text-[#B8AFA4] truncate">
                                {o.customerName} · {o.orderStatus.replace(/_/g, ' ')}
                              </p>
                            </div>
                            <span className="font-mono-tabular font-medium text-[#1C1917] dark:text-[#F5EFE6] shrink-0">
                              {formatMoney(o.totalEgp)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Pending Bespoke & B2B Quotes */}
                  <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-xl font-medium flex items-center gap-2 text-[#1C1917] dark:text-[#F5EFE6]">
                        <Sparkles className="w-4 h-4 text-[#9A5B25] dark:text-[#D48C46]" />
                        <span>Bespoke & Hospitality Quotes</span>
                      </h2>
                      <button
                        type="button"
                        onClick={() => setSection('quotes')}
                        className="text-xs text-[#9A5B25] dark:text-[#D48C46] hover:underline cursor-pointer"
                      >
                        Review Queue
                      </button>
                    </div>
                    {bespoke.length === 0 && inquiries.length === 0 ? (
                      <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                        No custom piece or trade inquiries recorded yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#E4DDD0] dark:divide-[#342D27]">
                        {bespoke.slice(0, 2).map((b) => (
                          <div key={b.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                            <div className="min-w-0">
                              <p className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                                {b.requestCode}
                              </p>
                              <p className="text-[#57534E] dark:text-[#B8AFA4] truncate">
                                {b.requesterName} · {b.productType}
                              </p>
                            </div>
                            <span className="text-[#9A5B25] dark:text-[#D48C46] shrink-0">
                              {b.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        ))}
                        {inquiries.slice(0, 2).map((q) => (
                          <div key={q.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                            <div className="min-w-0">
                              <p className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                                {q.inquiryCode}
                              </p>
                              <p className="text-[#57534E] dark:text-[#B8AFA4] truncate">
                                {q.companyName} · {q.estimatedUnits} units
                              </p>
                            </div>
                            <span className="text-[#2D5D5C] dark:text-[#4C918F] shrink-0">
                              {q.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Showroom Visits & Quick Links */}
                <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-xl font-medium flex items-center gap-2 text-[#1C1917] dark:text-[#F5EFE6]">
                      <Calendar className="w-4 h-4 text-[#9A5B25] dark:text-[#D48C46]" />
                      <span>Upcoming Cairo Showroom Visits</span>
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={() => setSection('catalog')}>
                        Catalog ({products.length})
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => setSection('appointments')}>
                        Manage Visits
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => navigate('/account')}>
                        Client Portal
                      </Button>
                    </div>
                  </div>
                  {appointments.length === 0 ? (
                    <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                      No showroom consultation visits scheduled yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {appointments.slice(0, 4).map((appt) => (
                        <div
                          key={appt.id}
                          className="rounded-xl bg-[#FAF7F2] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-3.5 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                              {appt.appointmentCode}
                            </span>
                            <span className="text-[#9A5B25] dark:text-[#D48C46]">
                              {appt.status}
                            </span>
                          </div>
                          <p className="text-[#1C1917] dark:text-[#F5EFE6] font-medium">
                            {appt.visitorName} · {appt.preferredDate}
                          </p>
                          <p className="text-[#57534E] dark:text-[#B8AFA4]">
                            {appt.visitType.replace(/_/g, ' ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                  </>
                )}
              </motion.div>
            )}

            {section === 'catalog' && (
              <motion.div
                key="catalog"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="space-y-8"
              >
                <form
                  onSubmit={handleCreateProduct}
                  className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 space-y-4"
                >
                  <h2 className="font-display text-2xl font-medium flex items-center gap-2 text-[#1C1917] dark:text-[#F5EFE6]">
                    <Plus className="w-4 h-4 text-[#9A5B25] dark:text-[#D48C46]" />
                    <span>Add Confirmed Studio Product</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                    <InputField
                      required
                      placeholder="SKU (e.g. BES-2026-01)"
                      value={newProd.sku}
                      onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
                      className="font-mono-tabular"
                    />
                    <InputField
                      required
                      placeholder="URL slug (e.g. zaynab-chandelier)"
                      value={newProd.slug}
                      onChange={(e) => setNewProd({ ...newProd, slug: e.target.value })}
                    />
                    <Dropdown<ProductCategory>
                      value={newProd.category}
                      onChange={(val) => setNewProd({ ...newProd, category: val })}
                      ariaLabel="Product Category"
                      options={[
                        { value: 'Chandeliers', label: 'Chandeliers' },
                        { value: 'Pendant Lighting', label: 'Pendant Lighting' },
                        { value: 'Wall Lighting', label: 'Wall Lighting' },
                        { value: 'Decorative Lighting', label: 'Decorative Lighting' },
                        { value: 'Decorative Glassware', label: 'Decorative Glassware' },
                        { value: 'Bespoke Installations', label: 'Bespoke Installations' },
                      ]}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                      required
                      placeholder="English Name"
                      value={newProd.nameEn}
                      onChange={(e) => setNewProd({ ...newProd, nameEn: e.target.value })}
                    />
                    <InputField
                      required
                      placeholder="Arabic Name (الاسم بالعربية)"
                      value={newProd.nameAr}
                      onChange={(e) => setNewProd({ ...newProd, nameAr: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextareaField
                      required
                      rows={2}
                      placeholder="English Description"
                      value={newProd.descriptionEn}
                      onChange={(e) => setNewProd({ ...newProd, descriptionEn: e.target.value })}
                    />
                    <TextareaField
                      required
                      rows={2}
                      placeholder="Arabic Description"
                      value={newProd.descriptionAr}
                      onChange={(e) => setNewProd({ ...newProd, descriptionAr: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <InputField
                      type="number"
                      min={0}
                      placeholder="Price EGP"
                      value={newProd.priceEgp}
                      onChange={(e) => setNewProd({ ...newProd, priceEgp: Number(e.target.value) })}
                      className="font-mono-tabular"
                    />
                    <InputField
                      type="number"
                      min={0}
                      placeholder="Lead Days"
                      value={newProd.leadTimeDays}
                      onChange={(e) =>
                        setNewProd({ ...newProd, leadTimeDays: Number(e.target.value) })
                      }
                      className="font-mono-tabular"
                    />
                    <InputField
                      type="number"
                      min={0}
                      placeholder="Stock Qty"
                      value={newProd.stockQty}
                      onChange={(e) => setNewProd({ ...newProd, stockQty: Number(e.target.value) })}
                      className="font-mono-tabular"
                    />
                    <InputField
                      placeholder="Dimensions (cm)"
                      value={newProd.dimensionsCm}
                      onChange={(e) => setNewProd({ ...newProd, dimensionsCm: e.target.value })}
                    />
                  </div>
                  <Button type="submit">Save Product to Firestore</Button>
                </form>

                <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-[#F2ECE1] dark:bg-[#1D1815] text-xs uppercase tracking-wider text-[#57534E] dark:text-[#B8AFA4]">
                        <tr>
                          <th className="text-start p-3.5">SKU</th>
                          <th className="text-start p-3.5">Name</th>
                          <th className="text-start p-3.5">Category</th>
                          <th className="text-end p-3.5">Price</th>
                          <th className="text-end p-3.5">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E4DDD0] dark:divide-[#342D27]">
                        {products.map((p) => (
                          <tr
                            key={p.id}
                            className="hover:bg-[#FAF7F2] dark:hover:bg-[#1D1815] transition-colors"
                          >
                            <td className="p-3.5 font-mono-tabular text-xs text-[#57534E] dark:text-[#B8AFA4]">
                              {p.sku}
                            </td>
                            <td className="p-3.5 font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                              {p.nameEn}
                            </td>
                            <td className="p-3.5 text-[#57534E] dark:text-[#B8AFA4]">
                              {p.category}
                            </td>
                            <td className="p-3.5 text-end font-mono-tabular text-[#1C1917] dark:text-[#F5EFE6]">
                              {formatMoney(p.priceEgp)}
                            </td>
                            <td className="p-3.5 text-end">
                              {!p.isLocalArchetype && (
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteProduct(p)}
                                  className="text-[#57534E] dark:text-[#B8AFA4] hover:text-[#991B1B] dark:hover:text-[#F87171] cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4 inline" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {section === 'orders' && (
              <motion.div
                key="orders"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                    {orders.length} recorded order(s)
                  </p>
                  <Button variant="secondary" size="sm" onClick={exportOrdersCsv}>
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Orders CSV</span>
                  </Button>
                </div>
                {loading && orders.length === 0 ? (
                  <OrderCardSkeleton count={3} />
                ) : orders.length === 0 ? (
                  <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-8 text-sm text-[#57534E] dark:text-[#B8AFA4]">
                    No orders recorded yet.
                  </div>
                ) : (
                  orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <div>
                          <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                            {ord.orderNumber}
                          </span>
                          <span className="text-xs text-[#57534E] dark:text-[#B8AFA4] ms-2">
                            {ord.customerName} · {ord.customerPhone}
                          </span>
                        </div>
                        <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                          {formatMoney(ord.totalEgp)}
                        </span>
                      </div>
                      <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                        {ord.itemSummaries.join(' | ')}
                      </p>
                      <div className="flex flex-wrap gap-3 pt-2">
                        <div className="w-52">
                          <Dropdown<OrderStatus>
                            compact
                            value={ord.orderStatus}
                            ariaLabel="Order Status"
                            onChange={(val) =>
                              void updateOrder(ord.id, val, ord.paymentStatus, ord.orderNumber)
                            }
                            options={[
                              { value: 'pending_confirmation', label: 'pending_confirmation' },
                              { value: 'in_atelier', label: 'in_atelier' },
                              { value: 'fragile_packing', label: 'fragile_packing' },
                              { value: 'dispatched', label: 'dispatched' },
                              { value: 'delivered', label: 'delivered' },
                              { value: 'cancelled', label: 'cancelled' },
                            ]}
                          />
                        </div>

                        <div className="w-48">
                          <Dropdown<PaymentStatus>
                            compact
                            value={ord.paymentStatus}
                            ariaLabel="Payment Status"
                            onChange={(val) =>
                              void updateOrder(ord.id, ord.orderStatus, val, ord.orderNumber)
                            }
                            options={[
                              { value: 'pending', label: 'pending' },
                              { value: 'awaiting_transfer', label: 'awaiting_transfer' },
                              { value: 'paid', label: 'paid' },
                              { value: 'refunded', label: 'refunded' },
                              { value: 'failed', label: 'failed' },
                            ]}
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            )}

            {section === 'quotes' && (
              <motion.div
                key="quotes"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="space-y-8"
              >
                <div className="space-y-3">
                  <h2 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                    Bespoke Requests
                  </h2>
                  {bespoke.map((req) => (
                    <BespokeQuoteCard key={req.id} item={req} onSave={updateBespokeQuote} />
                  ))}
                </div>
                <div className="space-y-3 pt-6 border-t border-[#E4DDD0] dark:border-[#342D27]">
                  <h2 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                    B2B & Hospitality Inquiries
                  </h2>
                  {inquiries.map((inq) => (
                    <B2BQuoteCard key={inq.id} item={inq} onSave={updateB2BInquiry} />
                  ))}
                </div>
              </motion.div>
            )}

            {section === 'appointments' && (
              <motion.div
                key="appointments"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                <h2 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                  Cairo Showroom Appointments
                </h2>
                {appointments.length === 0 ? (
                  <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-8 text-sm text-[#57534E] dark:text-[#B8AFA4]">
                    No showroom visits booked yet.
                  </div>
                ) : (
                  appointments.map((appt) => (
                    <AppointmentManageCard
                      key={appt.id}
                      item={appt}
                      onSave={updateAppointment}
                    />
                  ))
                )}
              </motion.div>
            )}

            {section === 'settings' && (
              <motion.form
                key="settings"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                onSubmit={saveSettings}
                className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 space-y-5"
              >
                <h2 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                  Storefront, Shipping & Payment Rules
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField
                    label="Announcement (EN)"
                    value={settingsForm.announcementEn}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, announcementEn: e.target.value })
                    }
                  />
                  <InputField
                    label="Announcement (AR)"
                    value={settingsForm.announcementAr}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, announcementAr: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <InputField
                    type="number"
                    label="Cairo Shipping (EGP)"
                    value={settingsForm.cairoShippingEgp}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        cairoShippingEgp: Number(e.target.value),
                      })
                    }
                    className="font-mono-tabular"
                  />
                  <InputField
                    type="number"
                    label="Coastal / Regional (EGP)"
                    value={settingsForm.coastalShippingEgp}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        coastalShippingEgp: Number(e.target.value),
                      })
                    }
                    className="font-mono-tabular"
                  />
                  <InputField
                    type="number"
                    label="Fragile Crating (EGP)"
                    value={settingsForm.fragileCrateFeeEgp}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        fragileCrateFeeEgp: Number(e.target.value),
                      })
                    }
                    className="font-mono-tabular"
                  />
                  <InputField
                    type="number"
                    label="Free Threshold (EGP)"
                    value={settingsForm.freeShippingThresholdEgp}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        freeShippingThresholdEgp: Number(e.target.value),
                      })
                    }
                    className="font-mono-tabular"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="rounded-xl bg-[#FAF7F2] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-3.5">
                    <Switch
                      checked={settingsForm.codEnabled}
                      onChange={(checked) =>
                        setSettingsForm({ ...settingsForm, codEnabled: checked })
                      }
                      label="Cash on Delivery"
                    />
                  </div>
                  <div className="rounded-xl bg-[#FAF7F2] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-3.5">
                    <Switch
                      checked={settingsForm.bankTransferEnabled}
                      onChange={(checked) =>
                        setSettingsForm({ ...settingsForm, bankTransferEnabled: checked })
                      }
                      label="Bank Transfer / InstaPay"
                    />
                  </div>
                  <div className="rounded-xl bg-[#FAF7F2] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-3.5">
                    <Switch
                      checked={settingsForm.paymobGatewayConfigured}
                      onChange={(checked) =>
                        setSettingsForm({ ...settingsForm, paymobGatewayConfigured: checked })
                      }
                      label="Paymob Merchant Enabled"
                    />
                  </div>
                </div>
                <Button type="submit">Save Storefront Configuration</Button>
              </motion.form>
            )}

            {section === 'audit' && (
              <motion.div
                key="audit"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-[#F2ECE1] dark:bg-[#1D1815] uppercase text-[#57534E] dark:text-[#B8AFA4]">
                      <tr>
                        <th className="text-start p-3.5">Action</th>
                        <th className="text-start p-3.5">Actor</th>
                        <th className="text-start p-3.5">Summary</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4DDD0] dark:divide-[#342D27]">
                      {auditLogs.map((log) => (
                        <tr key={log.id}>
                          <td className="p-3.5 font-mono-tabular text-[#1C1917] dark:text-[#F5EFE6]">
                            {log.action}
                          </td>
                          <td className="p-3.5 text-[#57534E] dark:text-[#B8AFA4]">
                            {log.actorEmail}
                          </td>
                          <td className="p-3.5 text-[#1C1917] dark:text-[#F5EFE6]">
                            {log.summary}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}

function BespokeQuoteCard({
  item,
  onSave,
}: {
  item: BespokeRequestRecord;
  onSave: (
    id: string,
    status: BespokeStatus,
    quote: number,
    notes: string,
    code: string,
  ) => Promise<void>;
}) {
  const [status, setStatus] = useState<BespokeStatus>(item.status);
  const [quote, setQuote] = useState(item.adminQuoteEgp);
  const [notes, setNotes] = useState(item.adminNotes);

  return (
    <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-3">
      <div className="flex justify-between gap-2 text-xs">
        <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
          {item.requestCode}
        </span>
        <span className="text-[#57534E] dark:text-[#B8AFA4]">
          {item.requesterName} · {item.requesterPhone}
        </span>
      </div>
      <p className="text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6]">
        {item.productType} ({item.desiredDimensions || 'Custom'}) · Qty {item.quantity}
      </p>
      <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">{item.projectBrief}</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 items-center">
        <Dropdown<BespokeStatus>
          compact
          value={status}
          onChange={setStatus}
          ariaLabel="Bespoke Status"
          options={[
            { value: 'submitted', label: 'submitted' },
            { value: 'under_review', label: 'under_review' },
            { value: 'quoted', label: 'quoted' },
            { value: 'approved', label: 'approved' },
            { value: 'in_production', label: 'in_production' },
            { value: 'completed', label: 'completed' },
            { value: 'declined', label: 'declined' },
          ]}
        />
        <InputField
          type="number"
          value={quote}
          onChange={(e) => setQuote(Number(e.target.value))}
          placeholder="Quote EGP"
          className="font-mono-tabular !py-2 !text-xs"
        />
        <InputField
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Studio quotation note"
          className="!py-2 !text-xs"
        />
      </div>
      <Button
        size="sm"
        onClick={() => void onSave(item.id, status, quote, notes, item.requestCode)}
      >
        Save Quote Update
      </Button>
    </div>
  );
}

function B2BQuoteCard({
  item,
  onSave,
}: {
  item: B2BInquiryRecord;
  onSave: (
    id: string,
    status: B2BStatus,
    quote: number,
    notes: string,
    code: string,
  ) => Promise<void>;
}) {
  const [status, setStatus] = useState<B2BStatus>(item.status);
  const [quote, setQuote] = useState(item.quotedTotalEgp);
  const [notes, setNotes] = useState(item.adminNotes);

  return (
    <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-3">
      <div className="flex justify-between gap-2 text-xs">
        <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
          {item.inquiryCode}
        </span>
        <span className="text-[#57534E] dark:text-[#B8AFA4]">
          {item.companyName} · {item.contactPhone}
        </span>
      </div>
      <p className="text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6]">
        {item.projectType} · {item.location} · {item.estimatedUnits} units
      </p>
      <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">{item.scopeSummary}</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 items-center">
        <Dropdown<B2BStatus>
          compact
          value={status}
          onChange={setStatus}
          ariaLabel="B2B Status"
          options={[
            { value: 'new', label: 'new' },
            { value: 'discovery', label: 'discovery' },
            { value: 'quoted', label: 'quoted' },
            { value: 'negotiation', label: 'negotiation' },
            { value: 'won', label: 'won' },
            { value: 'archived', label: 'archived' },
          ]}
        />
        <InputField
          type="number"
          value={quote}
          onChange={(e) => setQuote(Number(e.target.value))}
          placeholder="Total Quote EGP"
          className="font-mono-tabular !py-2 !text-xs"
        />
        <InputField
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Commercial note"
          className="!py-2 !text-xs"
        />
      </div>
      <Button
        size="sm"
        onClick={() => void onSave(item.id, status, quote, notes, item.inquiryCode)}
      >
        Save Commercial Quote
      </Button>
    </div>
  );
}

function AppointmentManageCard({
  item,
  onSave,
}: {
  item: ShowroomAppointmentRecord;
  onSave: (
    id: string,
    status: AppointmentStatus,
    notes: string,
    code: string,
  ) => Promise<void>;
}) {
  const [status, setStatus] = useState<AppointmentStatus>(item.status);
  const [notes, setNotes] = useState(item.adminNotes || '');

  return (
    <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-3">
      <div className="flex flex-wrap justify-between gap-2 text-xs">
        <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
          {item.appointmentCode}
        </span>
        <span className="text-[#57534E] dark:text-[#B8AFA4]">
          {item.visitorName} · {item.visitorPhone}
        </span>
      </div>
      <p className="text-sm font-medium text-[#1C1917] dark:text-[#F5EFE6]">
        {item.visitType.replace(/_/g, ' ')} · {item.preferredDate} ·{' '}
        {item.preferredWindow.replace(/_/g, ' ')}
      </p>
      {item.notes && (
        <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">{item.notes}</p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 items-center">
        <Dropdown<AppointmentStatus>
          compact
          value={status}
          onChange={setStatus}
          ariaLabel="Appointment Status"
          options={[
            { value: 'requested', label: 'requested' },
            { value: 'confirmed', label: 'confirmed' },
            { value: 'completed', label: 'completed' },
            { value: 'cancelled', label: 'cancelled' },
          ]}
        />
        <InputField
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Showroom coordinator note"
          className="!py-2 !text-xs"
        />
      </div>
      <Button
        size="sm"
        onClick={() => void onSave(item.id, status, notes, item.appointmentCode)}
      >
        Save Visit Update
      </Button>
    </div>
  );
}

