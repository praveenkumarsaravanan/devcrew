import { updateSlot } from './schedulesService';
import { schedulesRepo } from './schedulesRepo';

jest.mock('./schedulesRepo');

test('rejects an unknown id', async () => {
  (schedulesRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateSlot('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (schedulesRepo.get as jest.Mock).mockResolvedValue({ id: 'a', startsAt: 'v1', endsAt: 'v2', updatedAt: '' });
  await updateSlot('a', { startsAt: 'v3' });
  expect(schedulesRepo.save).toHaveBeenCalledWith(expect.objectContaining({ startsAt: 'v3' }));
});
