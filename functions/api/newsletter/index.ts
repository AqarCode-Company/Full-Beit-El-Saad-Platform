import { fieldErrors, newsletterSchema } from '../../_lib/schemas';
import { failure, getDb, json, makeReference, readJson, type PagesFunction } from '../../_lib/runtime';
import { saveRequest } from '../../_lib/store';

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const body = await readJson(request);
  const parsed = newsletterSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return failure(400, 'Enter a valid email address.', fieldErrors(parsed.error));
  }
  const data = parsed.data;
  try {
    const db = getDb(env);
    await saveRequest(db, {
      kind: 'newsletter',
      reference: makeReference('BES-NL'),
      name: '',
      email: data.email,
      phone: '',
      payload: { locale: data.locale },
    });
    return json({ status: 'subscribed' }, 201);
  } catch (error) {
    console.error('Newsletter signup failed:', error instanceof Error ? error.message : error);
    return failure(503, 'Subscriptions are unavailable right now. Please try again shortly.');
  }
};
