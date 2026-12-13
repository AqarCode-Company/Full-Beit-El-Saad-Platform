import { z } from 'zod';

const email = z.string().trim().email().max(160);
const phone = z.string().trim().min(6).max(40);
const name = z.string().trim().min(2).max(120);

export const bespokeSchema = z.object({
  name,
  email,
  phone,
  productType: z.string().trim().min(2).max(100),
  desiredDimensions: z.string().trim().max(160).default(''),
  materialPreference: z.string().trim().max(160).default(''),
  colorFinish: z.string().trim().max(160).default(''),
  quantity: z.coerce.number().int().min(1).max(500),
  budgetBand: z.string().trim().max(80).default(''),
  targetDeliveryDate: z.string().trim().max(40).default(''),
  projectBrief: z.string().trim().min(10).max(2000),
  referenceFileName: z.string().trim().max(200).default(''),
});

export const tradeSchema = z.object({
  companyName: z.string().trim().min(2).max(140),
  name,
  email,
  phone,
  projectType: z.enum([
    'hotel_resort',
    'restaurant_cafe',
    'residential_development',
    'interior_design_firm',
    'commercial_office',
  ]),
  location: z.string().trim().max(160).default(''),
  estimatedUnits: z.coerce.number().int().min(1).max(5000),
  timeline: z.string().trim().max(120).default(''),
  scopeSummary: z.string().trim().min(10).max(2000),
});

export const appointmentSchema = z.object({
  name,
  email,
  phone,
  visitType: z.enum(['private_residence', 'trade_architect', 'sample_viewing']),
  preferredDate: z.string().trim().min(4).max(40),
  preferredWindow: z.enum(['morning_11_14', 'afternoon_14_17', 'evening_17_20']),
  notes: z.string().trim().max(1000).default(''),
});

export const newsletterSchema = z.object({
  email,
  locale: z.enum(['en', 'ar']).default('en'),
});

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}
