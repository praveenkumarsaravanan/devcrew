import { updateIncident } from './incidentsService';
import { incidentsRepo } from './incidentsRepo';

jest.mock('./incidentsRepo');

test('rejects an unknown id', async () => {
  (incidentsRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateIncident('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (incidentsRepo.get as jest.Mock).mockResolvedValue({ id: 'a', severity: 'v1', summary: 'v2', updatedAt: '' });
  await updateIncident('a', { severity: 'v3' });
  expect(incidentsRepo.save).toHaveBeenCalledWith(expect.objectContaining({ severity: 'v3' }));
});
