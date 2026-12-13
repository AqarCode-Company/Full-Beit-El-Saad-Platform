import { failure, getDb, json, requireAdmin, type PagesFunction } from '../../../_lib/runtime';
import { listOrders } from '../../../_lib/store';

const STATUSES = ['pending_confirmation', 'in_atelier', 'fragile_packing', 'dispatched', 'delivered', 'cancelled'];

export const onRequestGet: PagesFunction = async ({ request, env }) => {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  try {
    const db = getDb(env);
    const statusParam = new URL(request.url).searchParams.get('status');
    const status = statusParam && STATUSES.includes(statusParam) ? statusParam : undefined;
    const orders = await listOrders(db, status);
    return json({ orders, count: orders.length });
  } catch (error) {
    console.error('Admin order list failed:', error instanceof Error ? error.message : error);
    return failure(503, 'Orders could not be loaded right now.');
  }
};
