import { updateContract } from './contractsService';
import { contractsRepo } from './contractsRepo';

jest.mock('./contractsRepo');

test('rejects an unknown id', async () => {
  (contractsRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateContract('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (contractsRepo.get as jest.Mock).mockResolvedValue({ id: 'a', startsOn: 'v1', renewsOn: 'v2', updatedAt: '' });
  await updateContract('a', { startsOn: 'v3' });
  expect(contractsRepo.save).toHaveBeenCalledWith(expect.objectContaining({ startsOn: 'v3' }));
});
