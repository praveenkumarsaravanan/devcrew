import { inventoryRepo, type Part } from './inventoryRepo';
import { validatePart } from './validate';

export async function updatePart(id: string, patch: Partial<Part>): Promise<Part> {
  const current = await inventoryRepo.get(id);
  if (!current) throw new Error('inventory ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validatePart(next);
  await inventoryRepo.save(next);
  return next;
}

export async function listParts(limit?: number) {
  return inventoryRepo.list(limit);
}
