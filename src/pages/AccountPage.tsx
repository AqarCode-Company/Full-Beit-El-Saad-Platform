import { useEffect, useState } from 'react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  Hammer,
  PackageCheck,
  PackageSearch,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/Field';
import {
  OrderCardSkeleton,
  PageRouteSkeleton,
  ProductCardSkeleton,
  TrackingTimelineSkeleton,
} from '../components/ui/Skeleton';
import { Tabs } from '../components/ui/Tabs';
import { useStore } from '../context/StoreContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { OrderRecord, OrderStatus } from '../types/commerce';

type AccountTab = 'orders' | 'bespoke' | 'trade' | 'visits' | 'wishlist' | 'profile';

const ORDER_STEPS: {
  key: Exclude<OrderStatus, 'cancelled'>;
  labelEn: string;
  labelAr: string;
  detailEn: string;
  detailAr: string;
}[] = [
  {
    key: 'pending_confirmation',
    labelEn: 'Order Received',
    labelAr: 'استلام الطلب',
    detailEn: 'Awaiting Cairo studio schedule confirmation.',
    detailAr: 'بانتظار تأكيد جدول التجهيز من أتيليه القاهرة.',
  },
  {
    key: 'in_atelier',
    labelEn: 'In Atelier',
    labelAr: 'قيد التصنيع',
    detailEn: 'Hand-blown glass & brass assembly in workshop.',
    detailAr: 'تجهيز الزجاج المنفوخ وتشطيب النحاس بالورشة.',
  },
  {
    key: 'fragile_packing',
    labelEn: 'Fragile Crating',
    labelAr: 'التغليف المقوى',
    detailEn: 'Reinforced foam & wooden box protection.',
    detailAr: 'تغليف رغوي وخشبي مقوى لحماية الزجاج.',
  },
  {
    key: 'dispatched',
    labelEn: 'Dispatched',
    labelAr: 'تم الشحن',
    detailEn: 'Courier en route to your governorate.',
    detailAr: 'الشحنة في طريقها إلى محافظتك.',
  },
  {
    key: 'delivered',
    labelEn: 'Delivered',
    labelAr: 'تم التوصيل',
    detailEn: 'Handover completed & inspected.',
    detailAr: 'تم التسليم والفحص بنجاح.',
  },
];

function getStepIndex(status: OrderStatus): number {
  if (status === 'cancelled') return -1;
  return ORDER_STEPS.findIndex((s) => s.key === status);
}

function StepIcon({ stepKey, active }: { stepKey: string; active: boolean }) {
  const cls = `w-4 h-4 ${active ? 'text-[#FAF7F2] dark:text-[#14110F]' : 'text-[#57534E] dark:text-[#B8AFA4]'}`;
  if (stepKey === 'pending_confirmation') return <Clock className={cls} />;
  if (stepKey === 'in_atelier') return <Hammer className={cls} />;
  if (stepKey === 'fragile_packing') return <ShieldCheck className={cls} />;
  if (stepKey === 'dispatched') return <Truck className={cls} />;
  return <PackageCheck className={cls} />;
}

