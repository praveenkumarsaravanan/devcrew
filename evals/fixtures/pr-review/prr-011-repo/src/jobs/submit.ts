import { db } from '../db';
import { dispatchClient } from '../dispatch/dispatchClient';
import type { Performer } from '../types';

export type SubmitResult = {
  jobId: string;
  status: 'submitted';
  performer: Performer[];
};

export async function submitJob(jobId: string): Promise<SubmitResult> {
  const job = await db.jobs.findById(jobId);
  const performers = await db.assignments.performersFor(jobId);
  if (performers.length === 0) throw new Error(`job ${jobId} has no performer`);
  const result: SubmitResult = { jobId, status: 'submitted', performer: performers };

  await dispatchClient.sendJob(job, result);
  await db.jobs.markSubmitted(jobId);
  return result;
}
