import { useEffect, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ChoiceCard } from '../components/ui/ChoiceCard';
import { Dropdown } from '../components/ui/Dropdown';
import { InputField, TextareaField } from '../components/ui/Field';
import { useStore } from '../context/StoreContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  checkoutSchema,
  type DeliveryZone,
  type PaymentMethod,
} from '../types/commerce';

export function CheckoutPage() {
  const {
    cart,
    clearCart,
    user,
    loginWithGoogle,
    privateInfo,
    savePrivateInfo,
    siteSettings,
    currency,
    formatMoney,
    locale,
    t,
    navigate,
    refreshUserRecords,
    showToast,
  } = useStore();
  const isAr = locale === 'ar';

  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [customerPhone, setCustomerPhone] = useState(privateInfo.phone || '');
  const [governorate, setGovernorate] = useState(privateInfo.governorate || 'Cairo');
  const [addressLine, setAddressLine] = useState(privateInfo.addressLine || '');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('cairo_giza');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState('');

  useEffect(() => {
    if (user?.displayName && !customerName) setCustomerName(user.displayName);
    if (privateInfo.phone && !customerPhone) setCustomerPhone(privateInfo.phone);
    if (privateInfo.addressLine && !addressLine) setAddressLine(privateInfo.addressLine);
  }, [user, privateInfo, customerName, customerPhone, addressLine]);

  const subtotalEgp = cart.reduce((sum, item) => sum + item.priceEgp * item.quantity, 0);
  const hasFragile = cart.some((item) => item.fragilePacking);
  const baseZoneShipping =
    deliveryZone === 'cairo_giza'
      ? siteSettings.cairoShippingEgp
      : siteSettings.coastalShippingEgp;
  const freeStandard = subtotalEgp >= siteSettings.freeShippingThresholdEgp && subtotalEgp > 0;
  const shippingEgp =
    cart.length === 0
      ? 0
      : (freeStandard ? 0 : baseZoneShipping) + (hasFragile ? siteSettings.fragileCrateFeeEgp : 0);
  const totalEgp = subtotalEgp + shippingEgp;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    let activeUser = user;
    if (!activeUser || !activeUser.emailVerified) {
      activeUser = await loginWithGoogle();
      if (!activeUser) return;
    }

    const parsed = checkoutSchema.safeParse({
      customerName,
      customerPhone,
      governorate,
      addressLine,
      deliveryZone,
      paymentMethod,
      notes,
    });

    if (!parsed.success) {
      showToast(
        isAr ? 'يرجى استكمال بيانات التوصيل بشكل صحيح' : 'Please complete all shipping fields',
        'error',
      );
      return;
    }

    setSubmitting(true);
    const orderNumber = `BES-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const itemSummaries = cart
      .slice(0, 50)
      .map((i) => `${i.sku} · ${i.nameEn} (${i.finish}) × ${i.quantity} @ EGP ${i.priceEgp}`);

    try {
      await addDoc(collection(db, 'orders'), {
        orderNumber,
        userId: activeUser.uid,
        customerName: parsed.data.customerName,
        customerEmail: activeUser.email || '',
        customerPhone: parsed.data.customerPhone,
        governorate: parsed.data.governorate,
        addressLine: parsed.data.addressLine,
        deliveryZone: parsed.data.deliveryZone,
        fragileHandlingRequired: hasFragile,
        paymentMethod: parsed.data.paymentMethod,
        paymentStatus: parsed.data.paymentMethod === 'bank_transfer' ? 'awaiting_transfer' : 'pending',
        orderStatus: 'pending_confirmation',
        currency,
        subtotalEgp,
        shippingEgp,
        totalEgp,
        itemSummaries,
        notes: parsed.data.notes,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await savePrivateInfo({
        phone: parsed.data.customerPhone,
        governorate: parsed.data.governorate,
        addressLine: parsed.data.addressLine,
      });

      clearCart();
      await refreshUserRecords();
      setConfirmedOrderNumber(orderNumber);
      showToast(t.checkout.orderConfirmedTitle, 'success');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'orders');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrderNumber) {
    return (
      <main className="max-w-[760px] mx-auto px-4 sm:px-8 py-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-8 sm:p-12 space-y-6 shadow-sm"
        >
          <p className="text-xs uppercase tracking-[0.2em] text-[#15803D] dark:text-[#4ADE80]">
            {isAr ? 'تأكيد الطلب' : 'Order Confirmed'}
          </p>
          <h1 className="font-display text-4xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
            {t.checkout.orderConfirmedTitle}
          </h1>
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
            {isAr ? 'رقم الطلب:' : 'Order Reference:'}{' '}
            <span className="font-mono-tabular font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
              {confirmedOrderNumber}
            </span>
          </p>
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4] leading-relaxed">
            {isAr
              ? 'سيقوم فريق أتيليه بيت السعد بمراجعة الطلب وتأكيد موعد تجهيز الزجاج اليدوي والشحن.'
              : 'Our Cairo atelier team will review your pieces, verify fragile glass crating, and confirm dispatch timing.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={() => navigate('/account')}>
              {isAr ? 'تتبع الطلب' : 'Track Order'}
            </Button>
            <Button variant="secondary" onClick={() => navigate('/shop')}>
              {isAr ? 'العودة للمتجر' : 'Continue Exploring'}
            </Button>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-10">
      <div className="border-b border-[#E4DDD0] dark:border-[#342D27] pb-6 space-y-2">
        <h1 className="font-display text-4xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
          {t.checkout.title}
        </h1>
        <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">{t.checkout.subtitle}</p>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-12 text-center space-y-4">
          <p className="text-[#57534E] dark:text-[#B8AFA4]">{t.cart.empty}</p>
          <Button onClick={() => navigate('/shop')}>{t.cart.browseCta}</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <form
            onSubmit={handleCheckout}
            className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-6 sm:p-8 space-y-6 shadow-sm"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                required
                label={isAr ? 'الاسم الكامل *' : 'Full Name *'}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <InputField
                required
                label={isAr ? 'رقم الهاتف *' : 'Mobile Phone *'}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+20 1..."
                className="font-mono-tabular"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#57534E] dark:text-[#B8AFA4] mb-1.5">
                  {t.checkout.shippingZone}
                </label>
                <Dropdown<DeliveryZone>
                  value={deliveryZone}
                  onChange={setDeliveryZone}
                  ariaLabel={t.checkout.shippingZone}
                  options={[
                    {
                      value: 'cairo_giza',
                      label: `Cairo & Giza (EGP ${siteSettings.cairoShippingEgp})`,
                    },
                    {
                      value: 'alexandria_delta',
                      label: `Alexandria & Delta (EGP ${siteSettings.coastalShippingEgp})`,
                    },
                    {
                      value: 'north_coast',
                      label: `North Coast / Sahel (EGP ${siteSettings.coastalShippingEgp})`,
                    },
                    {
                      value: 'upper_red_sea',
                      label: `Red Sea & Upper Egypt (EGP ${siteSettings.coastalShippingEgp})`,
                    },
                  ]}
                />
              </div>
              <InputField
                required
                label={isAr ? 'المحافظة / المدينة *' : 'Governorate / District *'}
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
              />
            </div>

            <InputField
              required
              label={isAr ? 'عنوان التوصيل بالتفصيل *' : 'Street Address *'}
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
            />

            <div role="radiogroup" aria-label={t.checkout.paymentMethod} className="space-y-3 pt-2 border-t border-[#E4DDD0] dark:border-[#342D27]">
              <p className="text-xs uppercase tracking-[0.14em] text-[#57534E] dark:text-[#B8AFA4]">
                {t.checkout.paymentMethod}
              </p>

              {siteSettings.codEnabled && (
                <ChoiceCard
                  selected={paymentMethod === 'cod'}
                  onSelect={() => setPaymentMethod('cod')}
                  label={t.checkout.codLabel}
                />
              )}

              {siteSettings.bankTransferEnabled && (
                <ChoiceCard
                  selected={paymentMethod === 'bank_transfer'}
                  onSelect={() => setPaymentMethod('bank_transfer')}
                  label={t.checkout.bankLabel}
                >
                  <div className="rounded-xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-4 text-xs text-[#57534E] dark:text-[#B8AFA4] space-y-1">
                    <p className="font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                      {isAr ? 'تعليمات التحويل البنكي / إنستاباي' : 'Bank Transfer / InstaPay Instructions'}
                    </p>
                    <p>
                      {isAr
                        ? `سيحصل طلبك على رقم مرجعي فور التأكيد، وسيتم تزويدك ببيانات التحويل الرسمية عبر هاتف المعرض ${siteSettings.showroomPhone} للبدء في التجهيز.`
                        : `Your order receives a tracking reference immediately. Our Cairo studio confirms official transfer details via ${siteSettings.showroomPhone} before production starts.`}
                    </p>
                  </div>
                </ChoiceCard>
              )}

              {siteSettings.paymobGatewayConfigured && (
                <ChoiceCard
                  selected={paymentMethod === 'paymob_gateway'}
                  onSelect={() => setPaymentMethod('paymob_gateway')}
                  label={t.checkout.paymobLabel}
                />
              )}
            </div>

            <TextareaField
              rows={2}
              label={isAr ? 'ملاحظات التوصيل أو التركيب' : 'Delivery or Ceiling Rigging Notes'}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <Button type="submit" size="lg" disabled={submitting} className="w-full">
              {submitting ? '...' : t.checkout.placeOrder}
            </Button>
          </form>

          <aside className="lg:col-span-5 rounded-2xl bg-[#F2ECE1] dark:bg-[#1D1815] border border-[#E4DDD0] dark:border-[#342D27] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
              {isAr ? 'ملخص الطلب' : 'Order Summary'}
            </h2>
            <div className="divide-y divide-[#E4DDD0] dark:divide-[#342D27]">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.finish}`}
                  className="py-3 flex justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#1C1917] dark:text-[#F5EFE6]">
                      {locale === 'ar' ? item.nameAr : item.nameEn}
                    </p>
                    <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                      {item.finish} · ×{item.quantity}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-[#1C1917] dark:text-[#F5EFE6]">
                    {formatMoney(item.priceEgp * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-3 border-t border-[#E4DDD0] dark:border-[#342D27] text-sm">
              <div className="flex justify-between">
                <span className="text-[#57534E] dark:text-[#B8AFA4]">{t.cart.subtotal}</span>
                <span className="font-mono-tabular text-[#1C1917] dark:text-[#F5EFE6]">
                  {formatMoney(subtotalEgp)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#57534E] dark:text-[#B8AFA4]">{t.checkout.shippingZone}</span>
                <span className="font-mono-tabular text-[#1C1917] dark:text-[#F5EFE6]">
                  {freeStandard ? 'EGP 0' : formatMoney(baseZoneShipping)}
                </span>
              </div>
              {hasFragile && (
                <div className="flex justify-between">
                  <span className="text-[#57534E] dark:text-[#B8AFA4]">
                    {t.checkout.fragileCrateLabel}
                  </span>
                  <span className="font-mono-tabular text-[#1C1917] dark:text-[#F5EFE6]">
                    {formatMoney(siteSettings.fragileCrateFeeEgp)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-xs pt-1">
                <span className="text-[#57534E] dark:text-[#B8AFA4]">
                  {isAr ? 'المدة التقديرية للتجهيز' : 'Estimated Atelier Preparation'}
                </span>
                <span className="font-mono-tabular text-[#1C1917] dark:text-[#F5EFE6]">
                  ~{Math.max(...cart.map((c) => c.leadTimeDays || 7))} {t.product.days}
                </span>
              </div>
              {freeStandard && (
                <p className="text-xs text-[#15803D] dark:text-[#4ADE80]">
                  {t.checkout.freeShippingUnlocked}
                </p>
              )}
            </div>

            <div className="flex justify-between text-base font-semibold pt-3 border-t border-[#E4DDD0] dark:border-[#342D27] text-[#1C1917] dark:text-[#F5EFE6]">
              <span>{isAr ? 'الإجمالي' : 'Total'}</span>
              <span className="font-mono-tabular">{formatMoney(totalEgp)}</span>
            </div>

            <div className="flex items-start gap-2 text-xs text-[#57534E] dark:text-[#B8AFA4] pt-2">
              <ShieldCheck className="w-4 h-4 text-[#2D5D5C] dark:text-[#4C918F] shrink-0 mt-0.5" />
              <span>{t.product.fragileNote}</span>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
