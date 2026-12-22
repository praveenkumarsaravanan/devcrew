import { updateDocument } from './documentsService';
import { documentsRepo } from './documentsRepo';

jest.mock('./documentsRepo');

test('rejects an unknown id', async () => {
  (documentsRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateDocument('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (documentsRepo.get as jest.Mock).mockResolvedValue({ id: 'a', title: 'v1', mimeType: 'v2', updatedAt: '' });
  await updateDocument('a', { title: 'v3' });
  expect(documentsRepo.save).toHaveBeenCalledWith(expect.objectContaining({ title: 'v3' }));
});
