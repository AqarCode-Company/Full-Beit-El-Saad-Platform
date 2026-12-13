import type { D1Database, D1Result } from './runtime';
import { digitsOnly, makeReference, normalizeEmail, nowIso } from './runtime';
import type { PricedOrder } from './pricing';
import { RequestError } from './pricing';
import type { Product } from '../../src/types/commerce';

export interface OrderRow {
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  governorate: string;
  address_line: string;
  delivery_zone: string;
  payment_method: string;
  payment_status: string;
  order_status: string;
  currency: string;
  subtotal_egp: number;
  shipping_egp: number;
  total_egp: number;
  fragile_handling: number;
  item_count: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItemRow {
  order_number: string;
  product_id: string;
  sku: string;
  name_en: string;
  name_ar: string;
  finish: string;
  unit_price_egp: number;
  quantity: number;
}

export interface OrderSummary {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  governorate: string;
  addressLine: string;
  deliveryZone: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  currency: string;
  subtotalEgp: number;
  shippingEgp: number;
  totalEgp: number;
  fragileHandling: boolean;
  itemCount: number;
  notes: string;
  createdAtIso: string;
  updatedAtIso: string;
}

function toSummary(row: OrderRow): OrderSummary {
  return {
    orderNumber: row.order_number,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    governorate: row.governorate,
    addressLine: row.address_line,
    deliveryZone: row.delivery_zone,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    currency: row.currency,
    subtotalEgp: Number(row.subtotal_egp),
    shippingEgp: Number(row.shipping_egp),
    totalEgp: Number(row.total_egp),
    fragileHandling: Number(row.fragile_handling) === 1,
    itemCount: Number(row.item_count),
    notes: row.notes ?? '',
    createdAtIso: row.created_at,
    updatedAtIso: row.updated_at,
  };
}

function toItem(row: OrderItemRow) {
  return {
    productId: row.product_id,
    sku: row.sku,
    nameEn: row.name_en,
    nameAr: row.name_ar,
    finish: row.finish,
    unitPriceEgp: Number(row.unit_price_egp),
    quantity: Number(row.quantity),
    lineTotalEgp: Number(row.unit_price_egp) * Number(row.quantity),
  };
}

async function ensureInventory(db: D1Database, product: Product): Promise<void> {
  await db
    .prepare('INSERT OR IGNORE INTO inventory (product_id, stock, updated_at) VALUES (?, ?, ?)')
    .bind(product.id, Math.max(0, Math.trunc(product.stockQty)), nowIso())
    .run();
}

export async function createOrder(params: {
  db: D1Database;
  priced: PricedOrder;
  customer: {
    name: string;
    email: string;
    phone: string;
    governorate: string;
    addressLine: string;
    deliveryZone: string;
    paymentMethod: string;
    notes: string;
  };
  products: (productId: string) => Product | undefined;
}): Promise<{ orderNumber: string; createdAtIso: string }> {
  const { db, priced, customer, products } = params;
  const reserved: { productId: string; quantity: number }[] = [];

  try {
    for (const item of priced.items) {
      const product = products(item.productId);
      if (product) await ensureInventory(db, product);
      const result = await db
        .prepare(
          'UPDATE inventory SET stock = stock - ?, updated_at = ? WHERE product_id = ? AND stock >= ?',
        )
        .bind(item.quantity, nowIso(), item.productId, item.quantity)
        .run();
      if (!result.success || (result.meta?.changes ?? 0) < 1) {
        throw new RequestError(
          `Only a limited number of ${item.nameEn} remain in the atelier. Reduce the quantity and try again.`,
          { items: 'One of the pieces is short on stock.' },
        );
      }
      reserved.push({ productId: item.productId, quantity: item.quantity });
    }
  } catch (error) {
    await restoreStock(db, reserved);
    throw error;
  }

  const createdAtIso = nowIso();
  let orderNumber = '';
  let inserted = false;

  for (let attempt = 0; attempt < 6 && !inserted; attempt += 1) {
    const full = `BES-${new Date().getUTCFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const result: D1Result = await db
      .prepare(
        `INSERT OR IGNORE INTO orders (
          order_number, customer_name, customer_email, customer_phone, governorate, address_line,
          delivery_zone, payment_method, payment_status, order_status, currency,
          subtotal_egp, shipping_egp, total_egp, fragile_handling, item_count, notes,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        full,
        customer.name,
        customer.email,
        customer.phone,
        customer.governorate,
        customer.addressLine,
        customer.deliveryZone,
        customer.paymentMethod,
        customer.paymentMethod === 'bank_transfer' ? 'awaiting_transfer' : 'pending',
        'pending_confirmation',
        'EGP',
        priced.subtotalEgp,
        priced.shippingEgp,
        priced.totalEgp,
        priced.fragile ? 1 : 0,
        priced.itemCount,
        customer.notes || null,
        createdAtIso,
        createdAtIso,
      )
      .run();
    if (result.success && (result.meta?.changes ?? 0) > 0) {
      orderNumber = full;
      inserted = true;
    }
  }

  if (!inserted) {
    await restoreStock(db, reserved);
    throw new Error('Could not allocate an order number.');
  }

  for (const item of priced.items) {
    await db
      .prepare(
        `INSERT INTO order_items (
          order_number, product_id, sku, name_en, name_ar, finish, unit_price_egp, quantity
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        orderNumber,
        item.productId,
        item.sku,
        item.nameEn,
        item.nameAr,
        item.finish,
        item.unitPriceEgp,
        item.quantity,
      )
      .run();
  }

  return { orderNumber, createdAtIso };
}

async function restoreStock(
  db: D1Database,
  reserved: { productId: string; quantity: number }[],
): Promise<void> {
  for (const entry of reserved) {
    await db
      .prepare('UPDATE inventory SET stock = stock + ?, updated_at = ? WHERE product_id = ?')
      .bind(entry.quantity, nowIso(), entry.productId)
      .run();
  }
}

export async function lookupOrder(params: {
  db: D1Database;
  orderNumber: string;
  contact: string;
}): Promise<(OrderSummary & { items: ReturnType<typeof toItem>[] }) | null> {
  const { db, orderNumber, contact } = params;
  const order = await db
    .prepare('SELECT * FROM orders WHERE order_number = ?')
    .bind(orderNumber.trim().toUpperCase())
    .first<OrderRow>();
  if (!order) return null;

  const email = normalizeEmail(contact);
  const phone = digitsOnly(contact);
  const matchesEmail = Boolean(email) && normalizeEmail(order.customer_email) === email;
  const matchesPhone = phone.length >= 7 && digitsOnly(order.customer_phone) === phone;
  if (!matchesEmail && !matchesPhone) return null;

  const items = await db
    .prepare('SELECT * FROM order_items WHERE order_number = ? ORDER BY id ASC')
    .bind(order.order_number)
    .all<OrderItemRow>();

  return {
    ...toSummary(order),
    items: (items.results ?? []).map(toItem),
  };
}

export async function listOrders(db: D1Database, status?: string): Promise<OrderSummary[]> {
  const statement = status
    ? db.prepare('SELECT * FROM orders WHERE order_status = ? ORDER BY created_at DESC LIMIT 200').bind(status)
    : db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 200');
  const rows = await statement.all<OrderRow>();
  return (rows.results ?? []).map(toSummary);
}

export async function updateOrderStatus(params: {
  db: D1Database;
  orderNumber: string;
  status: string;
  paymentStatus?: string;
}): Promise<{ orderNumber: string; status: string; paymentStatus: string; restocked: boolean }> {
  const { db, orderNumber, status, paymentStatus } = params;
  const existing = await db
    .prepare('SELECT * FROM orders WHERE order_number = ?')
    .bind(orderNumber.trim().toUpperCase())
    .first<OrderRow>();
  if (!existing) throw new RequestError('That order number does not exist.');

  const nextPaymentStatus = paymentStatus ?? existing.payment_status;
  await db
    .prepare('UPDATE orders SET order_status = ?, payment_status = ?, updated_at = ? WHERE order_number = ?')
    .bind(status, nextPaymentStatus, nowIso(), existing.order_number)
    .run();

  let restocked = false;
  if (status === 'cancelled' && existing.order_status !== 'cancelled') {
    const items = await db
      .prepare('SELECT * FROM order_items WHERE order_number = ?')
      .bind(existing.order_number)
      .all<OrderItemRow>();
    for (const item of items.results ?? []) {
      await db
        .prepare('UPDATE inventory SET stock = stock + ?, updated_at = ? WHERE product_id = ?')
        .bind(Number(item.quantity), nowIso(), item.product_id)
        .run();
    }
    restocked = true;
  }

  return {
    orderNumber: existing.order_number,
    status,
    paymentStatus: nextPaymentStatus,
    restocked,
  };
}

export interface RequestRecordInput {
  kind: 'bespoke' | 'trade' | 'appointment' | 'newsletter';
  reference: string;
  name: string;
  email: string;
  phone: string;
  payload: Record<string, unknown>;
}

export async function saveRequest(db: D1Database, input: RequestRecordInput): Promise<string> {
  const reference = input.reference || makeReference('BES-REQ');
  await db
    .prepare(
      `INSERT INTO studio_requests (
        reference, kind, name, email, phone, payload, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      reference,
      input.kind,
      input.name,
      input.email,
      input.phone,
      JSON.stringify(input.payload),
      input.kind === 'newsletter' ? 'subscribed' : 'new',
      nowIso(),
      nowIso(),
    )
    .run();
  return reference;
}

export async function listRequests(
  db: D1Database,
  kind?: string,
): Promise<
  { reference: string; kind: string; name: string; email: string; phone: string; payload: Record<string, unknown>; status: string; createdAtIso: string }[]
> {
  const statement = kind
    ? db.prepare('SELECT * FROM studio_requests WHERE kind = ? ORDER BY created_at DESC LIMIT 200').bind(kind)
    : db.prepare('SELECT * FROM studio_requests ORDER BY created_at DESC LIMIT 200');
  const rows = await statement.all<{
    reference: string;
    kind: string;
    name: string;
    email: string;
    phone: string;
    payload: string;
    status: string;
    created_at: string;
  }>();
  return (rows.results ?? []).map((row) => ({
    reference: row.reference,
    kind: row.kind,
    name: row.name,
    email: row.email,
    phone: row.phone,
    payload: safeParse(row.payload),
    status: row.status,
    createdAtIso: row.created_at,
  }));
}

function safeParse(raw: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
