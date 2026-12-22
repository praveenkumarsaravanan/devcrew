import { updatePart } from './inventoryService';
import { inventoryRepo } from './inventoryRepo';

jest.mock('./inventoryRepo');

test('rejects an unknown id', async () => {
  (inventoryRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updatePart('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (inventoryRepo.get as jest.Mock).mockResolvedValue({ id: 'a', sku: 'v1', quantity: 'v2', updatedAt: '' });
  await updatePart('a', { sku: 'v3' });
  expect(inventoryRepo.save).toHaveBeenCalledWith(expect.objectContaining({ sku: 'v3' }));
});
