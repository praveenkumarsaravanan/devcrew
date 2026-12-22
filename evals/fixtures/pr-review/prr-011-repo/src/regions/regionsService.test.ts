import { updateRegion } from './regionsService';
import { regionsRepo } from './regionsRepo';

jest.mock('./regionsRepo');

test('rejects an unknown id', async () => {
  (regionsRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateRegion('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (regionsRepo.get as jest.Mock).mockResolvedValue({ id: 'a', code: 'v1', timezone: 'v2', updatedAt: '' });
  await updateRegion('a', { code: 'v3' });
  expect(regionsRepo.save).toHaveBeenCalledWith(expect.objectContaining({ code: 'v3' }));
});
