import { db } from '../db';

export async function listJobs(siteId: string) {
  const jobs = await db.jobs.forSite(siteId);
  return jobs.map((job) => ({ id: job.id, status: job.status, hours: job.estimatedHours }));
}
