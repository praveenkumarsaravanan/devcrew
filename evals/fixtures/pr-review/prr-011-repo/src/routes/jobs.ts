import { router } from '../router';
import { events } from '../events';
import { db } from '../db';
import { submitJob } from '../jobs/submit';
import { listJobs } from '../jobs/list';

router.get('/jobs', async (req, res) => res.json(await listJobs(String(req.query.site))));

router.post('/jobs/:id/submit', async (req, res) => {
  const result = await submitJob(req.params.id);
  const job = await db.jobs.findById(req.params.id);
  await events.publish('job.submitted', { ...result, hours: job.estimatedHours });
  res.status(200).json(result);
});
