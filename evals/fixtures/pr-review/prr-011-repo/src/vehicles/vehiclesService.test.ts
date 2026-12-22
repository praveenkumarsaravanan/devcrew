import { updateVehicle } from './vehiclesService';
import { vehiclesRepo } from './vehiclesRepo';

jest.mock('./vehiclesRepo');

test('rejects an unknown id', async () => {
  (vehiclesRepo.get as jest.Mock).mockResolvedValue(null);
  await expect(updateVehicle('x', {})).rejects.toThrow('not found');
});

test('saves the patched row', async () => {
  (vehiclesRepo.get as jest.Mock).mockResolvedValue({ id: 'a', plate: 'v1', capacity: 'v2', updatedAt: '' });
  await updateVehicle('a', { plate: 'v3' });
  expect(vehiclesRepo.save).toHaveBeenCalledWith(expect.objectContaining({ plate: 'v3' }));
});
