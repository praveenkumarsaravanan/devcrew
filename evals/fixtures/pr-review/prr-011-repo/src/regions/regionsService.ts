import { regionsRepo, type Region } from './regionsRepo';
import { validateRegion } from './validate';

export async function updateRegion(id: string, patch: Partial<Region>): Promise<Region> {
  const current = await regionsRepo.get(id);
  if (!current) throw new Error('regions ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateRegion(next);
  await regionsRepo.save(next);
  return next;
}

export async function listRegions(limit?: number) {
  return regionsRepo.list(limit);
}
