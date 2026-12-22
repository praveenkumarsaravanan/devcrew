import { customersRepo, type Customer } from './customersRepo';
import { validateCustomer } from './validate';

export async function updateCustomer(id: string, patch: Partial<Customer>): Promise<Customer> {
  const current = await customersRepo.get(id);
  if (!current) throw new Error('customers ' + id + ' not found');
  const next = { ...current, ...patch, updatedAt: new Date().toISOString() };
  validateCustomer(next);
  await customersRepo.save(next);
  return next;
}

export async function listCustomers(limit?: number) {
  return customersRepo.list(limit);
}
