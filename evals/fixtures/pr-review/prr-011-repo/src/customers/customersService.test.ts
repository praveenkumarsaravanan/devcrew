import { updateCustomer } from './customersService';
import { customersRepo } from './customersRepo';

jest.mock('./customersRepo');

test('rejects an unknown id', async () => {
  (customersRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateCustomer('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (customersRepo.get as jest.Mock).mockResolvedValue({ id: 'a', name: 'v1', email: 'v2', updatedAt: '' });
  await updateCustomer('a', { name: 'v3' });
  expect(customersRepo.save).toHaveBeenCalledWith(expect.objectContaining({ name: 'v3' }));
});
