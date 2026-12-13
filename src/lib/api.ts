import type { DeliveryZone, PaymentMethod } from '../types/commerce';

export interface OrderItemInput {
  productId: string;
  finish: string;
  quantity: number;
}

export interface OrderCustomerInput {
  name: string;
  email: string;
  phone: string;
  governorate: string;
  addressLine: string;
  notes?: string;
}

export interface PlacedOrder {
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  currency: string;
  itemCount: number;
  subtotalEgp: number;
  shippingEgp: number;
  totalEgp: number;
  createdAtIso: string;
  deliveryEstimate: string;
}

export interface TrackedOrderItem {
  productId: string;
  sku: string;
  nameEn: string;
  nameAr: string;
  finish: string;
  unitPriceEgp: number;
  quantity: number;
  lineTotalEgp: number;
}

export interface TrackedOrder {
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
  items: TrackedOrderItem[];
}

export interface StudioRequestResult {
  reference: string;
  status: string;
}

export class ApiError extends Error {
  status: number;
  fields?: Record<string, string>;

  constructor(message: string, status: number, fields?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await readPayload(response);
  if (!response.ok) {
    throw new ApiError(
      typeof payload?.error === 'string' ? payload.error : 'The request could not be completed.',
      response.status,
      (payload?.fields as Record<string, string>) ?? undefined,
    );
  }
  return payload as T;
}

async function readPayload(response: Response): Promise<Record<string, unknown> | null> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function placeOrder(input: {
  customer: OrderCustomerInput;
  items: OrderItemInput[];
  deliveryZone: DeliveryZone;
  paymentMethod: PaymentMethod;
}): Promise<PlacedOrder> {
  return post<PlacedOrder>('/api/orders', {
    customer: {
      name: input.customer.name,
      email: input.customer.email,
      phone: input.customer.phone,
      governorate: input.customer.governorate,
      addressLine: input.customer.addressLine,
      notes: input.customer.notes ?? '',
    },
    items: input.items,
    deliveryZone: input.deliveryZone,
    paymentMethod: input.paymentMethod === 'bank_transfer' ? 'bank_transfer' : 'cod',
  });
}

export async function trackOrder(orderNumber: string, contact: string): Promise<TrackedOrder> {
  const params = new URLSearchParams({ contact });
  const response = await fetch(`/api/orders/${encodeURIComponent(orderNumber.trim())}?${params.toString()}`);
  const payload = await readPayload(response);
  if (!response.ok) {
    throw new ApiError(
      typeof payload?.error === 'string' ? payload.error : 'That order could not be found.',
      response.status,
    );
  }
  return payload as unknown as TrackedOrder;
}

export function submitBespokeRequest(input: Record<string, unknown>): Promise<StudioRequestResult> {
  return post<StudioRequestResult>('/api/bespoke', input);
}

export function submitTradeInquiry(input: Record<string, unknown>): Promise<StudioRequestResult> {
  return post<StudioRequestResult>('/api/trade', input);
}

export function submitAppointment(input: Record<string, unknown>): Promise<StudioRequestResult> {
  return post<StudioRequestResult>('/api/appointments', input);
}

export function subscribeToNewsletter(email: string, locale: string): Promise<{ status: string }> {
  return post<{ status: string }>('/api/newsletter', { email, locale });
}

// --- Studio console -------------------------------------------------------

async function adminRequest<T>(
  path: string,
  passcode: string,
  init?: { method?: string; body?: unknown },
): Promise<T> {
  const response = await fetch(path, {
    method: init?.method ?? 'GET',
    headers: {
      'x-admin-passcode': passcode,
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
  });
  const payload = await readPayload(response);
  if (!response.ok) {
    throw new ApiError(
      typeof payload?.error === 'string' ? payload.error : 'The studio console rejected that request.',
      response.status,
      (payload?.fields as Record<string, string>) ?? undefined,
    );
  }
  return payload as T;
}

export interface AdminOrder {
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
  subtotalEgp: number;
  shippingEgp: number;
  totalEgp: number;
  itemCount: number;
  notes: string;
  createdAtIso: string;
}

export interface AdminRequest {
  reference: string;
  kind: string;
  name: string;
  email: string;
  phone: string;
  payload: Record<string, unknown>;
  status: string;
  createdAtIso: string;
}

export interface AdminStockItem {
  productId: string;
  sku: string;
  nameEn: string;
  stock: number;
}

export function adminListOrders(passcode: string, status?: string): Promise<{ orders: AdminOrder[]; count: number }> {
  const suffix = status ? `?status=${encodeURIComponent(status)}` : '';
  return adminRequest<{ orders: AdminOrder[]; count: number }>(`/api/admin/orders${suffix}`, passcode);
}

export function adminUpdateOrder(
  passcode: string,
  orderNumber: string,
  body: { status: string; paymentStatus?: string },
): Promise<{ orderNumber: string; status: string; paymentStatus: string; restocked: boolean }> {
  return adminRequest(`/api/admin/orders/${encodeURIComponent(orderNumber)}`, passcode, {
    method: 'PATCH',
    body,
  });
}

export function adminListRequests(
  passcode: string,
  kind?: string,
): Promise<{ requests: AdminRequest[]; count: number }> {
  const suffix = kind ? `?kind=${encodeURIComponent(kind)}` : '';
  return adminRequest<{ requests: AdminRequest[]; count: number }>(`/api/admin/requests${suffix}`, passcode);
}

export function adminListStock(passcode: string): Promise<{ items: AdminStockItem[] }> {
  return adminRequest<{ items: AdminStockItem[] }>('/api/admin/stock', passcode);
}
