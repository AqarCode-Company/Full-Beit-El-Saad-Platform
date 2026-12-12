import { z } from 'zod';

export type Locale = 'en' | 'ar';
export type Currency = 'EGP' | 'USD' | 'EUR';

export type ProductCategory =
  | 'Chandeliers'
  | 'Pendant Lighting'
  | 'Wall Lighting'
  | 'Decorative Lighting'
  | 'Decorative Glassware'
  | 'Bespoke Installations';

export type PurchaseMode = 'direct_and_quote' | 'quote_and_order' | 'quote_only';
export type AvailabilityStatus = 'in_stock' | 'made_to_order' | 'limited_edition' | 'bespoke_only';

export type DeliveryZone = 'cairo_giza' | 'alexandria_delta' | 'north_coast' | 'upper_red_sea';
export type PaymentMethod = 'cod' | 'bank_transfer' | 'paymob_gateway';
export type PaymentStatus = 'pending' | 'awaiting_transfer' | 'paid' | 'refunded' | 'failed';
export type OrderStatus =
  | 'pending_confirmation'
  | 'in_atelier'
  | 'fragile_packing'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export type BespokeStatus =
  | 'submitted'
  | 'under_review'
  | 'quoted'
  | 'approved'
  | 'in_production'
  | 'completed'
  | 'declined';

export type B2BProjectType =
  | 'hotel_resort'
  | 'restaurant_cafe'
  | 'residential_development'
  | 'interior_design_firm'
  | 'commercial_office';

export type B2BStatus = 'new' | 'discovery' | 'quoted' | 'negotiation' | 'won' | 'archived';

export interface Product {
  id: string;
  sku: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: ProductCategory;
  collectionSlug: string;
  purchaseMode: PurchaseMode;
  availabilityStatus: AvailabilityStatus;
  priceEgp: number;
  isIndicativePrice: boolean;
  leadTimeDays: number;
  stockQty: number;
  dimensionsCm: string;
  materialsEn: string;
  materialsAr: string;
  lightSources: string;
  bulbType: string;
  finishes: string[];
  imageUrl: string;
  imageStatusLabel: string;
  fragilePacking: boolean;
  featured: boolean;
  active: boolean;
  isLocalArchetype?: boolean;
}

export interface CollectionItem {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  imageUrl: string;
  sortOrder: number;
}

export interface CartItem {
  productId: string;
  sku: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  finish: string;
  priceEgp: number;
  quantity: number;
  imageUrl: string;
  fragilePacking: boolean;
  leadTimeDays: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  governorate: string;
  addressLine: string;
  deliveryZone: DeliveryZone;
  fragileHandlingRequired: boolean;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  currency: Currency;
  subtotalEgp: number;
  shippingEgp: number;
  totalEgp: number;
  itemSummaries: string[];
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BespokeRequestRecord {
  id: string;
  requestCode: string;
  userId: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone: string;
  productType: string;
  desiredDimensions: string;
  materialPreference: string;
  colorFinish: string;
  quantity: number;
  budgetBand: string;
  targetDeliveryDate: string;
  projectBrief: string;
  referenceFileName: string;
  status: BespokeStatus;
  adminQuoteEgp: number;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface B2BInquiryRecord {
  id: string;
  inquiryCode: string;
  userId: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  projectType: B2BProjectType;
  location: string;
  estimatedUnits: number;
  timeline: string;
  scopeSummary: string;
  status: B2BStatus;
  quotedTotalEgp: number;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettings {
  announcementEn: string;
  announcementAr: string;
  codEnabled: boolean;
  bankTransferEnabled: boolean;
  paymobGatewayConfigured: boolean;
  cairoShippingEgp: number;
  coastalShippingEgp: number;
  fragileCrateFeeEgp: number;
  freeShippingThresholdEgp: number;
  showroomPhone: string;
  showroomAddressEn: string;
  showroomAddressAr: string;
}

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt?: unknown;
}

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(6).max(40),
  governorate: z.string().trim().min(2).max(80),
  addressLine: z.string().trim().min(4).max(300),
  deliveryZone: z.enum(['cairo_giza', 'alexandria_delta', 'north_coast', 'upper_red_sea']),
  paymentMethod: z.enum(['cod', 'bank_transfer', 'paymob_gateway']),
  notes: z.string().trim().max(600),
});

export const bespokeSchema = z.object({
  requesterName: z.string().trim().min(2).max(120),
  requesterPhone: z.string().trim().min(6).max(40),
  productType: z.string().trim().min(2).max(100),
  desiredDimensions: z.string().trim().max(160),
  materialPreference: z.string().trim().max(160),
  colorFinish: z.string().trim().max(160),
  quantity: z.number().int().min(1).max(500),
  budgetBand: z.string().trim().max(80),
  targetDeliveryDate: z.string().trim().max(40),
  projectBrief: z.string().trim().min(10).max(2000),
  referenceFileName: z.string().trim().max(200),
});

export type AppointmentVisitType = 'private_residence' | 'trade_architect' | 'sample_viewing';
export type AppointmentTimeWindow = 'morning_11_14' | 'afternoon_14_17' | 'evening_17_20';
export type AppointmentStatus = 'requested' | 'confirmed' | 'completed' | 'cancelled';

export interface ShowroomAppointmentRecord {
  id: string;
  appointmentCode: string;
  userId: string;
  visitorName: string;
  visitorEmail: string;
  visitorPhone: string;
  visitType: AppointmentVisitType;
  preferredDate: string;
  preferredWindow: AppointmentTimeWindow;
  notes: string;
  status: AppointmentStatus;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const appointmentSchema = z.object({
  visitorName: z.string().trim().min(2).max(120),
  visitorPhone: z.string().trim().min(6).max(40),
  visitType: z.enum(['private_residence', 'trade_architect', 'sample_viewing']),
  preferredDate: z.string().trim().min(4).max(40),
  preferredWindow: z.enum(['morning_11_14', 'afternoon_14_17', 'evening_17_20']),
  notes: z.string().trim().max(1000),
});

export const b2bSchema = z.object({
  companyName: z.string().trim().min(2).max(140),
  contactName: z.string().trim().min(2).max(120),
  contactPhone: z.string().trim().min(6).max(40),
  projectType: z.enum([
    'hotel_resort',
    'restaurant_cafe',
    'residential_development',
    'interior_design_firm',
    'commercial_office',
  ]),
  location: z.string().trim().max(160),
  estimatedUnits: z.number().int().min(1).max(5000),
  timeline: z.string().trim().max(120),
  scopeSummary: z.string().trim().min(10).max(2000),
});
