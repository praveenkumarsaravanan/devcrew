import type { Supplier } from './suppliersRepo';

export function validateSupplier(row: Supplier) {
  if (!row.name) throw new Error('name is required');
  if (!row.leadDays) throw new Error('leadDays is required');
}
