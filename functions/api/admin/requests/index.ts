import { failure, getDb, json, requireAdmin, type PagesFunction } from '../../../_lib/runtime';
import { listRequests } from '../../../_lib/store';

const KINDS = ['bespoke', 'trade', 'appointment', 'newsletter'];

export const onRequestGet: PagesFunction = async ({ request, env }) => {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  try {
    const db = getDb(env);
    const kindParam = new URL(request.url).searchParams.get('kind');
    const kind = kindParam && KINDS.includes(kindParam) ? kindParam : undefined;
    const requests = await listRequests(db, kind);
    return json({ requests, count: requests.length });
  } catch (error) {
    console.error('Admin request list failed:', error instanceof Error ? error.message : error);
    return failure(503, 'Studio requests could not be loaded right now.');
  }
};
