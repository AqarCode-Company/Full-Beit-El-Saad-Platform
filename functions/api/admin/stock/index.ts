import { CATALOG } from '../../../_lib/catalog';
import { failure, getDb, json, requireAdmin, type PagesFunction } from '../../../_lib/runtime';

export const onRequestGet: PagesFunction = async ({ request, env }) => {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  try {
    const db = getDb(env);
    const rows = await db.prepare('SELECT product_id, stock FROM inventory').all<{ product_id: string; stock: number }>();
    const stock = new Map((rows.results ?? []).map((row) => [row.product_id, Number(row.stock)]));
    return json({
      items: CATALOG.map((product) => ({
        productId: product.id,
        sku: product.sku,
        nameEn: product.nameEn,
        stock: stock.get(product.id) ?? product.stockQty,
      })),
    });
  } catch (error) {
    console.error('Admin stock read failed:', error instanceof Error ? error.message : error);
    return failure(503, 'Stock could not be loaded right now.');
  }
};
