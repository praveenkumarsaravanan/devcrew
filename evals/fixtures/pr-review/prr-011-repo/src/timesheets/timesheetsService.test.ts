import { updateTimesheet } from './timesheetsService';
import { timesheetsRepo } from './timesheetsRepo';

jest.mock('./timesheetsRepo');

test('rejects an unknown id', async () => {
  (timesheetsRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateTimesheet('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (timesheetsRepo.get as jest.Mock).mockResolvedValue({ id: 'a', hours: 'v1', weekOf: 'v2', updatedAt: '' });
  await updateTimesheet('a', { hours: 'v3' });
  expect(timesheetsRepo.save).toHaveBeenCalledWith(expect.objectContaining({ hours: 'v3' }));
});
