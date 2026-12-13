import { SETTINGS, findProduct } from '../../_lib/catalog';
import { validateCustomer } from '../../_lib/customer';
import { RequestError, parseDeliveryZone, parseLines, parsePaymentMethod, priceOrder } from '../../_lib/pricing';
import { failure, getDb, json, readJson, type PagesFunction } from '../../_lib/runtime';
import { createOrder } from '../../_lib/store';

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const body = await readJson(request);
  if (!body || typeof body !== 'object') {
    return failure(400, 'Send the order as JSON.');
  }
  const payload = body as Record<string, unknown>;

  try {
    const lines = parseLines(payload.items);
    const deliveryZone = parseDeliveryZone(payload.deliveryZone);
    const paymentMethod = parsePaymentMethod(payload.paymentMethod);
    const customer = validateCustomer(payload.customer);
    const priced = priceOrder({
      lines,
      deliveryZone,
      settings: SETTINGS,
      lookup: findProduct,
    });

    const db = getDb(env);
    const created = await createOrder({
      db,
      priced,
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        governorate: customer.governorate,
        addressLine: customer.addressLine,
        deliveryZone,
        paymentMethod,
        notes: customer.notes,
      },
      products: findProduct,
    });

    return json(
      {
        orderNumber: created.orderNumber,
        status: 'pending_confirmation',
        paymentMethod,
        paymentStatus: paymentMethod === 'bank_transfer' ? 'awaiting_transfer' : 'pending',
        currency: 'EGP',
        itemCount: priced.itemCount,
        subtotalEgp: priced.subtotalEgp,
        shippingEgp: priced.shippingEgp,
        totalEgp: priced.totalEgp,
        createdAtIso: created.createdAtIso,
        deliveryEstimate: '5-10 working days from the Cairo atelier',
      },
      201,
    );
  } catch (error) {
    if (error instanceof RequestError) return failure(400, error.message, error.fields);
    console.error('Order creation failed:', error instanceof Error ? error.message : error);
    return failure(503, 'The studio order desk is unavailable right now. Please try again shortly.');
  }
};
