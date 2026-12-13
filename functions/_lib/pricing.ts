import type { Product, SiteSettings } from '../../src/types/commerce';
import { DELIVERY_ZONES, PAYMENT_METHODS, type DeliveryZoneValue, type PaymentMethodValue } from './catalog';

export class RequestError extends Error {
  fields?: Record<string, string>;

  constructor(message: string, fields?: Record<string, string>) {
    super(message);
    this.name = 'RequestError';
    this.fields = fields;
  }
}

export interface RawLine {
  productId: string;
  finish: string;
  quantity: number;
}

export interface PricedLine {
  productId: string;
  sku: string;
  nameEn: string;
  nameAr: string;
  finish: string;
  unitPriceEgp: number;
  quantity: number;
}

export interface PricedOrder {
  items: PricedLine[];
  itemCount: number;
  subtotalEgp: number;
  shippingEgp: number;
  totalEgp: number;
  fragile: boolean;
}

const MAX_LINES = 20;
const MAX_QUANTITY_PER_LINE = 20;

export function parseLines(input: unknown): RawLine[] {
  if (!Array.isArray(input) || input.length === 0) {
    throw new RequestError('Your bag is empty.', { items: 'Add at least one piece to your bag.' });
  }
  if (input.length > MAX_LINES) {
    throw new RequestError('This order has too many different pieces.', {
      items: `Orders can include up to ${MAX_LINES} different pieces.`,
    });
  }
  return input.map((entry) => {
    const record = (entry ?? {}) as Record<string, unknown>;
    const productId = typeof record.productId === 'string' ? record.productId.trim() : '';
    const finish = typeof record.finish === 'string' ? record.finish.trim().slice(0, 80) : '';
    const quantity = Number(record.quantity);
    if (!productId) throw new RequestError('A piece in your bag is missing its identifier.');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY_PER_LINE) {
      throw new RequestError('Choose a valid quantity for each piece.', {
        items: `Quantities must be between 1 and ${MAX_QUANTITY_PER_LINE}.`,
      });
    }
    return { productId, finish, quantity };
  });
}

export function parseDeliveryZone(value: unknown): DeliveryZoneValue {
  const zone = typeof value === 'string' ? (value.trim() as DeliveryZoneValue) : 'cairo_giza';
  if (!DELIVERY_ZONES.includes(zone)) {
    throw new RequestError('Choose a delivery zone.', { deliveryZone: 'Select where the order ships.' });
  }
  return zone;
}

export function parsePaymentMethod(value: unknown): PaymentMethodValue {
  const method = typeof value === 'string' ? (value.trim() as PaymentMethodValue) : 'cod';
  if (!PAYMENT_METHODS.includes(method)) {
    throw new RequestError('Choose a payment method.', { paymentMethod: 'Select cash on delivery or bank transfer.' });
  }
  return method;
}

export function priceOrder(params: {
  lines: RawLine[];
  deliveryZone: DeliveryZoneValue;
  settings: SiteSettings;
  lookup: (productId: string) => Product | undefined;
}): PricedOrder {
  const { lines, deliveryZone, settings, lookup } = params;
  const items: PricedLine[] = [];

  for (const line of lines) {
    const product = lookup(line.productId);
    if (!product || product.active === false) {
      throw new RequestError('One of the pieces in your bag is no longer available.', {
        items: 'Remove the unavailable piece and try again.',
      });
    }
    const finish = line.finish || product.finishes[0] || 'Standard';
    items.push({
      productId: product.id,
      sku: product.sku,
      nameEn: product.nameEn,
      nameAr: product.nameAr,
      finish,
      unitPriceEgp: product.priceEgp,
      quantity: line.quantity,
    });
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalEgp = items.reduce((sum, item) => sum + item.unitPriceEgp * item.quantity, 0);
  const fragile = items.some((item) => {
    const product = lookup(item.productId);
    return Boolean(product?.fragilePacking);
  });
  const baseShipping =
    deliveryZone === 'cairo_giza' ? settings.cairoShippingEgp : settings.coastalShippingEgp;
  const freeShipping = subtotalEgp >= settings.freeShippingThresholdEgp;
  const shippingEgp = (freeShipping ? 0 : baseShipping) + (fragile ? settings.fragileCrateFeeEgp : 0);

  return {
    items,
    itemCount,
    subtotalEgp,
    shippingEgp,
    totalEgp: subtotalEgp + shippingEgp,
    fragile,
  };
}
