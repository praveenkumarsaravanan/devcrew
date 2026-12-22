import { permitsRepo, type Permit } from './permitsRepo';
import { validatePermit } from './validate';

export async function updatePermit(id: string, patch: Partial<Permit>): Promise<Permit> {
  const current = await permitsRepo.get(id);
  if (!current) throw new Error('permits ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validatePermit(next);
  await permitsRepo.save(next);
  return next;
}

export async function listPermits(limit?: number) {
  return permitsRepo.list(limit);
}
