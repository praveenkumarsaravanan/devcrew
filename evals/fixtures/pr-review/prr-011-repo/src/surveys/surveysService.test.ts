import { updateSurvey } from './surveysService';
import { surveysRepo } from './surveysRepo';

jest.mock('./surveysRepo');

test('rejects an unknown id', async () => {
  (surveysRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateSurvey('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (surveysRepo.get as jest.Mock).mockResolvedValue({ id: 'a', score: 'v1', comment: 'v2', updatedAt: '' });
  await updateSurvey('a', { score: 'v3' });
  expect(surveysRepo.save).toHaveBeenCalledWith(expect.objectContaining({ score: 'v3' }));
});
