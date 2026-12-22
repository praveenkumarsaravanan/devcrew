import { http } from '../http';

type Payload = { id: string; at: string };

export async function on_permitExpiry(payload: unknown) {
  const event = payload as Payload;
  await http.post('/notify', { topic: 'permit.expiring', id: event.id, at: event.at });
}
