import { updatePermit } from './permitsService';
import { permitsRepo } from './permitsRepo';

jest.mock('./permitsRepo');

test('rejects an unknown id', async () => {
  (permitsRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updatePermit('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (permitsRepo.get as jest.Mock).mockResolvedValue({ id: 'a', number: 'v1', validUntil: 'v2', updatedAt: '' });
  await updatePermit('a', { number: 'v3' });
  expect(permitsRepo.save).toHaveBeenCalledWith(expect.objectContaining({ number: 'v3' }));
});
