import { updateWarranty } from './warrantiesService';
import { warrantiesRepo } from './warrantiesRepo';

jest.mock('./warrantiesRepo');

test('rejects an unknown id', async () => {
  (warrantiesRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateWarranty('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (warrantiesRepo.get as jest.Mock).mockResolvedValue({ id: 'a', partSku: 'v1', expiresOn: 'v2', updatedAt: '' });
  await updateWarranty('a', { partSku: 'v3' });
  expect(warrantiesRepo.save).toHaveBeenCalledWith(expect.objectContaining({ partSku: 'v3' }));
});
