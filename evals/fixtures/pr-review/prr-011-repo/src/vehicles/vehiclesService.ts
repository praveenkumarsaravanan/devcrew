import { vehiclesRepo, type Vehicle } from './vehiclesRepo';
import { validateVehicle } from './validate';

export async function updateVehicle(id: string, patch: Partial<Vehicle>): Promise<Vehicle> {
  const current = await vehiclesRepo.get(id);
  if (!current) throw new Error('vehicles ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateVehicle(next);
  await vehiclesRepo.save(next);
  return next;
}

export async function listVehicles(limit?: number) {
  return vehiclesRepo.list(limit);
}
