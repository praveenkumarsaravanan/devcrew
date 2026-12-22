import { submitJob } from './submit';
import { db } from '../db';
import { dispatchClient } from '../dispatch/dispatchClient';

jest.mock('../db');
jest.mock('../dispatch/dispatchClient');

const ana = { id: 'p1', name: 'Ana Diaz', role: 'technician' as const };
const ben = { id: 'p2', name: 'Ben Kole', role: 'apprentice' as const };

beforeEach(() => {
  (db.jobs.findById as jest.Mock).mockResolvedValue({ id: 'J-1001', siteId: 'S-1', estimatedHours: 3 });
});

test('returns every performer in assignment order', async () => {
  (db.assignments.performersFor as jest.Mock).mockResolvedValue([ana, ben]);
  const result = await submitJob('J-1001');
  expect(result.performer).toEqual([ana, ben]);
});

test('one performer is returned as a one-item list', async () => {
  (db.assignments.performersFor as jest.Mock).mockResolvedValue([ana]);
  expect((await submitJob('J-1001')).performer).toEqual([ana]);
});

test('a job with no performer throws', async () => {
  (db.assignments.performersFor as jest.Mock).mockResolvedValue([]);
  await expect(submitJob('J-1001')).rejects.toThrow('has no performer');
});

test('dispatches the result', async () => {
  (db.assignments.performersFor as jest.Mock).mockResolvedValue([ana, ben]);
  const result = await submitJob('J-1001');
  expect(dispatchClient.sendJob).toHaveBeenCalledWith(expect.anything(), result);
});

test('marks the job submitted', async () => {
  (db.assignments.performersFor as jest.Mock).mockResolvedValue([ana]);
  await submitJob('J-1001');
  expect(db.jobs.markSubmitted).toHaveBeenCalledWith('J-1001');
});
