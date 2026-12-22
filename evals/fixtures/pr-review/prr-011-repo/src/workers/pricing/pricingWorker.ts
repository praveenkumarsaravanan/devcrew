import { http } from '../../http';

// Shape of the job.submitted event as pricing reads it.
type JobSubmitted = {
  jobId: string;
  hours: number;
  performer: { id: string; name: string };
};

// Asks the pricing service for the labour rate of the job's provider.
export async function onJobSubmittedPricing(payload: unknown) {
  const event = payload as JobSubmitted;
  await http.post('/pricing/quotes', {
    jobId: event.jobId,
    hours: event.hours,
    provider: event.performer.name ?? '',
  });
}
