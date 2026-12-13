import { RequestError } from './pricing';

export interface CustomerInput {
  name: string;
  email: string;
  phone: string;
  governorate: string;
  addressLine: string;
  notes: string;
}

export function validateCustomer(input: unknown): CustomerInput {
  const record = (input ?? {}) as Record<string, unknown>;
  const name = typeof record.name === 'string' ? record.name.trim() : '';
  const email = typeof record.email === 'string' ? record.email.trim() : '';
  const phone = typeof record.phone === 'string' ? record.phone.trim() : '';
  const governorate = typeof record.governorate === 'string' ? record.governorate.trim() : '';
  const addressLine = typeof record.addressLine === 'string' ? record.addressLine.trim() : '';
  const notes = typeof record.notes === 'string' ? record.notes.trim().slice(0, 600) : '';

  const fields: Record<string, string> = {};
  if (name.length < 2 || name.length > 120) fields.name = 'Enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    fields.email = 'Enter a valid email address for order tracking.';
  }
  if (phone.replace(/\D/g, '').length < 7 || phone.length > 40) {
    fields.phone = 'Enter a phone number the courier can reach.';
  }
  if (governorate.length < 2 || governorate.length > 80) {
    fields.governorate = 'Enter your governorate or district.';
  }
  if (addressLine.length < 4 || addressLine.length > 300) {
    fields.addressLine = 'Enter the delivery address.';
  }
  if (Object.keys(fields).length > 0) {
    throw new RequestError('Please complete the delivery details.', fields);
  }

  return { name, email, phone, governorate, addressLine, notes };
}
