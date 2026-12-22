import { updateHoliday } from './holidaysService';
import { holidaysRepo } from './holidaysRepo';

jest.mock('./holidaysRepo');

test('rejects an unknown id', async () => {
  (holidaysRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateHoliday('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (holidaysRepo.get as jest.Mock).mockResolvedValue({ id: 'a', date: 'v1', label: 'v2', updatedAt: '' });
  await updateHoliday('a', { date: 'v3' });
  expect(holidaysRepo.save).toHaveBeenCalledWith(expect.objectContaining({ date: 'v3' }));
});
