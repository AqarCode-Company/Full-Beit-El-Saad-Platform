import { failure, getDb, json, type PagesFunction } from '../../_lib/runtime';
import { lookupOrder } from '../../_lib/store';

export const onRequestGet: PagesFunction = async ({ request, env, params }) => {
  const orderNumber = typeof params.orderNumber === 'string' ? params.orderNumber : '';
  const contact = new URL(request.url).searchParams.get('contact') ?? '';
  if (!orderNumber.trim()) return failure(400, 'Enter your order number.');
  if (!contact.trim()) return failure(400, 'Enter the email or phone used for this order.');

  try {
    const db = getDb(env);
    const order = await lookupOrder({ db, orderNumber, contact });
    if (!order) return failure(404, 'No order matches that number and contact.');
    return json(order);
  } catch (error) {
    console.error('Order lookup failed:', error instanceof Error ? error.message : error);
    return failure(503, 'Order tracking is unavailable right now. Please try again shortly.');
  }
};
