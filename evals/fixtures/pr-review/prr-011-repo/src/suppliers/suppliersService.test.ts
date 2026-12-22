import { updateSupplier } from './suppliersService';
import { suppliersRepo } from './suppliersRepo';

jest.mock('./suppliersRepo');

test('rejects an unknown id', async () => {
  (suppliersRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateSupplier('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (suppliersRepo.get as jest.Mock).mockResolvedValue({ id: 'a', name: 'v1', leadDays: 'v2', updatedAt: '' });
  await updateSupplier('a', { name: 'v3' });
  expect(suppliersRepo.save).toHaveBeenCalledWith(expect.objectContaining({ name: 'v3' }));
});
