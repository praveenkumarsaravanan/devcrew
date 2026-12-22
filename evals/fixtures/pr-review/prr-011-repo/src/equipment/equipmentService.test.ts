import { updateTool } from './equipmentService';
import { equipmentRepo } from './equipmentRepo';

jest.mock('./equipmentRepo');

test('rejects an unknown id', async () => {
  (equipmentRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateTool('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (equipmentRepo.get as jest.Mock).mockResolvedValue({ id: 'a', serial: 'v1', condition: 'v2', updatedAt: '' });
  await updateTool('a', { serial: 'v3' });
  expect(equipmentRepo.save).toHaveBeenCalledWith(expect.objectContaining({ serial: 'v3' }));
});
