import { updatePayment } from './paymentsService';
import { paymentsRepo } from './paymentsRepo';

jest.mock('./paymentsRepo');

test('rejects an unknown id', async () => {
  (paymentsRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updatePayment('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (paymentsRepo.get as jest.Mock).mockResolvedValue({ id: 'a', amount: 'v1', method: 'v2', updatedAt: '' });
  await updatePayment('a', { amount: 'v3' });
  expect(paymentsRepo.save).toHaveBeenCalledWith(expect.objectContaining({ amount: 'v3' }));
});
