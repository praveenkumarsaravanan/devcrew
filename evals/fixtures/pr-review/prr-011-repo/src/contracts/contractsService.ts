import { contractsRepo, type Contract } from './contractsRepo';
import { validateContract } from './validate';

export async function updateContract(id: string, patch: Partial<Contract>): Promise<Contract> {
  const current = await contractsRepo.get(id);
  if (!current) throw new Error('contracts ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateContract(next);
  await contractsRepo.save(next);
  return next;
}

export async function listContracts(limit?: number) {
  return contractsRepo.list(limit);
}
