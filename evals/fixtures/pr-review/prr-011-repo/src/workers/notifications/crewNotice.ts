import { http } from '../../http';

type Person = { id: string; name: string };
type JobSubmitted = { jobId: string; performer: Person | Person[] };

// Texts each person on the job that it was submitted.
export async function onJobSubmittedCrewNotice(payload: unknown) {
  const event = payload as JobSubmitted;
  const people = Array.isArray(event.performer) ? event.performer : [event.performer];
  for (const person of people) {
    await http.post('/sms', { to: person.id, text: `Job ${event.jobId} submitted` });
  }
}
