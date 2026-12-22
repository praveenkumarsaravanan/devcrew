import { http } from '../http';

type Payload = { id: string; at: string };

export async function on_surveySender(payload: unknown) {
  const event = payload as Payload;
  await http.post('/notify', { topic: 'job.closed', id: event.id, at: event.at });
}
