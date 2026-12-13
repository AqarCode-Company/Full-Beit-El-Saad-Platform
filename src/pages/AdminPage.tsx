import { useCallback, useEffect, useState } from 'react';
import { Lock, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/Field';
import { useStore } from '../context/StoreContext';
import {
  ApiError,
  adminListOrders,
  adminListRequests,
  adminListStock,
  adminUpdateOrder,
  type AdminOrder,
  type AdminRequest,
  type AdminStockItem,
} from '../lib/api';

const PASSCODE_KEY = 'beit_studio_passcode';

const ORDER_STATUSES = [
  'pending_confirmation',
  'in_atelier',
  'fragile_packing',
  'dispatched',
  'delivered',
  'cancelled',
] as const;

const PAYMENT_STATUSES = ['pending', 'awaiting_transfer', 'paid', 'refunded', 'failed'] as const;

const REQUEST_TABS = [
  { kind: 'bespoke', en: 'Commissions', ar: 'طلبات التفصيل' },
  { kind: 'trade', en: 'Trade', ar: 'المشاريع التجارية' },
  { kind: 'appointment', en: 'Showroom Visits', ar: 'زيارات المعرض' },
  { kind: 'newsletter', en: 'Newsletter', ar: 'النشرة' },
] as const;

type Tab = 'orders' | 'bespoke' | 'trade' | 'appointment' | 'newsletter' | 'stock';

export function AdminPage() {
  const { locale, formatMoney, showToast } = useStore();
  const isAr = locale === 'ar';

  const [passcode, setPasscode] = useState(() => sessionStorage.getItem(PASSCODE_KEY) ?? '');
  const [unlocked, setUnlocked] = useState(() => Boolean(sessionStorage.getItem(PASSCODE_KEY)));
  const [tab, setTab] = useState<Tab>('orders');
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [stock, setStock] = useState<AdminStockItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [draftStatus, setDraftStatus] = useState<Record<string, string>>({});
  const [draftPayment, setDraftPayment] = useState<Record<string, string>>({});

  const load = useCallback(
    async (code: string) => {
      setLoading(true);
      setError('');
      try {
        if (tab === 'orders') {
          const result = await adminListOrders(code);
          setOrders(result.orders);
        } else if (tab === 'stock') {
          const result = await adminListStock(code);
          setStock(result.items);
        } else {
          const result = await adminListRequests(code, tab);
          setRequests(result.requests);
        }
        sessionStorage.setItem(PASSCODE_KEY, code);
        setUnlocked(true);
      } catch (err) {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          sessionStorage.removeItem(PASSCODE_KEY);
          setUnlocked(false);
          setError(err.message);
        } else {
          setError(err instanceof ApiError ? err.message : 'The console could not load.');
        }
      } finally {
        setLoading(false);
      }
    },
    [tab],
  );

  useEffect(() => {
    if (unlocked && passcode) void load(passcode);
  }, [unlocked, passcode, load]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    await load(passcode.trim());
  };

  const handleSaveOrder = async (order: AdminOrder) => {
    const status = draftStatus[order.orderNumber] ?? order.orderStatus;
    const paymentStatus = draftPayment[order.orderNumber] ?? order.paymentStatus;
    try {
      const result = await adminUpdateOrder(passcode, order.orderNumber, { status, paymentStatus });
      showToast(
        result.restocked
          ? isAr
            ? 'تم الإلغاء وإعادة القطع للمخزون'
            : 'Order cancelled and pieces restocked'
          : isAr
            ? 'تم تحديث حالة الطلب'
            : 'Order updated',
        'success',
      );
      await load(passcode);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Update failed', 'error');
    }
  };

  if (!unlocked) {
    return (
      <main className="max-w-[520px] mx-auto px-4 py-24">
        <form
          onSubmit={handleUnlock}
          className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-8 space-y-5 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-[#9A5B25] dark:text-[#D48C46]" />
            <h1 className="font-display text-2xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
              {isAr ? 'لوحة الأتيليه' : 'Studio Console'}
            </h1>
          </div>
          <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
            {isAr
              ? 'أدخل رمز الأتيليه لعرض الطلبات وطلبات التفصيل.'
              : 'Enter the studio passcode to view orders, commissions and trade requests.'}
          </p>
          <InputField
            required
            type="password"
            label={isAr ? 'رمز الدخول' : 'Studio Passcode'}
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
          />
          {error && <p className="text-sm text-[#991B1B] dark:text-[#FCA5A5]">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? '...' : isAr ? 'دخول' : 'Unlock'}
          </Button>
        </form>
      </main>
    );
  }

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-medium text-[#1C1917] dark:text-[#F5EFE6]">
          {isAr ? 'لوحة الأتيليه' : 'Studio Console'}
        </h1>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => void load(passcode)} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {isAr ? 'تحديث' : 'Refresh'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              sessionStorage.removeItem(PASSCODE_KEY);
              setUnlocked(false);
              setPasscode('');
            }}
          >
            {isAr ? 'خروج' : 'Lock'}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['orders', 'bespoke', 'trade', 'appointment', 'newsletter', 'stock'] as Tab[]).map((entry) => {
          const label =
            entry === 'orders'
              ? isAr
                ? 'الطلبات'
                : 'Orders'
              : entry === 'stock'
                ? isAr
                  ? 'المخزون'
                  : 'Stock'
                : (() => {
                    const found = REQUEST_TABS.find((item) => item.kind === entry);
                    return found ? (isAr ? found.ar : found.en) : entry;
                  })();
          return (
            <button
              key={entry}
              type="button"
              onClick={() => setTab(entry)}
              className={`px-3.5 py-2 rounded-xl text-sm border transition-colors cursor-pointer ${
                tab === entry
                  ? 'bg-[#9A5B25] dark:bg-[#D48C46] border-[#9A5B25] dark:border-[#D48C46] text-[#FAF7F2] dark:text-[#14110F]'
                  : 'bg-white dark:bg-[#25201C] border-[#E4DDD0] dark:border-[#342D27] text-[#1C1917] dark:text-[#F5EFE6]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {error && <p className="text-sm text-[#991B1B] dark:text-[#FCA5A5]">{error}</p>}

      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.length === 0 && !loading && (
            <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
              {isAr ? 'لا توجد طلبات بعد.' : 'No orders yet.'}
            </p>
          )}
          {orders.map((order) => (
            <div
              key={order.orderNumber}
              className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono-tabular text-sm font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                    {order.orderNumber}
                  </p>
                  <p className="text-sm text-[#1C1917] dark:text-[#F5EFE6]">
                    {order.customerName} · {order.customerPhone}
                  </p>
                  <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                    {order.customerEmail} · {order.addressLine}, {order.governorate} ·{' '}
                    {order.deliveryZone}
                  </p>
                  {order.notes && (
                    <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">“{order.notes}”</p>
                  )}
                </div>
                <div className="text-end">
                  <p className="font-mono-tabular text-sm text-[#1C1917] dark:text-[#F5EFE6]">
                    {formatMoney(order.totalEgp)}
                  </p>
                  <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                    {`${order.itemCount} ${isAr ? 'قطعة' : 'pieces'} · ${new Date(order.createdAtIso).toLocaleDateString('en-GB')}`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <label className="text-xs text-[#57534E] dark:text-[#B8AFA4] space-y-1">
                  <span className="block">{isAr ? 'الحالة' : 'Status'}</span>
                  <select
                    value={draftStatus[order.orderNumber] ?? order.orderStatus}
                    onChange={(e) =>
                      setDraftStatus((prev) => ({ ...prev, [order.orderNumber]: e.target.value }))
                    }
                    className="rounded-lg border border-[#E4DDD0] dark:border-[#342D27] bg-white dark:bg-[#1D1815] px-3 py-2 text-sm text-[#1C1917] dark:text-[#F5EFE6]"
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="text-xs text-[#57534E] dark:text-[#B8AFA4] space-y-1">
                  <span className="block">{isAr ? 'الدفع' : 'Payment'}</span>
                  <select
                    value={draftPayment[order.orderNumber] ?? order.paymentStatus}
                    onChange={(e) =>
                      setDraftPayment((prev) => ({ ...prev, [order.orderNumber]: e.target.value }))
                    }
                    className="rounded-lg border border-[#E4DDD0] dark:border-[#342D27] bg-white dark:bg-[#1D1815] px-3 py-2 text-sm text-[#1C1917] dark:text-[#F5EFE6]"
                  >
                    {PAYMENT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </label>

                <Button onClick={() => void handleSaveOrder(order)}>
                  {isAr ? 'حفظ' : 'Save'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(tab === 'bespoke' || tab === 'trade' || tab === 'appointment' || tab === 'newsletter') && (
        <div className="space-y-3">
          {requests.length === 0 && !loading && (
            <p className="text-sm text-[#57534E] dark:text-[#B8AFA4]">
              {isAr ? 'لا توجد طلبات بعد.' : 'Nothing here yet.'}
            </p>
          )}
          {requests.map((request) => (
            <div
              key={request.reference}
              className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono-tabular text-sm font-semibold text-[#1C1917] dark:text-[#F5EFE6]">
                  {request.reference}
                </p>
                <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">
                  {new Date(request.createdAtIso).toLocaleString('en-GB')}
                </p>
              </div>
              <p className="text-sm text-[#1C1917] dark:text-[#F5EFE6]">
                {request.name || '—'} · {request.email} · {request.phone}
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-[#57534E] dark:text-[#B8AFA4]">
                {Object.entries(request.payload).map(([key, value]) => (
                  <div key={key} className="flex gap-2">
                    <dt className="shrink-0 text-[#9A5B25] dark:text-[#D48C46]">{key}</dt>
                    <dd className="break-words">{String(value ?? '')}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}

      {tab === 'stock' && (
        <div className="rounded-2xl bg-white dark:bg-[#25201C] border border-[#E4DDD0] dark:border-[#342D27] divide-y divide-[#E4DDD0] dark:divide-[#342D27]">
          {stock.map((item) => (
            <div key={item.productId} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
              <div>
                <p className="text-[#1C1917] dark:text-[#F5EFE6]">{item.nameEn}</p>
                <p className="text-xs text-[#57534E] dark:text-[#B8AFA4]">{item.sku}</p>
              </div>
              <span className="font-mono-tabular text-[#1C1917] dark:text-[#F5EFE6]">{item.stock}</span>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