export function AccountPage() {
  const {
    user,
    authReady,
    loginWithGoogle,
    logout,
    isAdmin,
    navigate,
    locale,
    t,
    formatMoney,
    userRecordsLoading,
    myOrders,
    myBespokeRequests,
    myB2BInquiries,
    myAppointments,
    lookupOrderByNumber,
    wishlistIds,
    products,
    privateInfo,
    savePrivateInfo,
    refreshUserRecords,
    showToast,
  } = useStore();
  const isAr = locale === 'ar';

  const [tab, setTab] = useState<AccountTab>('orders');
  const [phone, setPhone] = useState(privateInfo.phone);
  const [governorate, setGovernorate] = useState(privateInfo.governorate);
  const [addressLine, setAddressLine] = useState(privateInfo.addressLine);

  const [lookupInput, setLookupInput] = useState('');
  const [pendingLookupCode, setPendingLookupCode] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState<OrderRecord | null>(null);
  const [lookupSearched, setLookupSearched] = useState(false);

  useEffect(() => {
    setPhone(privateInfo.phone);
    setGovernorate(privateInfo.governorate);
    setAddressLine(privateInfo.addressLine);
  }, [privateInfo]);

  const executeLookup = async (code: string) => {
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) return;
    setLookupLoading(true);
    setLookupSearched(true);
    try {
      const liveMatch = await lookupOrderByNumber(cleaned);
      if (liveMatch) {
        setTrackedOrder(liveMatch);
        setTab('orders');
      } else {
        const localMatch =
          myOrders.find((o) => o.orderNumber.toUpperCase() === cleaned) || null;
        setTrackedOrder(localMatch);
      }
    } finally {
      setLookupLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.emailVerified && pendingLookupCode) {
      const code = pendingLookupCode;
      setPendingLookupCode('');
      void executeLookup(code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, pendingLookupCode]);

  const handleTrackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupInput.trim().toUpperCase();
    if (!cleaned) {
      showToast(
        isAr ? 'أدخل رقم الطلب مثل BES-2026-1234' : 'Enter an order number like BES-2026-1234',
        'error',
      );
      return;
    }

    if (!user || !user.emailVerified) {
      setPendingLookupCode(cleaned);
      const signed = await loginWithGoogle();
      if (!signed) setPendingLookupCode('');
      return;
    }

    await executeLookup(cleaned);
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        orderStatus: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      await refreshUserRecords();
      if (trackedOrder?.id === orderId) {
        setTrackedOrder({ ...trackedOrder, orderStatus: 'cancelled' });
      }
      showToast(isAr ? 'تم إلغاء الطلب' : 'Order cancelled', 'neutral');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleApproveQuote = async (requestId: string) => {
    try {
      await updateDoc(doc(db, 'bespokeRequests', requestId), {
        status: 'approved',
        updatedAt: serverTimestamp(),
      });
      await refreshUserRecords();
      showToast(isAr ? 'تم اعتماد عرض السعر' : 'Bespoke quotation approved', 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bespokeRequests/${requestId}`);
    }
  };

  const handleCancelAppointment = async (appointmentId: string) => {
    try {
      await updateDoc(doc(db, 'showroomAppointments', appointmentId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      await refreshUserRecords();
      showToast(isAr ? 'تم إلغاء الموعد' : 'Appointment cancelled', 'neutral');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `showroomAppointments/${appointmentId}`);
    }
  };

  if (!authReady) {
    return <PageRouteSkeleton route="/account" />;
  }

  if (!user) {
    return (
      <main className="max-w-[780px] mx-auto px-4 sm:px-8 py-14 space-y-8">
        <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-8 sm:p-10 text-center space-y-5">
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
            {t.account.title}
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] dark:text-[#B8AFA4] max-w-md mx-auto">
            {t.account.signInPrompt}
          </p>
          <Button size="lg" onClick={() => void loginWithGoogle()}>
            {t.account.signInCta}
          </Button>
        </div>

        {/* Order Number Lookup Gate */}
        <form
          onSubmit={handleTrackSubmit}
          className="rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#9A5B25] dark:text-[#D48C46]">
            <PackageSearch className="w-4 h-4" />
            <span>{isAr ? 'تتبع حالة الطلب المباشر' : 'Live Order Tracking Lookup'}</span>
          </div>
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
            {isAr
              ? 'أدخل رقم الطلب للتحقق من حالة التصنيع والشحن فوراً (سيطلب التحقق عبر حساب جوجل الخاص بالطلب لحماية خصوصية عنوانك).'
              : 'Enter your Beit El Saad order number to check live studio craft & shipping status (Google sign-in verifies your order ownership).'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="e.g. BES-2026-4812"
              className="flex-1 rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] px-4 py-2.5 text-sm font-mono-tabular uppercase text-[#1C1917] dark:text-[#F5EFE6] focus:outline-none focus:border-[#9A5B25] dark:focus:border-[#D48C46]"
            />
            <Button type="submit" variant="accent" size="md">
              <PackageSearch className="w-4 h-4" />
              <span>{isAr ? 'تتبع الطلب' : 'Track Order'}</span>
            </Button>
          </div>
        </form>
      </main>
    );
  }

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));
  const activeStepIdx = trackedOrder ? getStepIndex(trackedOrder.orderStatus) : -1;

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4DDD0] dark:border-[#342D27] pb-6">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.16em] text-[#9A5B25] dark:text-[#D48C46] truncate">
            {user.email}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
            {user.displayName || t.account.title}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <Button variant="accent" size="sm" onClick={() => navigate('/admin')}>
              {t.nav.admin}
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={() => void logout()}>
            {t.nav.signOut}
          </Button>
        </div>
      </div>

      {/* Interactive Live Order Tracking Lookup Banner */}
      <section className="rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-[0.16em] text-[#9A5B25] dark:text-[#D48C46] inline-flex items-center gap-1.5">
              <PackageSearch className="w-3.5 h-3.5" />
              <span>{isAr ? 'البحث المباشر عن حالة الطلب' : 'Live Order Tracking Lookup'}</span>
            </p>
            <h2 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
              {isAr
                ? 'تحقق من مرحلة التنفيذ في الورشة والشحن'
                : 'Inspect Atelier Craft & Fragile Shipping Status'}
            </h2>
          </div>

          <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto lg:min-w-[420px]">
            <input
              type="text"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder={isAr ? 'أدخل رقم الطلب BES-2026-...' : 'Enter order # (e.g. BES-2026-4812)'}
              className="flex-1 rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] px-3.5 py-2.5 text-sm font-mono-tabular uppercase text-[#1C1917] dark:text-[#F5EFE6] focus:outline-none focus:border-[#9A5B25] dark:focus:border-[#D48C46]"
            />
            <Button type="submit" disabled={lookupLoading}>
              {lookupLoading ? '...' : isAr ? 'بحث مباشر' : 'Track Live'}
            </Button>
          </form>
        </div>

        {/* Live Tracking Result Card */}
        <AnimatePresence mode="wait">
          {lookupLoading && (
            <motion.div
              key="lookup-loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <TrackingTimelineSkeleton />
            </motion.div>
          )}

          {lookupSearched && !lookupLoading && !trackedOrder && (
            <motion.div
              key="not-found"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-4 text-sm text-[#57534E] dark:text-[#B8AFA4] flex items-center justify-between gap-4"
            >
              <span>
                {isAr
                  ? `لم يتم العثور على طلب برقم "${lookupInput.toUpperCase()}" مرتبط بحسابك الحالي.`
                  : `No order matching "${lookupInput.toUpperCase()}" was found under your account.`}
              </span>
              <button
                type="button"
                onClick={() => {
                  setLookupSearched(false);
                  setLookupInput('');
                }}
                className="text-xs underline text-[#9A5B25] dark:text-[#D48C46] cursor-pointer shrink-0"
              >
                {isAr ? 'مسح' : 'Clear'}
              </button>
            </motion.div>
          )}

          {trackedOrder && (
            <motion.div
              key={trackedOrder.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 sm:p-6 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4DDD0] dark:border-[#342D27] pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] dark:text-[#B8AFA4]">
                    <span className="font-mono-tabular text-sm font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                      {trackedOrder.orderNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{trackedOrder.deliveryZone.replace(/_/g, ' ')}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {isAr ? 'الدفع:' : 'Payment:'} {trackedOrder.paymentStatus.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                    {trackedOrder.governorate} — {trackedOrder.addressLine}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono-tabular text-base font-semibold text-[#9A5B25] dark:text-[#D48C46]">
                    {formatMoney(trackedOrder.totalEgp)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setTrackedOrder(null);
                      setLookupSearched(false);
                    }}
                    className="text-xs text-[#57534E] dark:text-[#B8AFA4] hover:text-[#1C1917] dark:hover:text-[#F5EFE6] underline cursor-pointer"
                  >
                    {isAr ? 'إخفاء' : 'Close'}
                  </button>
                </div>
              </div>

              {trackedOrder.orderStatus === 'cancelled' ? (
                <div className="rounded-xl bg-[#FEF2F2] dark:bg-[#2A1515] border border-[#FECACA] dark:border-[#7F1D1D] p-4 flex items-center gap-3 text-sm text-[#991B1B] dark:text-[#FCA5A5]">
                  <XCircle className="w-5 h-5 shrink-0" />
                  <span>
                    {isAr
                      ? 'تم إلغاء هذا الطلب. يمكنك إنشاء طلب جديد أو التواصل مع المعرض لأي استفسار.'
                      : 'This order has been cancelled. Contact our Heliopolis showroom if you need assistance.'}
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  {ORDER_STEPS.map((step, idx) => {
                    const completed = idx <= activeStepIdx;
                    const current = idx === activeStepIdx;
                    return (
                      <div
                        key={step.key}
                        className={`rounded-xl p-3.5 border transition-colors ${
                          current
                            ? 'bg-[#FAF7F2] dark:bg-[#1D1815] border-[#9A5B25] dark:border-[#D48C46]'
                            : completed
                              ? 'bg-[#FAF7F2]/60 dark:bg-[#1D1815]/60 border-[#E4DDD0] dark:border-[#342D27]'
                              : 'bg-transparent border-[#E4DDD0]/60 dark:border-[#342D27]/60 opacity-55'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 mb-2">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              completed
                                ? 'bg-[#1C1917] dark:bg-[#D48C46]'
                                : 'bg-[#F2ECE1] dark:bg-[#14110F]'
                            }`}
                          >
                            {completed && !current ? (
                              <CheckCircle2 className="w-4 h-4 text-[#FAF7F2] dark:text-[#14110F]" />
                            ) : (
                              <StepIcon stepKey={step.key} active={completed} />
                            )}
                          </span>
                          <span className="text-xs font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                            {isAr ? step.labelAr : step.labelEn}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
                          {isAr ? step.detailAr : step.detailEn}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E4DDD0] dark:border-[#342D27] text-xs text-[#57534E] dark:text-[#B8AFA4]">
                <p className="leading-relaxed">{trackedOrder.itemSummaries.join(' | ')}</p>
                {trackedOrder.orderStatus === 'pending_confirmation' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleCancelOrder(trackedOrder.id)}
                    className="hover:!border-[#991B1B] hover:!text-[#991B1B] dark:hover:!border-[#F87171] dark:hover:!text-[#F87171]"
                  >
                    {t.account.cancelOrder}
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Animated Segmented Tabs */}
      <Tabs<AccountTab>
        layoutId="account-tabs"
        activeId={tab}
        onChange={setTab}
        items={[
          { id: 'orders', label: `${t.account.ordersTab} (${myOrders.length})` },
          { id: 'bespoke', label: `${t.account.bespokeTab} (${myBespokeRequests.length})` },
          { id: 'trade', label: `${t.account.tradeTab} (${myB2BInquiries.length})` },
          {
            id: 'visits',
            label: `${isAr ? 'مواعيد المعرض' : 'Showroom Visits'} (${myAppointments.length})`,
          },
          { id: 'wishlist', label: `${t.account.wishlistTab} (${savedProducts.length})` },
          { id: 'profile', label: t.account.profileTab },
        ]}
      />

      <AnimatePresence mode="wait">
        {tab === 'orders' && (
          <motion.div
            key="orders"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="space-y-4"
          >
            {userRecordsLoading && myOrders.length === 0 ? (
              <OrderCardSkeleton count={3} />
            ) : myOrders.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-8 text-center space-y-3">
                <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
                  {isAr ? 'لا توجد طلبات مسجلة بعد.' : 'No orders placed yet.'}
                </p>
                <Button size="sm" onClick={() => navigate('/shop')}>
                  {isAr ? 'تصفح الإضاءة' : 'Explore Lighting'}
                </Button>
              </div>
            ) : (
              myOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] dark:text-[#B8AFA4]">
                      <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                        {ord.orderNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{ord.orderStatus.replace(/_/g, ' ')}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ord.paymentStatus.replace(/_/g, ' ')}</span>
                    </div>
                    <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
                      {ord.itemSummaries.join(' | ')}
                    </p>
                    <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                      {ord.governorate} — {ord.addressLine}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                      {formatMoney(ord.totalEgp)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setLookupInput(ord.orderNumber);
                        setTrackedOrder(ord);
                        setLookupSearched(true);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <PackageSearch className="w-3.5 h-3.5" />
                      <span>{isAr ? 'متابعة الحالة' : 'Live Status'}</span>
                    </Button>
                    {ord.orderStatus === 'pending_confirmation' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => void handleCancelOrder(ord.id)}
                        className="hover:!border-[#991B1B] hover:!text-[#991B1B] dark:hover:!border-[#F87171] dark:hover:!text-[#F87171]"
                      >
                        {t.account.cancelOrder}
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </motion.div>
        )}

        {tab === 'bespoke' && (
          <motion.div
            key="bespoke"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="space-y-4"
          >
            {userRecordsLoading && myBespokeRequests.length === 0 ? (
              <OrderCardSkeleton count={2} />
            ) : myBespokeRequests.length === 0 ? (
              <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
                {isAr ? 'لا توجد طلبات تفصيل خاص بعد.' : 'No bespoke requests submitted yet.'}
              </p>
            ) : (
              myBespokeRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 flex flex-col md:flex-row justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-[#57534E] dark:text-[#B8AFA4]">
                      <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                        {req.requestCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{req.status.replace(/_/g, ' ')}</span>
                    </div>
                    <p className="font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                      {req.productType} ({req.desiredDimensions || 'Custom'})
                    </p>
                    <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">{req.projectBrief}</p>
                    {req.adminNotes && (
                      <p className="text-xs text-[#2D5D5C] dark:text-[#4C918F] pt-1">
                        Studio Note: {req.adminNotes}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    {req.adminQuoteEgp > 0 && (
                      <span className="font-mono-tabular font-semibold text-[#9A5B25] dark:text-[#D48C46]">
                        {formatMoney(req.adminQuoteEgp)}
                      </span>
                    )}
                    {req.status === 'quoted' && (
                      <Button size="sm" onClick={() => void handleApproveQuote(req.id)}>
                        {t.account.approveQuote}
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </motion.div>
        )}

        {tab === 'trade' && (
          <motion.div
            key="trade"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="space-y-4"
          >
            {userRecordsLoading && myB2BInquiries.length === 0 ? (
              <OrderCardSkeleton count={2} />
            ) : myB2BInquiries.length === 0 ? (
              <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
                {isAr ? 'لا توجد استفسارات مشاريع بعد.' : 'No commercial trade inquiries yet.'}
              </p>
            ) : (
              myB2BInquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 flex flex-col md:flex-row justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-[#57534E] dark:text-[#B8AFA4]">
                      <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                        {inq.inquiryCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{inq.status}</span>
                      <span aria-hidden="true">·</span>
                      <span>{inq.estimatedUnits} units</span>
                    </div>
                    <p className="font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                      {inq.companyName}
                    </p>
                    <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
                      {inq.scopeSummary}
                    </p>
                    {inq.adminNotes && (
                      <p className="text-xs text-[#2D5D5C] dark:text-[#4C918F] pt-1">
                        Studio Note: {inq.adminNotes}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0">
                    {inq.quotedTotalEgp > 0 && (
                      <span className="font-mono-tabular font-semibold text-[#9A5B25] dark:text-[#D48C46]">
                        {formatMoney(inq.quotedTotalEgp)}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </motion.div>
        )}

        {tab === 'visits' && (
          <motion.div
            key="visits"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="space-y-4"
          >
            {userRecordsLoading && myAppointments.length === 0 ? (
              <OrderCardSkeleton count={2} />
            ) : myAppointments.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-8 text-center space-y-3">
                <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
                  {isAr ? 'لا توجد زيارات معرض محجوزة بعد.' : 'No Cairo showroom visits booked yet.'}
                </p>
                <Button size="sm" onClick={() => navigate('/contact')}>
                  {isAr ? 'احجز زيارة المعرض' : 'Book Showroom Visit'}
                </Button>
              </div>
            ) : (
              myAppointments.map((appt) => (
                <div
                  key={appt.id}
                  className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 flex flex-col md:flex-row justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] dark:text-[#B8AFA4]">
                      <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                        {appt.appointmentCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{appt.status}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{appt.preferredDate}</span>
                    </div>
                    <p className="font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                      {appt.visitType.replace(/_/g, ' ')} · {appt.preferredWindow.replace(/_/g, ' ')}
                    </p>
                    {appt.notes && (
                      <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">{appt.notes}</p>
                    )}
                    {appt.adminNotes && (
                      <p className="text-xs text-[#2D5D5C] dark:text-[#4C918F] pt-1">
                        Showroom Note: {appt.adminNotes}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 flex items-center">
                    {appt.status === 'requested' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => void handleCancelAppointment(appt.id)}
                      >
                        {isAr ? 'إلغاء الموعد' : 'Cancel Visit'}
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </motion.div>
        )}

        {tab === 'wishlist' && (
          <motion.div
            key="wishlist"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {userRecordsLoading && savedProducts.length === 0 ? (
              <>
                {[1, 2, 3].map((n) => (
                  <ProductCardSkeleton key={n} />
                ))}
              </>
            ) : savedProducts.length === 0 ? (
              <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
                {isAr ? 'قائمة المفضلة فارغة.' : 'No saved pieces in your wishlist yet.'}
              </p>
            ) : (
              savedProducts.map((p) => <ProductCard key={p.id} product={p} />)
            )}
          </motion.div>
        )}

        {tab === 'profile' && (
          <motion.form
            key="profile"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            onSubmit={(e) => {
              e.preventDefault();
              void savePrivateInfo({ phone, governorate, addressLine });
            }}
            className="max-w-lg rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 space-y-4 shadow-sm"
          >
            <InputField
              label={isAr ? 'رقم الهاتف' : 'Phone'}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="font-mono-tabular"
            />
            <InputField
              label={isAr ? 'المحافظة' : 'Governorate'}
              value={governorate}
              onChange={(e) => setGovernorate(e.target.value)}
            />
            <InputField
              label={isAr ? 'العنوان' : 'Street Address'}
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
            />
            <Button type="submit">{isAr ? 'حفظ البيانات' : 'Save Delivery Details'}</Button>
          </motion.form>
        )}
      </AnimatePresence>
    </main>
  );
}
