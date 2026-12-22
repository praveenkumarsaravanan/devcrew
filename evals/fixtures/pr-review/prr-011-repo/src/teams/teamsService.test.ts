import { updateTeam } from './teamsService';
import { teamsRepo } from './teamsRepo';

jest.mock('./teamsRepo');

test('rejects an unknown id', async () => {
  (teamsRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateTeam('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (teamsRepo.get as jest.Mock).mockResolvedValue({ id: 'a', label: 'v1', leadId: 'v2', updatedAt: '' });
  await updateTeam('a', { label: 'v3' });
  expect(teamsRepo.save).toHaveBeenCalledWith(expect.objectContaining({ label: 'v3' }));
});
