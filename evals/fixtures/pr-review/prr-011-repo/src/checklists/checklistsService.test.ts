import { updateChecklist } from './checklistsService';
import { checklistsRepo } from './checklistsRepo';

jest.mock('./checklistsRepo');

test('rejects an unknown id', async () => {
  (checklistsRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateChecklist('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (checklistsRepo.get as jest.Mock).mockResolvedValue({ id: 'a', title: 'v1', items: 'v2', updatedAt: '' });
  await updateChecklist('a', { title: 'v3' });
  expect(checklistsRepo.save).toHaveBeenCalledWith(expect.objectContaining({ title: 'v3' }));
});
