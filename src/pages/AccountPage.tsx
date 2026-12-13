import { useMemo, useState } from 'react';
import { Package, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/Field';
import { useStore } from '../context/StoreContext';
import type { TrackedOrder } from '../lib/api';

const STATUS_LABELS: Record<string, { en: string; ar: string }> = {
  pending_confirmation: { en: 'Pending confirmation', ar: 'بانتظار التأكيد' },
  in_atelier: { en: 'In the atelier', ar: 'قيد التجهيز في الأتيليه' },
  fragile_packing: { en: 'Fragile packing', ar: 'تغليف الزجاج القابل للكسر' },
  dispatched: { en: 'Dispatched', ar: 'تم الشحن' },
  delivered: { en: 'Delivered', ar: 'تم التسليم' },
  cancelled: { en: 'Cancelled', ar: 'ملغي' },
};

const PAYMENT_LABELS: Record<string, { en: string; ar: string }> = {
  cod: { en: 'Cash on delivery', ar: 'الدفع عند الاستلام' },
  bank_transfer: { en: 'Bank transfer / InstaPay', ar: 'تحويل بنكي / إنستاباي' },
  pending: { en: 'Payment pending', ar: 'الدفع معلق' },
  awaiting_transfer: { en: 'Awaiting transfer', ar: 'بانتظار التحويل' },
  paid: { en: 'Paid', ar: 'تم الدفع' },
};

export function AccountPage() {
  const { locale, navigate, products, wishlistIds, lookupOrderByNumber, showToast, formatMoney } =
    useStore();
  const isAr = locale === 'ar';

  const [orderNumber, setOrderNumber] = useState('');
  const [contact, setContact] = useState('');
  const [searching, setSearching] = useState(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState('');

  const savedProducts = useMemo(
    () => products.filter((product) => wishlistIds.includes(product.id)),
    [products, wishlistIds],
  );

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !contact.trim()) {
      setError(isAr ? 'أدخل رقم الطلب والبريد أو الهاتف.' : 'Enter your order number and email or phone.');
      return;
    }
    setSearching(true);
    setError('');
    setOrder(null);
    try {
      const found = await lookupOrderByNumber(orderNumber, contact);
      if (!found) {
        setError(
          isAr
            ? 'لا يوجد طلب بهذا الرقم وبيانات التواصل.'
            : 'No order matches that number and contact.',
        );
      } else {
        setOrder(found);
      }
    } catch {
      setError(isAr ? 'تعذر البحث الآن. حاول مرة أخرى.' : 'Tracking is unavailable right now. Try again.');
    } finally {
      setSearching(false);
    }
  };

  const statusLabel = order ? STATUS_LABELS[order.orderStatus] : undefined;
  const paymentLabel = order ? PAYMENT_LABELS[order.paymentMethod] : undefined;

  return (
    <main className="max-w-[980px] mx-auto px-4 sm:px-8 py-12 space-y-10">
      <div className="space-y-2 border-b border-[#E4DDD0] dark:border-[#342D27] pb-6">
        <h1 className="font-display text-4xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
          {isAr ? 'تتبع طلبك' : 'Order Tracking'}
        </h1>
        <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
          {isAr
            ? 'أدخل رقم الطلب والبريد الإلكتروني أو رقم الهاتف الذي استخدمته عند الطلب.'
            : 'Enter your order reference with the email or phone you used at checkout.'}
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 sm:p-8 space-y-5 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField
            required
            label={isAr ? 'رقم الطلب *' : 'Order Reference *'}
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="BES-2026-123456"
            className="font-mono-tabular"
          />
          <InputField
            required
            label={isAr ? 'البريد الإلكتروني أو الهاتف *' : 'Email or Phone *'}
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
        {error && <p className="text-sm text-[#991B1B] dark:text-[#FCA5A5]">{error}</p>}
        <Button type="submit" disabled={searching} className="w-full sm:w-auto">
          <Search className="w-4 h-4" />
          {searching ? '...' : isAr ? 'بحث' : 'Track Order'}
        </Button>
      </form>

      {order && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 sm:p-8 space-y-6 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#9A5B25] dark:text-[#D48C46]">
                {isAr ? 'رقم الطلب' : 'Order'}
              </p>
              <p className="font-mono-tabular text-lg font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                {order.orderNumber}
              </p>
            </div>
            <div className="text-end">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] px-3 py-1.5 text-xs font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                <Package className="w-3.5 h-3.5" />
                {statusLabel ? (isAr ? statusLabel.ar : statusLabel.en) : order.orderStatus}
              </span>
              <p className="text-xs text-[#57534E] dark:text-[#B8AFA4] mt-2">
                {new Date(order.createdAtIso).toLocaleDateString(isAr ? 'ar-EG' : 'en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#E4DDD0] dark:divide-[#342D27] border-y border-[#E4DDD0] dark:border-[#342D27]">
            {order.items.map((item) => (
              <div key={`${item.productId}-${item.finish}`} className="py-3 flex justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                    {isAr ? item.nameAr : item.nameEn}
                  </p>
                  <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                    {item.sku} · {item.finish} · ×{item.quantity}
                  </p>
                </div>
                <span className="font-mono-tabular text-[#1C1917] dark:text-[#F5EFE6]">
                  {formatMoney(item.lineTotalEgp)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#57534E] dark:text-[#B8AFA4]">{isAr ? 'المجموع' : 'Subtotal'}</span>
              <span className="font-mono-tabular">{formatMoney(order.subtotalEgp)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#57534E] dark:text-[#B8AFA4]">{isAr ? 'الشحن' : 'Shipping'}</span>
              <span className="font-mono-tabular">{formatMoney(order.shippingEgp)}</span>
            </div>
            <div className="flex justify-between font-semibold pt-2 border-t border-[#E4DDD0] dark:border-[#342D27]">
              <span>{isAr ? 'الإجمالي' : 'Total'}</span>
              <span className="font-mono-tabular">{formatMoney(order.totalEgp)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-[#57534E] dark:text-[#B8AFA4] mb-1">
                {isAr ? 'التوصيل' : 'Delivering to'}
              </p>
              <p className="text-[#1C1917] dark:text-[#F5EFE6]">{order.customerName}</p>
              <p className="text-[#57534E] dark:text-[#B8AFA4]">
                {order.addressLine}, {order.governorate}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-[#57534E] dark:text-[#B8AFA4] mb-1">
                {isAr ? 'الدفع' : 'Payment'}
              </p>
              <p className="text-[#1C1917] dark:text-[#F5EFE6]">
                {paymentLabel ? (isAr ? paymentLabel.ar : paymentLabel.en) : order.paymentMethod}
              </p>
              <p className="text-[#57534E] dark:text-[#B8AFA4]">
                {PAYMENT_LABELS[order.paymentStatus]
                  ? isAr
                    ? PAYMENT_LABELS[order.paymentStatus].ar
                    : PAYMENT_LABELS[order.paymentStatus].en
                  : order.paymentStatus}
              </p>
            </div>
          </div>

          {order.orderStatus === 'cancelled' && (
            <p className="text-xs text-[#991B1B] dark:text-[#FCA5A5]">
              {isAr
                ? 'تم إلغاء هذا الطلب وأعيدت القطع إلى المخزون.'
                : 'This order was cancelled and the pieces were returned to stock.'}
            </p>
          )}
        </motion.section>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
            {isAr ? 'القطع المحفوظة' : 'Saved Pieces'}
          </h2>
          <Button variant="secondary" onClick={() => navigate('/shop')}>
            {isAr ? 'تصفح الكتالوج' : 'Browse Catalog'}
          </Button>
        </div>
        {savedProducts.length === 0 ? (
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
            {isAr
              ? 'لم تحفظ أي قطعة بعد. اضغط على القلب في أي قطعة لتحفظها على هذا الجهاز.'
              : 'Nothing saved yet. Tap the heart on any piece to keep it on this device.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => navigate(`/products/${product.slug}`)}
                className="text-start rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-4 space-y-1 hover:border-[#9A5B25] dark:hover:border-[#D48C46] transition-colors cursor-pointer"
              >
                <p className="font-medium text-sm text-[#1C1917] dark:text-[#F5EFE6]">
                  {isAr ? product.nameAr : product.nameEn}
                </p>
                <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">{product.sku}</p>
                <p className="font-mono-tabular text-sm text-[#1C1917] dark:text-[#F5EFE6]">
                  {formatMoney(product.priceEgp)}
                </p>
              </button>
            ))}
          </div>
        )}
        <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
          {isAr
            ? 'تُحفظ القطع المفضلة على هذا الجهاز. لا حاجة لإنشاء حساب.'
            : 'Saved pieces stay on this device. No account needed.'}
        </p>
      </section>

      <section className="rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-6 space-y-2">
        <h2 className="font-display text-xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
          {isAr ? 'تحتاج مساعدة؟' : 'Need help with an order?'}
        </h2>
        <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
          {isAr
            ? 'اتصل بأتيليه القاهرة على الرقم الظاهر في تذييل الصفحة، أو راسلنا عبر صفحة التواصل.'
            : 'Call the Cairo atelier using the number in the footer, or reach us from the contact page.'}
        </p>
        <Button variant="secondary" onClick={() => navigate('/contact')}>
          {isAr ? 'صفحة التواصل' : 'Contact the Studio'}
        </Button>
      </section>
    </main>
  );
}
