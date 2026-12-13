import { appointmentSchema, fieldErrors } from '../../_lib/schemas';
import { failure, getDb, json, makeReference, readJson, type PagesFunction } from '../../_lib/runtime';
import { saveRequest } from '../../_lib/store';

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  const body = await readJson(request);
  const parsed = appointmentSchema.safeParse(body ?? {});
  if (!parsed.success) {
    return failure(400, 'Please complete the appointment request.', fieldErrors(parsed.error));
  }
  const data = parsed.data;
  try {
    const db = getDb(env);
    const reference = makeReference('BES-VIS');
    await saveRequest(db, {
      kind: 'appointment',
      reference,
      name: data.name,
      email: data.email,
      phone: data.phone,
      payload: { ...data },
    });
    return json({ reference, status: 'requested' }, 201);
  } catch (error) {
    console.error('Appointment request failed:', error instanceof Error ? error.message : error);
    return failure(503, 'Showroom appointments are unavailable right now. Please try again shortly.');
  }
};
