import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_ARCHETYPE_PRODUCTS,
  INITIAL_COLLECTIONS,
} from '../../src/data/seedCatalog';
import type { Product, SiteSettings } from '../../src/types/commerce';

export const CATALOG: Product[] = INITIAL_ARCHETYPE_PRODUCTS;
export const COLLECTIONS = INITIAL_COLLECTIONS;
export const SETTINGS: SiteSettings = DEFAULT_SITE_SETTINGS;

const PRODUCTS_BY_ID = new Map<string, Product>(CATALOG.map((product) => [product.id, product]));

export function findProduct(productId: string): Product | undefined {
  return PRODUCTS_BY_ID.get(productId);
}

export const DELIVERY_ZONES = ['cairo_giza', 'alexandria_delta', 'north_coast', 'upper_red_sea'] as const;
export const PAYMENT_METHODS = ['cod', 'bank_transfer'] as const;

export type DeliveryZoneValue = (typeof DELIVERY_ZONES)[number];
export type PaymentMethodValue = (typeof PAYMENT_METHODS)[number];
