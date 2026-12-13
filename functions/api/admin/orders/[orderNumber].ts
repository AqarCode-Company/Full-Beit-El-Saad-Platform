import { failure, getDb, json, readJson, requireAdmin, type PagesFunction } from '../../../_lib/runtime';
import { RequestError } from '../../../_lib/pricing';
import { updateOrderStatus } from '../../../_lib/store';

const STATUSES = ['pending_confirmation', 'in_atelier', 'fragile_packing', 'dispatched', 'delivered', 'cancelled'];
const PAYMENT_STATUSES = ['pending', 'awaiting_transfer', 'paid', 'refunded', 'failed'];

export const onRequestPatch: PagesFunction = async ({ request, env, params }) => {
  const denied = requireAdmin(request, env);
  if (denied) return denied;

  const orderNumber = typeof params.orderNumber === 'string' ? params.orderNumber : '';
  const body = await readJson(request);
  const payload = (body ?? {}) as Record<string, unknown>;
  const status = typeof payload.status === 'string' ? payload.status : '';
  const paymentStatus = typeof payload.paymentStatus === 'string' ? payload.paymentStatus : undefined;

  if (!STATUSES.includes(status)) return failure(400, 'Choose a valid order status.');
  if (paymentStatus && !PAYMENT_STATUSES.includes(paymentStatus)) {
    return failure(400, 'Choose a valid payment status.');
  }

  try {
    const db = getDb(env);
    const result = await updateOrderStatus({ db, orderNumber, status, paymentStatus });
    return json(result);
  } catch (error) {
    if (error instanceof RequestError) return failure(400, error.message, error.fields);
    console.error('Admin order update failed:', error instanceof Error ? error.message : error);
    return failure(503, 'That update could not be saved right now.');
  }
};
