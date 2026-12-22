import { updateQuoteRequest } from './quotesService';
import { quotesRepo } from './quotesRepo';

jest.mock('./quotesRepo');

test('rejects an unknown id', async () => {
  (quotesRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateQuoteRequest('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (quotesRepo.get as jest.Mock).mockResolvedValue({ id: 'a', siteId: 'v1', notes: 'v2', updatedAt: '' });
  await updateQuoteRequest('a', { siteId: 'v3' });
  expect(quotesRepo.save).toHaveBeenCalledWith(expect.objectContaining({ siteId: 'v3' }));
});
