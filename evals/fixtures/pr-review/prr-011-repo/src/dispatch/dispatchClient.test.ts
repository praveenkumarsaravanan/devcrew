import { dispatchClient } from './dispatchClient';
import { http } from '../http';

jest.mock('../http');

const job = { id: 'J-1001', siteId: 'S-1', estimatedHours: 3 };
const ana = { id: 'p1', name: 'Ana Diaz', role: 'technician' as const };
const ben = { id: 'p2', name: 'Ben Kole', role: 'apprentice' as const };

test('two performers produce two crew entries', async () => {
  await dispatchClient.sendJob(job, { jobId: 'J-1001', status: 'submitted', performer: [ana, ben] });
  expect(http.post).toHaveBeenCalledWith('/dispatch/jobs', expect.objectContaining({
    crew: [{ id: 'p1', name: 'Ana Diaz' }, { id: 'p2', name: 'Ben Kole' }],
  }));
});

test('one performer produces one crew entry', async () => {
  await dispatchClient.sendJob(job, { jobId: 'J-1001', status: 'submitted', performer: [ana] });
  expect(http.post).toHaveBeenCalledWith('/dispatch/jobs', expect.objectContaining({
    crew: [{ id: 'p1', name: 'Ana Diaz' }],
  }));
});
