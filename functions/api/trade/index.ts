import { fieldErrors, tradeSchema } from '../../_lib/schemas';
import { failure, getDb, json, makeReference, readJson, type PagesFunction } from '../../_lib/runtime';
import { saveRequest } from '../../_lib/store';

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const body = await readJson(request);
  const parsed = tradeSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return failure(400, 'Please complete the project brief.', fieldErrors(parsed.error));
  }
  const data = parsed.data;
  try {
    const db = getDb(env);
    const reference = makeReference('BES-B2B');
    await saveRequest(db, {
      kind: 'trade',
      reference,
      name: data.name,
      email: data.email,
      phone: data.phone,
      payload: { ...data },
    });
    return json({ reference, status: 'new' }, 201);
  } catch (error) {
    console.error('Trade inquiry failed:', error instanceof Error ? error.message : error);
    return failure(503, 'The trade desk is unavailable right now. Please try again shortly.');
  }
};
