import { db } from '../../db';

type JobSubmitted = { jobId: string; status: string };

export async function onJobSubmittedAudit(payload: unknown) {
  const event = payload as JobSubmitted;
  await db.audit.insert({ jobId: event.jobId, action: event.status, at: new Date() });
}
