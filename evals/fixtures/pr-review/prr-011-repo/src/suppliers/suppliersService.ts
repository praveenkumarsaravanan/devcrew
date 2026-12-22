import { suppliersRepo, type Supplier } from './suppliersRepo';
import { validateSupplier } from './validate';

export async function updateSupplier(id: string, patch: Partial<Supplier>): Promise<Supplier> {
  const current = await suppliersRepo.get(id);
  if (!current) throw new Error('suppliers ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateSupplier(next);
  await suppliersRepo.save(next);
  return next;
}

export async function listSuppliers(limit?: number) {
  return suppliersRepo.list(limit);
}
