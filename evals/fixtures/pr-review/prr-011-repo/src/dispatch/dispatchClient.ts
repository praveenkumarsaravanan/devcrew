import { http } from '../http';
import type { Job } from '../types';
import type { SubmitResult } from '../jobs/submit';

export const dispatchClient = {
  async sendJob(job: Job, result: SubmitResult) {
    await http.post('/dispatch/jobs', {
      jobId: result.jobId,
      site: job.siteId,
      crew: result.performer.map((p) => ({ id: p.id, name: p.name })),
    });
  },
};
