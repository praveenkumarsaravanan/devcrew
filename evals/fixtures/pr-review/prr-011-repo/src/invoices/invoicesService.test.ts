import { updateInvoice } from './invoicesService';
import { invoicesRepo } from './invoicesRepo';

jest.mock('./invoicesRepo');

test('rejects an unknown id', async () => {
  (invoicesRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateInvoice('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (invoicesRepo.get as jest.Mock).mockResolvedValue({ id: 'a', total: 'v1', dueDate: 'v2', updatedAt: '' });
  await updateInvoice('a', { total: 'v3' });
  expect(invoicesRepo.save).toHaveBeenCalledWith(expect.objectContaining({ total: 'v3' }));
});
