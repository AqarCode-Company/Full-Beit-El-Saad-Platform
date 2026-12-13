import { bespokeSchema, fieldErrors } from '../../_lib/schemas';
import { failure, getDb, json, readJson, type PagesFunction } from '../../_lib/runtime';
import { saveRequest } from '../../_lib/store';
import { makeReference } from '../../_lib/runtime';

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const body = await readJson(request);
  const parsed = bespokeSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return failure(400, 'Please complete the commission brief.', fieldErrors(parsed.error));
  }
  const data = parsed.data;
  try {
    const db = getDb(env);
    const reference = makeReference('BES-REQ');
    await saveRequest(db, {
      kind: 'bespoke',
      reference,
      name: data.name,
      email: data.email,
      phone: data.phone,
      payload: { ...data },
    });
    return json({ reference, status: 'new' }, 201);
  } catch (error) {
    console.error('Bespoke request failed:', error instanceof Error ? error.message : error);
    return failure(503, 'The commission desk is unavailable right now. Please try again shortly.');
  }
};
