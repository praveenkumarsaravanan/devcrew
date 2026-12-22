import { warrantiesRepo, type Warranty } from './warrantiesRepo';
import { validateWarranty } from './validate';

export async function updateWarranty(id: string, patch: Partial<Warranty>): Promise<Warranty> {
  const current = await warrantiesRepo.get(id);
  if (!current) throw new Error('warranties ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateWarranty(next);
  await warrantiesRepo.save(next);
  return next;
}

export async function listWarrantys(limit?: number) {
  return warrantiesRepo.list(limit);
}
